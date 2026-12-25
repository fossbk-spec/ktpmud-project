-- =============================================================================
-- V1__init_schema.sql — Flyway Migration chuẩn hóa 3NF (10 bảng) cho MEMS (CS-9)
-- Nhóm: 173820_n49 | Tương thích PostgreSQL 15+ (và ánh xạ sang MySQL src/database.sql)
-- Nguyên tắc chốt phương án duy nhất:
--   1. users có đầy đủ password_hash (Bcrypt/Argon2), is_active (TC-AUTH-01.3), department_id.
--   2. equipments.department_id cho phép NULL (thiết bị mới nhập kho trung tâm chưa phân bổ khoa, khớp TC_NULL_01).
--   3. Enum trạng thái thiết bị thống nhất duy nhất: ACTIVE, MAINTENANCE, BROKEN, LIQUIDATED.
--   4. Tách riêng bảng incidents, equipment_transfers, audit_logs, consumables.
-- =============================================================================

-- 1. Khoa / Phòng ban
CREATE TABLE IF NOT EXISTS departments (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(150) NOT NULL UNIQUE,
    floor_location  VARCHAR(80)  NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Người dùng & Phân quyền RBAC
CREATE TABLE IF NOT EXISTS users (
    id              UUID         PRIMARY KEY,
    username        VARCHAR(80)  NOT NULL UNIQUE,
    full_name       VARCHAR(120) NOT NULL,
    email           VARCHAR(120) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN', 'DIRECTOR', 'MANAGER', 'KY_THUAT', 'ENGINEER', 'BAC_SI', 'DOCTOR')),
    department_id   INT          NULL REFERENCES departments(id) ON DELETE SET NULL,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_department ON users(department_id);

-- 3. Danh mục loại thiết bị y tế
CREATE TABLE IF NOT EXISTS equipment_categories (
    id                  SERIAL PRIMARY KEY,
    code                VARCHAR(30)  NOT NULL UNIQUE,
    name                VARCHAR(150) NOT NULL,
    maint_cycle_months  INT          NOT NULL DEFAULT 6 CHECK (maint_cycle_months > 0)
);

-- 4. Hồ sơ Thiết bị Y tế (chốt department_id NULL khi lưu kho trung tâm — khớp TC_NULL_01)
CREATE TABLE IF NOT EXISTS equipments (
    id              UUID          PRIMARY KEY,
    category_id     INT           NOT NULL REFERENCES equipment_categories(id) ON DELETE RESTRICT,
    department_id   INT           NULL     REFERENCES departments(id) ON DELETE SET NULL,
    name            VARCHAR(255)  NOT NULL,
    serial_number   VARCHAR(100)  NOT NULL UNIQUE,
    status          VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE'
                    CHECK (status IN ('ACTIVE', 'MAINTENANCE', 'BROKEN', 'LIQUIDATED')),
    purchase_date   DATE          NOT NULL,
    warranty_expiry DATE          NULL,
    cost            DECIMAL(15,2) NULL     CHECK (cost IS NULL OR cost >= 0),
    version         INT           NOT NULL DEFAULT 0, -- Optimistic Locking (TC-CONC-01.1)
    created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_equipments_status ON equipments(status);
CREATE INDEX IF NOT EXISTS idx_equipments_dept   ON equipments(department_id);
CREATE INDEX IF NOT EXISTS idx_equipments_cat    ON equipments(category_id);

-- 5. Phiếu Báo cáo Sự cố (tách riêng từ maintenance_logs — FR-INC-01..03)
CREATE TABLE IF NOT EXISTS incidents (
    id              UUID        PRIMARY KEY,
    code            VARCHAR(40) NOT NULL UNIQUE,
    equipment_id    UUID        NOT NULL REFERENCES equipments(id) ON DELETE RESTRICT,
    reporter_id     UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    assigned_to     UUID        NULL     REFERENCES users(id) ON DELETE SET NULL,
    priority        VARCHAR(20) NOT NULL DEFAULT 'MEDIUM'
                    CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    incident_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                    CHECK (incident_status IN ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    description     TEXT        NOT NULL,
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at     TIMESTAMP   NULL
);

CREATE INDEX IF NOT EXISTS idx_incidents_equipment ON incidents(equipment_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status    ON incidents(incident_status);

-- 6. Nhật ký Bảo trì, Sửa chữa & Kiểm định (FR-MNT-01..02)
CREATE TABLE IF NOT EXISTS maintenance_logs (
    id              UUID          PRIMARY KEY,
    equipment_id    UUID          NOT NULL REFERENCES equipments(id) ON DELETE RESTRICT,
    incident_id     UUID          NULL     REFERENCES incidents(id) ON DELETE SET NULL,
    technician_id   UUID          NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    action_type     VARCHAR(30)   NOT NULL CHECK (action_type IN ('PREVENTIVE', 'REPAIR', 'INSPECTION')),
    description     TEXT          NOT NULL,
    repair_cost     DECIMAL(12,2) NULL     CHECK (repair_cost IS NULL OR repair_cost >= 0),
    log_date        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_maint_equipment ON maintenance_logs(equipment_id);

-- 7. Hồ sơ Chứng từ & Giấy Kiểm định (lưu đường dẫn Object Storage S3/MinIO — FR-DOC-01)
CREATE TABLE IF NOT EXISTS documents (
    id              UUID         PRIMARY KEY,
    equipment_id    UUID         NOT NULL REFERENCES equipments(id) ON DELETE CASCADE,
    doc_type        VARCHAR(30)  NOT NULL CHECK (doc_type IN ('MANUAL', 'INVOICE', 'CERTIFICATE')),
    file_name       VARCHAR(255) NOT NULL,
    file_size_bytes BIGINT       NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 10485760), -- <= 10MB (TC-EQ-02.3)
    file_url        VARCHAR(500) NOT NULL,
    uploaded_by     UUID         NULL     REFERENCES users(id) ON DELETE SET NULL,
    uploaded_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Lịch sử Điều chuyển Thiết bị giữa các Khoa/Phòng (FR-EQP-04)
CREATE TABLE IF NOT EXISTS equipment_transfers (
    id              UUID        PRIMARY KEY,
    code            VARCHAR(40) NOT NULL UNIQUE,
    equipment_id    UUID        NOT NULL REFERENCES equipments(id) ON DELETE RESTRICT,
    from_dept_id    INT         NULL     REFERENCES departments(id) ON DELETE SET NULL,
    to_dept_id      INT         NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
    reason          TEXT        NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                    CHECK (status IN ('PENDING', 'APPROVED', 'COMPLETED', 'REJECTED')),
    created_by      UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    approved_by     UUID        NULL     REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Nhật ký Truy vết Hệ thống (Audit Trail — OWASP A09)
CREATE TABLE IF NOT EXISTS audit_logs (
    id              BIGSERIAL    PRIMARY KEY,
    actor_id        UUID         NULL REFERENCES users(id) ON DELETE SET NULL,
    actor_username  VARCHAR(150) NOT NULL,
    entity_name     VARCHAR(60)  NOT NULL,
    entity_id       VARCHAR(80)  NULL,
    action_text     TEXT         NOT NULL,
    log_type        VARCHAR(20)  NOT NULL DEFAULT 'INFO' CHECK (log_type IN ('INFO', 'SUCCESS', 'ALERT')),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- 10. Kho Vật tư Tiêu hao & Linh kiện Thay thế (Đồng bộ bản demo MEMS Pro)
CREATE TABLE IF NOT EXISTS consumables (
    id              VARCHAR(50)   PRIMARY KEY,
    name            VARCHAR(255)  NOT NULL,
    category        VARCHAR(150)  NOT NULL,
    stock           INT           NOT NULL DEFAULT 0 CHECK (stock >= 0),
    min_threshold   INT           NOT NULL DEFAULT 0 CHECK (min_threshold >= 0),
    unit            VARCHAR(50)   NOT NULL,
    unit_price      DECIMAL(14,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    updated_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
