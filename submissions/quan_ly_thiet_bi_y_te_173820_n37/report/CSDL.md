# Cơ sở dữ liệu MedEquip V12

PostgreSQL 14.22 đã áp dụng đủ 12 migration trên cơ sở dữ liệu thử nghiệm riêng. Có 40 bảng nghiệp vụ, không tính bảng lịch sử Flyway và khung nhìn equipment_operations. Cấu trúc dưới đây lấy từ danh mục hệ thống của cơ sở dữ liệu sau khi khởi tạo. Với độ dài chuỗi, độ chính xác số và điều kiện chi tiết, xem [migration](../src/backend/src/main/resources/db/migration/).

- [Quan hệ thiết bị](diagrams/ERD-Thiet-bi.png) và [quan hệ kho](diagrams/ERD-Vat-tu.png) minh họa các đường liên kết chính.
- [ERD đầy đủ dưới dạng Mermaid](diagrams/ERD-V12.mmd) thể hiện khóa ngoại, kể cả bảng lịch sử. Mỗi cạnh mang tên cột tham chiếu. Khóa duy nhất ở phía con cho phép tối đa một bản ghi con, cột có thể null cho phép thiếu cha. Các điều kiện phức tạp nằm trong từ điển dưới đây.
- Các bảng đánh dấu lịch sử còn tồn tại để giữ dữ liệu của phiên bản cũ. Không có màn hình hay API tạo giao dịch tài sản mới.

Ví dụ, thiết bị thuộc một khoa, còn một khoa có thể có nhiều thiết bị. Mỗi cặp máy và ngày chỉ có một dòng sử dụng. Sổ kho liên kết một giao dịch với nhiều lô qua stock_movement_lots. Hồ sơ thiết bị được xóa mềm, không xóa dây chuyền lịch sử.

## Danh sách bảng

[auth_refresh_tokens](#auth_refresh_tokens), [corrective_actions](#corrective_actions), [department_users](#department_users), [departments](#departments), [devices](#devices), [equipment_categories](#equipment_categories), [equipment_commissioning](#equipment_commissioning), [equipment_inspections](#equipment_inspections), [equipment_transfers](#equipment_transfers), [equipment_usage](#equipment_usage), [equipment_users](#equipment_users), [equipments](#equipments), [inventories](#inventories), [inventory_items](#inventory_items), [inventory_resolutions](#inventory_resolutions), [liquidations](#liquidations), [maintenance_logs](#maintenance_logs), [maintenances](#maintenances), [operation_events](#operation_events), [permissions](#permissions), [procurement_requests](#procurement_requests), [projects](#projects), [provider_categories](#provider_categories), [providers](#providers), [repair_requests](#repair_requests), [repairs](#repairs), [role_permissions](#role_permissions), [roles](#roles), [stock_lots](#stock_lots), [stock_movement_lots](#stock_movement_lots), [stock_movements](#stock_movements), [stock_recall_responses](#stock_recall_responses), [supplies_inventory](#supplies_inventory), [supply_allocations](#supply_allocations), [supply_categories](#supply_categories), [units](#units), [user_devices](#user_devices), [user_roles](#user_roles), [users](#users), [warranties](#warranties)

## auth_refresh_tokens

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| user_id | integer | Không |
| user_device_id | integer | Không |
| token_hash | character varying | Không |
| token_family | character varying | Có |
| expires_at | timestamp with time zone | Không |
| issued_at | timestamp with time zone | Không |
| last_used_at | timestamp with time zone | Có |
| revoked_at | timestamp with time zone | Có |
| revoked_reason | character varying | Có |
| replaced_by_token_id | integer | Có |

**Khóa và ràng buộc**

- `CHECK ((expires_at > issued_at))`
- `FOREIGN KEY (replaced_by_token_id) REFERENCES auth_refresh_tokens(id)`
- `FOREIGN KEY (user_device_id) REFERENCES user_devices(id) ON DELETE RESTRICT`
- `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (token_hash)`

**Chỉ mục**

- `CREATE UNIQUE INDEX auth_refresh_tokens_pkey ON public.auth_refresh_tokens USING btree (id)`
- `CREATE UNIQUE INDEX auth_refresh_tokens_token_hash_key ON public.auth_refresh_tokens USING btree (token_hash)`
- `CREATE INDEX idx_refresh_device ON public.auth_refresh_tokens USING btree (user_id, user_device_id)`
- `CREATE INDEX idx_refresh_expiry ON public.auth_refresh_tokens USING btree (expires_at)`

## corrective_actions

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| maintenance_log_id | integer | Có |
| inspection_id | integer | Có |
| opened_on | date | Không |
| reason | character varying | Không |
| assignee_id | integer | Có |
| due_date | date | Có |
| resolved_by | integer | Có |
| resolved_at | timestamp with time zone | Có |
| resolution_note | character varying | Có |
| verified_log_id | integer | Có |
| verified_inspection_id | integer | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK ((((resolved_at IS NULL) AND (resolved_by IS NULL) AND (resolution_note IS NULL) AND (num_nonnulls(verified_log_id, verified_inspection_id) = 0)) OR ((resolved_at IS NOT NULL) AND (resolved_by IS NOT NULL) AND (resolution_note IS NOT NULL) AND (((maintenance_log_id IS NOT NULL) AND (verified_log_id IS NOT NULL) AND (verified_inspection_id IS NULL)) OR ((inspection_id IS NOT NULL) AND (verified_inspection_id IS NOT NULL) AND (verified_log_id IS NULL))))))`
- `CHECK ((num_nonnulls(maintenance_log_id, inspection_id) = 1))`
- `FOREIGN KEY (assignee_id) REFERENCES users(id)`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id)`
- `FOREIGN KEY (inspection_id) REFERENCES equipment_inspections(id)`
- `FOREIGN KEY (maintenance_log_id) REFERENCES maintenance_logs(id)`
- `FOREIGN KEY (resolved_by) REFERENCES users(id)`
- `FOREIGN KEY (verified_inspection_id) REFERENCES equipment_inspections(id)`
- `FOREIGN KEY (verified_log_id) REFERENCES maintenance_logs(id)`
- `PRIMARY KEY (id)`
- `UNIQUE (inspection_id)`
- `UNIQUE (maintenance_log_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX corrective_actions_pkey ON public.corrective_actions USING btree (id)`
- `CREATE UNIQUE INDEX corrective_actions_maintenance_log_id_key ON public.corrective_actions USING btree (maintenance_log_id)`
- `CREATE UNIQUE INDEX corrective_actions_inspection_id_key ON public.corrective_actions USING btree (inspection_id)`
- `CREATE INDEX idx_corrective_open ON public.corrective_actions USING btree (equipment_id, opened_on) WHERE (resolved_at IS NULL)`

## department_users

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| department_id | integer | Không |
| user_id | integer | Không |
| role_name | character varying | Có |
| started_on | date | Không |
| ended_on | date | Có |
| id | integer | Không |

**Khóa và ràng buộc**

- `CHECK (((ended_on IS NULL) OR (ended_on >= started_on)))`
- `FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (department_id, user_id, started_on)`

**Chỉ mục**

- `CREATE UNIQUE INDEX department_users_pkey ON public.department_users USING btree (id)`
- `CREATE UNIQUE INDEX uq_department_period ON public.department_users USING btree (department_id, user_id, started_on)`
- `CREATE INDEX idx_department_user_scope ON public.department_users USING btree (user_id, department_id, started_on, ended_on)`

## departments

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| name | character varying | Không |
| code | character varying | Không |
| slug | character varying | Có |
| phone | character varying | Có |
| contact | character varying | Có |
| email | character varying | Có |
| address | character varying | Có |
| parent_department_id | integer | Có |
| manager_user_id | integer | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK (((parent_department_id IS NULL) OR (parent_department_id <> id)))`
- `FOREIGN KEY (manager_user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `FOREIGN KEY (parent_department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX departments_pkey ON public.departments USING btree (id)`
- `CREATE UNIQUE INDEX departments_code_key ON public.departments USING btree (code)`

## devices

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| category_id | integer | Không |
| code | character varying | Không |
| name | character varying | Không |
| description | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `FOREIGN KEY (category_id) REFERENCES equipment_categories(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX devices_pkey ON public.devices USING btree (id)`
- `CREATE UNIQUE INDEX devices_code_key ON public.devices USING btree (code)`

## equipment_categories

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| code | character varying | Không |
| name | character varying | Không |
| description | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipment_categories_pkey ON public.equipment_categories USING btree (id)`
- `CREATE UNIQUE INDEX equipment_categories_code_key ON public.equipment_categories USING btree (code)`

## equipment_commissioning

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| equipment_id | integer | Không |
| registered_by | integer | Không |
| registered_at | timestamp with time zone | Không |
| stage | character varying | Không |
| inspection_required | boolean | Có |
| inspection_id | integer | Có |
| reference | character varying | Có |
| review_note | character varying | Có |
| reviewed_by | integer | Có |
| reviewed_at | timestamp with time zone | Có |
| received_by | integer | Có |
| received_at | timestamp with time zone | Có |
| receipt_note | character varying | Có |

**Khóa và ràng buộc**

- `CHECK ((((stage)::text = 'DA_NHAN'::text) = ((received_at IS NOT NULL) AND (received_by IS NOT NULL))))`
- `CHECK (((stage)::text = ANY ((ARRAY['CHO_NGHIEM_THU'::character varying, 'CAN_BO_SUNG'::character varying, 'CHO_BAN_GIAO'::character varying, 'DA_NHAN'::character varying])::text[])))`
- `CHECK ((reviewed_by IS DISTINCT FROM registered_by))`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id)`
- `FOREIGN KEY (inspection_id) REFERENCES equipment_inspections(id)`
- `FOREIGN KEY (received_by) REFERENCES users(id)`
- `FOREIGN KEY (registered_by) REFERENCES users(id)`
- `FOREIGN KEY (reviewed_by) REFERENCES users(id)`
- `PRIMARY KEY (equipment_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipment_commissioning_pkey ON public.equipment_commissioning USING btree (equipment_id)`

## equipment_inspections

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| inspection_date | date | Không |
| next_inspection_date | date | Không |
| inspection_body | character varying | Có |
| certificate_number | character varying | Có |
| result | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK ((next_inspection_date >= inspection_date))`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipment_inspections_pkey ON public.equipment_inspections USING btree (id)`

## equipment_transfers

Bảng lịch sử.

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| from_department_id | integer | Không |
| to_department_id | integer | Không |
| transfer_date | timestamp with time zone | Không |
| reason | character varying | Có |
| status | character varying | Có |
| version | bigint | Không |
| requested_by_user_id | integer | Có |
| decided_by_user_id | integer | Có |
| decided_at | timestamp with time zone | Có |
| decision_note | character varying | Có |
| receipt_actor_id | integer | Có |
| receipt_at | timestamp with time zone | Có |
| receipt_note | character varying | Có |

**Khóa và ràng buộc**

- `CHECK (((status)::text = ANY ((ARRAY['CHO_DUYET'::character varying, 'DA_DUYET'::character varying, 'TU_CHOI'::character varying, 'DA_HUY'::character varying, 'CHO_NHAN'::character varying, 'DA_NHAN'::character varying, 'TU_CHOI_NHAN'::character varying])::text[]))) NOT VALID`
- `CHECK ((from_department_id <> to_department_id))`
- `FOREIGN KEY (decided_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (from_department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (receipt_actor_id) REFERENCES users(id)`
- `FOREIGN KEY (requested_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (to_department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipment_transfers_pkey ON public.equipment_transfers USING btree (id)`
- `CREATE UNIQUE INDEX uq_pending_transfer ON public.equipment_transfers USING btree (equipment_id) WHERE ((status)::text = ANY ((ARRAY['CHO_DUYET'::character varying, 'CHO_NHAN'::character varying])::text[]))`

## equipment_usage

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| equipment_id | integer | Không |
| department_id | integer | Không |
| used_on | date | Không |
| planned_hours | numeric | Không |
| used_hours | numeric | Không |
| recorded_by | integer | Không |
| recorded_at | timestamp with time zone | Không |

**Khóa và ràng buộc**

- `CHECK (((planned_hours > (0)::numeric) AND (planned_hours <= (24)::numeric)))`
- `CHECK (((used_hours >= (0)::numeric) AND (used_hours <= (24)::numeric)))`
- `FOREIGN KEY (department_id) REFERENCES departments(id)`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id)`
- `FOREIGN KEY (recorded_by) REFERENCES users(id)`
- `PRIMARY KEY (equipment_id, used_on)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipment_usage_pkey ON public.equipment_usage USING btree (equipment_id, used_on)`
- `CREATE INDEX idx_usage_period ON public.equipment_usage USING btree (used_on, department_id)`

## equipment_users

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| equipment_id | integer | Không |
| user_id | integer | Không |
| relation_type | character varying | Có |
| ended_at | timestamp with time zone | Có |

**Khóa và ràng buộc**

- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (equipment_id, user_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipment_users_pkey ON public.equipment_users USING btree (equipment_id, user_id)`

## equipments

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| code | character varying | Không |
| qr_code | character varying | Có |
| title | character varying | Không |
| model | character varying | Có |
| serial | character varying | Có |
| asset_type | character varying | Có |
| manufacturer | character varying | Có |
| origin | character varying | Có |
| import_price | numeric | Có |
| first_value | numeric | Có |
| present_value | numeric | Có |
| status | character varying | Không |
| risk_level | character varying | Có |
| department_id | integer | Không |
| device_id | integer | Không |
| unit_id | integer | Có |
| provider_id | integer | Có |
| project_id | integer | Có |
| created_at | timestamp with time zone | Không |
| updated_at | timestamp with time zone | Không |
| version | bigint | Không |
| archived_at | timestamp with time zone | Có |
| archived_by | integer | Có |
| archive_reason | character varying | Có |

**Khóa và ràng buộc**

- `CHECK ((((archived_at IS NULL) AND (archived_by IS NULL) AND (archive_reason IS NULL)) OR ((archived_at IS NOT NULL) AND (archived_by IS NOT NULL) AND (archive_reason IS NOT NULL) AND (btrim((archive_reason)::text) <> ''::text))))`
- `CHECK ((((import_price IS NULL) OR (import_price >= (0)::numeric)) AND ((first_value IS NULL) OR (first_value >= (0)::numeric)) AND ((present_value IS NULL) OR (present_value >= (0)::numeric))))`
- `CHECK (((risk_level IS NULL) OR ((risk_level)::text = ANY ((ARRAY['LOAI_A'::character varying, 'LOAI_B'::character varying, 'LOAI_C'::character varying, 'LOAI_D'::character varying])::text[]))))`
- `CHECK (((status)::text = ANY ((ARRAY['CHUA_SU_DUNG'::character varying, 'DANG_SU_DUNG'::character varying, 'HONG'::character varying, 'BAO_TRI'::character varying, 'DA_THANH_LY'::character varying])::text[])))`
- `FOREIGN KEY (archived_by) REFERENCES users(id)`
- `FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE RESTRICT`
- `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE RESTRICT`
- `FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE RESTRICT`
- `FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX equipments_pkey ON public.equipments USING btree (id)`
- `CREATE UNIQUE INDEX equipments_code_key ON public.equipments USING btree (code)`
- `CREATE INDEX idx_equipment_department ON public.equipments USING btree (department_id, id)`
- `CREATE INDEX idx_equipment_status ON public.equipments USING btree (status, id)`
- `CREATE INDEX idx_equipment_device ON public.equipments USING btree (device_id)`

## inventories

Bảng lịch sử.

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| title | character varying | Không |
| start_date | date | Không |
| end_date | date | Có |
| status | character varying | Có |
| version | bigint | Không |
| department_id | integer | Có |
| created_by_user_id | integer | Có |
| closed_by_user_id | integer | Có |

**Khóa và ràng buộc**

- `CHECK (((end_date IS NULL) OR (end_date >= start_date)))`
- `CHECK (((status)::text = ANY ((ARRAY['DANG_KIEM_KE'::character varying, 'DA_DONG'::character varying])::text[]))) NOT VALID`
- `FOREIGN KEY (closed_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (created_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (department_id) REFERENCES departments(id)`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX inventories_pkey ON public.inventories USING btree (id)`

## inventory_items

Bảng lịch sử.

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| inventory_id | integer | Không |
| equipment_id | integer | Không |
| expected_department_id | integer | Không |
| expected_status | character varying | Không |
| present | boolean | Có |
| actual_department_id | integer | Có |
| actual_status | character varying | Có |
| notes | character varying | Có |
| checked_by_user_id | integer | Có |
| checked_at | timestamp with time zone | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK (((present IS DISTINCT FROM true) OR ((actual_department_id IS NOT NULL) AND (actual_status IS NOT NULL))))`
- `CHECK (((present IS NULL) OR ((checked_by_user_id IS NOT NULL) AND (checked_at IS NOT NULL))))`
- `FOREIGN KEY (actual_department_id) REFERENCES departments(id)`
- `FOREIGN KEY (checked_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id)`
- `FOREIGN KEY (expected_department_id) REFERENCES departments(id)`
- `FOREIGN KEY (inventory_id) REFERENCES inventories(id)`
- `PRIMARY KEY (id)`
- `UNIQUE (inventory_id, equipment_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX inventory_items_pkey ON public.inventory_items USING btree (id)`
- `CREATE UNIQUE INDEX inventory_items_inventory_id_equipment_id_key ON public.inventory_items USING btree (inventory_id, equipment_id)`
- `CREATE INDEX idx_inventory_items_inventory ON public.inventory_items USING btree (inventory_id, id)`

## inventory_resolutions

Bảng lịch sử.

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| item_id | integer | Không |
| outcome | character varying | Không |
| reference | character varying | Không |
| note | character varying | Không |
| resolved_by | integer | Không |
| resolved_at | timestamp with time zone | Không |

**Khóa và ràng buộc**

- `CHECK (((outcome)::text = ANY ((ARRAY['DA_DOI_CHIEU'::character varying, 'DA_DIEU_CHUYEN'::character varying, 'DA_BAO_HONG'::character varying, 'DA_LAP_BIEN_BAN'::character varying])::text[])))`
- `FOREIGN KEY (item_id) REFERENCES inventory_items(id)`
- `FOREIGN KEY (resolved_by) REFERENCES users(id)`
- `PRIMARY KEY (item_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX inventory_resolutions_pkey ON public.inventory_resolutions USING btree (item_id)`

## liquidations

Bảng lịch sử.

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| liquidation_date | date | Không |
| reason | character varying | Có |
| recovered_amount | numeric | Có |
| status | character varying | Có |
| version | bigint | Không |
| requested_by_user_id | integer | Có |
| decided_by_user_id | integer | Có |
| decided_at | timestamp with time zone | Có |
| decision_note | character varying | Có |
| appraised_by_user_id | integer | Có |
| appraised_at | timestamp with time zone | Có |
| appraisal_note | character varying | Có |

**Khóa và ràng buộc**

- `CHECK ((((status)::text = ANY ((ARRAY['CHO_THAM_DINH'::character varying, 'CHO_DUYET'::character varying, 'DA_DUYET'::character varying, 'TU_CHOI'::character varying, 'DA_HUY'::character varying])::text[])) AND (((status)::text <> 'CHO_DUYET'::text) OR (appraised_by_user_id IS NOT NULL)) AND (num_nonnulls(appraised_by_user_id, appraised_at, appraisal_note) = ANY (ARRAY[0, 3])) AND ((appraised_by_user_id IS NULL) OR ((appraised_by_user_id IS DISTINCT FROM requested_by_user_id) AND (appraised_by_user_id IS DISTINCT FROM decided_by_user_id))))) NOT VALID`
- `CHECK (((recovered_amount IS NULL) OR (recovered_amount >= (0)::numeric)))`
- `FOREIGN KEY (appraised_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (decided_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (requested_by_user_id) REFERENCES users(id)`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX liquidations_pkey ON public.liquidations USING btree (id)`
- `CREATE UNIQUE INDEX uq_pending_liquidation ON public.liquidations USING btree (equipment_id) WHERE ((status)::text = ANY ((ARRAY['CHO_THAM_DINH'::character varying, 'CHO_DUYET'::character varying])::text[]))`

## maintenance_logs

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| maintenance_id | integer | Không |
| performed_by_user_id | integer | Có |
| performed_date | timestamp with time zone | Không |
| result_status | character varying | Có |
| notes | character varying | Có |

**Khóa và ràng buộc**

- `FOREIGN KEY (maintenance_id) REFERENCES maintenances(id) ON DELETE RESTRICT`
- `FOREIGN KEY (performed_by_user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX maintenance_logs_pkey ON public.maintenance_logs USING btree (id)`

## maintenances

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| provider_id | integer | Có |
| title | character varying | Không |
| start_date | date | Không |
| frequency_months | integer | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK (((frequency_months IS NULL) OR (frequency_months > 0)))`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX maintenances_pkey ON public.maintenances USING btree (id)`

## operation_events

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| entity_type | character varying | Không |
| entity_id | integer | Không |
| action | character varying | Không |
| actor_id | integer | Không |
| detail | character varying | Có |
| occurred_at | timestamp with time zone | Không |

**Khóa và ràng buộc**

- `FOREIGN KEY (actor_id) REFERENCES users(id)`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX operation_events_pkey ON public.operation_events USING btree (id)`
- `CREATE INDEX idx_operation_events_entity ON public.operation_events USING btree (entity_type, entity_id, id)`

## permissions

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| name | character varying | Không |
| description | character varying | Có |

**Khóa và ràng buộc**

- `PRIMARY KEY (id)`
- `UNIQUE (name)`

**Chỉ mục**

- `CREATE UNIQUE INDEX permissions_pkey ON public.permissions USING btree (id)`
- `CREATE UNIQUE INDEX permissions_name_key ON public.permissions USING btree (name)`

## procurement_requests

Bảng lịch sử.

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| department_id | integer | Không |
| requested_by_user_id | integer | Không |
| title | character varying | Không |
| estimated_cost | numeric | Có |
| request_date | date | Không |
| status | character varying | Có |
| version | bigint | Không |
| decided_by_user_id | integer | Có |
| decided_at | timestamp with time zone | Có |
| decision_note | character varying | Có |
| device_id | bigint | Có |
| requested_quantity | integer | Có |
| appraised_by_user_id | integer | Có |
| appraised_at | timestamp with time zone | Có |
| appraisal_note | character varying | Có |

**Khóa và ràng buộc**

- `CHECK ((((device_id IS NULL) AND (requested_quantity IS NULL)) OR ((device_id IS NOT NULL) AND (requested_quantity IS NOT NULL) AND (requested_quantity > 0))))`
- `CHECK ((((status)::text = ANY ((ARRAY['CHO_THAM_DINH'::character varying, 'CHO_DUYET'::character varying, 'DA_DUYET'::character varying, 'TU_CHOI'::character varying, 'DA_HUY'::character varying])::text[])) AND (((status)::text <> 'CHO_DUYET'::text) OR (appraised_by_user_id IS NOT NULL)) AND (num_nonnulls(appraised_by_user_id, appraised_at, appraisal_note) = ANY (ARRAY[0, 3])) AND ((appraised_by_user_id IS NULL) OR ((appraised_by_user_id IS DISTINCT FROM requested_by_user_id) AND (appraised_by_user_id IS DISTINCT FROM decided_by_user_id))))) NOT VALID`
- `CHECK (((estimated_cost IS NULL) OR (estimated_cost >= (0)::numeric)))`
- `FOREIGN KEY (appraised_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (decided_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (device_id) REFERENCES devices(id)`
- `FOREIGN KEY (requested_by_user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX procurement_requests_pkey ON public.procurement_requests USING btree (id)`
- `CREATE INDEX ix_procurement_pending_department ON public.procurement_requests USING btree (department_id, id) WHERE ((status)::text = 'CHO_DUYET'::text)`
- `CREATE INDEX ix_appraisal_department ON public.procurement_requests USING btree (department_id, id) WHERE ((status)::text = 'CHO_THAM_DINH'::text)`

## projects

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| code | character varying | Không |
| name | character varying | Không |
| decision_number | character varying | Có |
| procurement_method | character varying | Có |
| start_date | date | Có |
| end_date | date | Có |
| status | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK (((end_date IS NULL) OR (start_date IS NULL) OR (end_date >= start_date)))`
- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX projects_pkey ON public.projects USING btree (id)`
- `CREATE UNIQUE INDEX projects_code_key ON public.projects USING btree (code)`

## provider_categories

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| provider_id | integer | Không |
| category_id | integer | Không |

**Khóa và ràng buộc**

- `FOREIGN KEY (category_id) REFERENCES equipment_categories(id) ON DELETE RESTRICT`
- `FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE RESTRICT`
- `PRIMARY KEY (provider_id, category_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX provider_categories_pkey ON public.provider_categories USING btree (provider_id, category_id)`

## providers

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| code | character varying | Không |
| name | character varying | Không |
| tax_code | character varying | Có |
| address | character varying | Có |
| contact_name | character varying | Có |
| phone | character varying | Có |
| email | character varying | Có |
| is_active | boolean | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX providers_pkey ON public.providers USING btree (id)`
- `CREATE UNIQUE INDEX providers_code_key ON public.providers USING btree (code)`

## repair_requests

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| requested_by_user_id | integer | Không |
| request_date | timestamp with time zone | Không |
| issue_description | character varying | Không |
| priority | character varying | Có |
| status | character varying | Không |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK (((priority)::text = ANY ((ARRAY['CAO'::character varying, 'TRUNG_BINH'::character varying, 'THAP'::character varying])::text[])))`
- `CHECK (((status)::text = ANY ((ARRAY['CHO_XU_LY'::character varying, 'DANG_SUA'::character varying, 'CHO_NGHIEM_THU'::character varying, 'CHO_BAN_GIAO'::character varying, 'DA_XU_LY'::character varying, 'CHO_LINH_KIEN'::character varying, 'CHO_DON_VI_NGOAI'::character varying, 'CHO_TIEP_TUC'::character varying, 'KHONG_THE_SUA'::character varying])::text[])))`
- `CHECK ((length(TRIM(BOTH FROM issue_description)) > 0))`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (requested_by_user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (id, equipment_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX repair_requests_pkey ON public.repair_requests USING btree (id)`
- `CREATE UNIQUE INDEX uq_request_equipment ON public.repair_requests USING btree (id, equipment_id)`
- `CREATE INDEX idx_requests_equipment ON public.repair_requests USING btree (equipment_id, id)`
- `CREATE INDEX idx_requests_status ON public.repair_requests USING btree (status, id)`

## repairs

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| repair_request_id | integer | Có |
| equipment_id | integer | Không |
| provider_id | integer | Có |
| repair_cost | numeric | Có |
| start_date | timestamp with time zone | Có |
| completed_date | timestamp with time zone | Có |
| repair_details | character varying | Có |
| performed_by_user_id | integer | Có |
| result_status | character varying | Có |
| completed_by_user_id | integer | Có |
| review_result | character varying | Có |
| review_note | character varying | Có |
| reviewed_by_user_id | integer | Có |
| reviewed_at | timestamp with time zone | Có |
| received_by_user_id | integer | Có |
| received_at | timestamp with time zone | Có |
| next_step | character varying | Có |
| follow_up_date | date | Có |
| cost_department_id | integer | Có |

**Khóa và ràng buộc**

- `CHECK ((((next_step IS NULL) AND (follow_up_date IS NULL)) OR ((next_step IS NOT NULL) AND (NOT ((result_status)::text IS DISTINCT FROM 'CHUA_PHUC_HOI'::text)) AND (((next_step)::text <> 'KHONG_THE_SUA'::text) OR (follow_up_date IS NULL)))))`
- `CHECK (((completed_date IS NULL) OR ((start_date IS NOT NULL) AND (completed_date >= start_date))))`
- `CHECK (((next_step)::text = ANY ((ARRAY['CHO_LINH_KIEN'::character varying, 'CHO_DON_VI_NGOAI'::character varying, 'CHO_TIEP_TUC'::character varying, 'KHONG_THE_SUA'::character varying])::text[])))`
- `CHECK (((repair_cost IS NULL) OR (repair_cost >= (0)::numeric)))`
- `CHECK (((result_status)::text = ANY ((ARRAY['PHUC_HOI'::character varying, 'CHUA_PHUC_HOI'::character varying])::text[])))`
- `CHECK (((review_result)::text = ANY ((ARRAY['DAT'::character varying, 'KHONG_DAT'::character varying])::text[])))`
- `FOREIGN KEY (completed_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (cost_department_id) REFERENCES departments(id)`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (performed_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE RESTRICT`
- `FOREIGN KEY (received_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (repair_request_id) REFERENCES repair_requests(id) ON DELETE RESTRICT`
- `FOREIGN KEY (repair_request_id, equipment_id) REFERENCES repair_requests(id, equipment_id)`
- `FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id)`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX repairs_pkey ON public.repairs USING btree (id)`
- `CREATE UNIQUE INDEX uq_repair_in_progress ON public.repairs USING btree (repair_request_id) WHERE ((repair_request_id IS NOT NULL) AND (completed_date IS NULL))`

## role_permissions

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| role_id | integer | Không |
| permission_id | integer | Không |

**Khóa và ràng buộc**

- `FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE RESTRICT`
- `FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT`
- `PRIMARY KEY (role_id, permission_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX role_permissions_pkey ON public.role_permissions USING btree (role_id, permission_id)`

## roles

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| name | character varying | Không |
| description | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `PRIMARY KEY (id)`
- `UNIQUE (name)`

**Chỉ mục**

- `CREATE UNIQUE INDEX roles_pkey ON public.roles USING btree (id)`
- `CREATE UNIQUE INDEX roles_name_key ON public.roles USING btree (name)`

## stock_lots

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| supply_category_id | integer | Không |
| lot_number | character varying | Không |
| expiry_date | date | Không |
| remaining | integer | Không |
| recalled_by | integer | Có |
| recalled_at | timestamp with time zone | Có |
| recall_reason | character varying | Có |
| recall_reference | character varying | Có |

**Khóa và ràng buộc**

- `CHECK ((length(TRIM(BOTH FROM lot_number)) > 0))`
- `CHECK ((num_nonnulls(recalled_at, recalled_by, recall_reason, recall_reference) = ANY (ARRAY[0, 4])))`
- `CHECK ((remaining >= 0))`
- `FOREIGN KEY (recalled_by) REFERENCES users(id)`
- `FOREIGN KEY (supply_category_id) REFERENCES supply_categories(id)`
- `PRIMARY KEY (id)`
- `UNIQUE (supply_category_id, lot_number)`

**Chỉ mục**

- `CREATE UNIQUE INDEX stock_lots_pkey ON public.stock_lots USING btree (id)`
- `CREATE UNIQUE INDEX stock_lots_supply_category_id_lot_number_key ON public.stock_lots USING btree (supply_category_id, lot_number)`
- `CREATE INDEX idx_stock_lots_issue ON public.stock_lots USING btree (supply_category_id, expiry_date, id) WHERE (remaining > 0)`

## stock_movement_lots

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| movement_id | integer | Không |
| lot_id | integer | Không |
| quantity | integer | Không |

**Khóa và ràng buộc**

- `CHECK ((quantity > 0))`
- `FOREIGN KEY (lot_id) REFERENCES stock_lots(id)`
- `FOREIGN KEY (movement_id) REFERENCES stock_movements(id)`
- `PRIMARY KEY (id)`
- `UNIQUE (movement_id, lot_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX stock_movement_lots_pkey ON public.stock_movement_lots USING btree (id)`
- `CREATE UNIQUE INDEX stock_movement_lots_movement_id_lot_id_key ON public.stock_movement_lots USING btree (movement_id, lot_id)`
- `CREATE INDEX idx_stock_movement_lots_trace ON public.stock_movement_lots USING btree (lot_id, movement_id)`

## stock_movements

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| supply_category_id | integer | Không |
| kind | character varying | Không |
| quantity | integer | Không |
| balance_after | integer | Không |
| provider_id | integer | Có |
| allocation_id | integer | Có |
| reference | character varying | Không |
| request_key | character varying | Có |
| performed_by_user_id | integer | Có |
| occurred_at | timestamp with time zone | Không |

**Khóa và ràng buộc**

- `CHECK ((((kind)::text = 'ALLOCATION'::text) = (allocation_id IS NOT NULL)))`
- `CHECK (((kind)::text = ANY ((ARRAY['OPENING'::character varying, 'RECEIPT'::character varying, 'ALLOCATION'::character varying])::text[])))`
- `CHECK ((balance_after >= 0))`
- `CHECK ((quantity > 0))`
- `FOREIGN KEY (allocation_id) REFERENCES supply_allocations(id)`
- `FOREIGN KEY (performed_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (provider_id) REFERENCES providers(id)`
- `FOREIGN KEY (supply_category_id) REFERENCES supply_categories(id)`
- `PRIMARY KEY (id)`
- `UNIQUE (allocation_id)`
- `UNIQUE (request_key)`

**Chỉ mục**

- `CREATE UNIQUE INDEX stock_movements_pkey ON public.stock_movements USING btree (id)`
- `CREATE UNIQUE INDEX stock_movements_allocation_id_key ON public.stock_movements USING btree (allocation_id)`
- `CREATE UNIQUE INDEX stock_movements_request_key_key ON public.stock_movements USING btree (request_key)`
- `CREATE INDEX idx_stock_movements_category ON public.stock_movements USING btree (supply_category_id, id)`

## stock_recall_responses

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| movement_lot_id | integer | Không |
| returned | integer | Không |
| not_returned | integer | Không |
| note | character varying | Không |
| recorded_by | integer | Không |
| recorded_at | timestamp with time zone | Không |

**Khóa và ràng buộc**

- `CHECK ((not_returned >= 0))`
- `CHECK ((returned >= 0))`
- `FOREIGN KEY (movement_lot_id) REFERENCES stock_movement_lots(id)`
- `FOREIGN KEY (recorded_by) REFERENCES users(id)`
- `PRIMARY KEY (movement_lot_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX stock_recall_responses_pkey ON public.stock_recall_responses USING btree (movement_lot_id)`

## supplies_inventory

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| supply_category_id | integer | Không |
| quantity_in_stock | integer | Không |
| min_required_quantity | integer | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK (((quantity_in_stock >= 0) AND (min_required_quantity >= 0)))`
- `FOREIGN KEY (supply_category_id) REFERENCES supply_categories(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (supply_category_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX supplies_inventory_pkey ON public.supplies_inventory USING btree (id)`
- `CREATE UNIQUE INDEX uq_stock_category ON public.supplies_inventory USING btree (supply_category_id)`

## supply_allocations

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| supply_category_id | integer | Không |
| department_id | integer | Có |
| equipment_id | integer | Có |
| allocated_quantity | integer | Không |
| allocated_date | timestamp with time zone | Không |
| allocated_by_user_id | integer | Có |

**Khóa và ràng buộc**

- `CHECK (((department_id IS NULL) <> (equipment_id IS NULL))) NOT VALID`
- `CHECK ((allocated_quantity > 0))`
- `FOREIGN KEY (allocated_by_user_id) REFERENCES users(id)`
- `FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (supply_category_id) REFERENCES supply_categories(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX supply_allocations_pkey ON public.supply_allocations USING btree (id)`

## supply_categories

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| code | character varying | Không |
| name | character varying | Không |
| unit_id | integer | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (code)`

**Chỉ mục**

- `CREATE UNIQUE INDEX supply_categories_pkey ON public.supply_categories USING btree (id)`
- `CREATE UNIQUE INDEX supply_categories_code_key ON public.supply_categories USING btree (code)`

## units

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| name | character varying | Không |
| description | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `PRIMARY KEY (id)`
- `UNIQUE (name)`

**Chỉ mục**

- `CREATE UNIQUE INDEX units_pkey ON public.units USING btree (id)`
- `CREATE UNIQUE INDEX units_name_key ON public.units USING btree (name)`

## user_devices

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| user_id | integer | Không |
| device_id | character varying | Không |
| device_name | character varying | Có |
| device_type | character varying | Có |
| platform | character varying | Có |
| user_agent | character varying | Có |
| last_ip_address | character varying | Có |
| registered_at | timestamp with time zone | Có |
| last_seen_at | timestamp with time zone | Có |
| is_active | boolean | Không |
| revoked_at | timestamp with time zone | Có |

**Khóa và ràng buộc**

- `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`
- `UNIQUE (user_id, device_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX user_devices_pkey ON public.user_devices USING btree (id)`
- `CREATE UNIQUE INDEX uq_login_device ON public.user_devices USING btree (user_id, device_id)`

## user_roles

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| user_id | integer | Không |
| role_id | integer | Không |

**Khóa và ràng buộc**

- `FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT`
- `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT`
- `PRIMARY KEY (user_id, role_id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX user_roles_pkey ON public.user_roles USING btree (user_id, role_id)`

## users

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| display_name | character varying | Không |
| username | character varying | Không |
| email | character varying | Không |
| email_verified_at | timestamp with time zone | Có |
| password | character varying | Không |
| image | character varying | Có |
| address | character varying | Có |
| phone | character varying | Có |
| gender | character varying | Có |
| birthdate | date | Có |
| is_active | boolean | Không |
| created_at | timestamp with time zone | Có |
| updated_at | timestamp with time zone | Có |

**Khóa và ràng buộc**

- `PRIMARY KEY (id)`
- `UNIQUE (email)`
- `UNIQUE (username)`

**Chỉ mục**

- `CREATE UNIQUE INDEX users_pkey ON public.users USING btree (id)`
- `CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username)`
- `CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email)`
- `CREATE UNIQUE INDEX uq_users_username_lower ON public.users USING btree (lower((username)::text))`
- `CREATE UNIQUE INDEX uq_users_email_lower ON public.users USING btree (lower((email)::text))`

## warranties

| Cột | Kiểu PostgreSQL | Cho phép trống |
|---|---|---|
| id | integer | Không |
| equipment_id | integer | Không |
| provider_id | integer | Có |
| start_date | date | Không |
| end_date | date | Không |
| warranty_terms | character varying | Có |
| version | bigint | Không |

**Khóa và ràng buộc**

- `CHECK ((end_date >= start_date))`
- `FOREIGN KEY (equipment_id) REFERENCES equipments(id) ON DELETE RESTRICT`
- `FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE RESTRICT`
- `PRIMARY KEY (id)`

**Chỉ mục**

- `CREATE UNIQUE INDEX warranties_pkey ON public.warranties USING btree (id)`
