# Kiến trúc C4, UML & Các quyết định kiến trúc — ADR (`ARCHITECTURE_C4_ADR.md`)

> Phục vụ Hồ sơ SDLC (Mục III), Câu 1, Câu 3 và Câu 8 (`KTPMUD_Danh_Gia_Cuoi_Ky_Do_An_v2.0.0`).

## 1. Mô hình kiến trúc C4

### 1.1. C1 — System Context

```mermaid
flowchart TB
    Player([Người chơi vãng lai - Player])
    Host([Chủ nhóm / Chủ sân - Host])
    Admin([Quản trị viên - Admin])

    System[Badminton Connect\nNền tảng kết nối & ghép sân cầu lông Hà Nội]

    OSM([OpenStreetMap & Nominatim\nBản đồ số & tìm tọa độ])
    Pay([Cổng thanh toán MoMo / VNPay\nHiện tại: Giả lập nội bộ])
    OTP([Dịch vụ SMS / Email OTP\nHiện tại: Giả lập OTP_DEV_MODE])

    Player -->|Tìm kèo, ghép sân, đánh giá| System
    Host -->|Đăng kèo, duyệt yêu cầu, đánh giá| System
    Admin -->|Xác thực Host, khóa tài khoản, xử lý báo cáo| System

    System -->|Lấy tile bản đồ & geocoding| OSM
    System -.->|Giao dịch cọc - điểm mở rộng| Pay
    System -.->|Gửi mã OTP & nhắc lịch - điểm mở rộng| OTP
```

### 1.2. C2 — Container Architecture

```mermaid
flowchart LR
    Browser[Trình duyệt Web / Mobile\nHTML5, CSS3, Vanilla JS, Leaflet.js\nDeploy: Netlify hoặc Static tại '/']
    API[Backend API Service\nPython 3.11+, FastAPI, Uvicorn ASGI\nDeploy: Render]
    DB[(Relational Database\nSQLite WAL / PostgreSQL\n8 bảng dữ liệu)]

    Browser -->|REST API JSON + Bearer JWT| API
    Browser -->|WebSocket '/ws' cập nhật slot & thông báo| API
    API -->|SQLAlchemy ORM + Atomic SQL| DB
```

### 1.3. C3 — Component Architecture (Backend `src/`)

```mermaid
flowchart TB
    subgraph Routers ["Tầng API Routers (src/routers/)"]
        R1[auth.py]
        R2[users.py]
        R3[courts.py]
        R4[bookings.py]
        R5[reviews.py]
        R6[notifications.py]
        R7[reports.py]
        R8[admin.py]
    end

    subgraph Core ["Tầng Nghiệp vụ & Bảo mật"]
        SEC[security.py\nJWT HS256, bcrypt, RBAC]
        RL[ratelimit.py\nSliding-window limiter]
        SVC[services.py\nTransaction, Lock slot, Notify, Reputation]
        RULES[rules.py\nLuật nghiệp vụ thuần Python]
        RT[realtime.py\nWebSocket Hub]
    end

    subgraph Data ["Tầng Dữ liệu"]
        MOD[models.py\n8 ORM Models]
        DB[(database.py\nSQLite WAL / FK / Init)]
        MIG[legacy_migration.py\nBackup & Convert DB cũ]
    end

    Routers --> SEC
    Routers --> RL
    Routers --> SVC
    SVC --> RULES
    SVC --> RT
    SVC --> MOD
    MOD --> DB
    DB --> MIG
```

## 2. Sơ đồ tuần tự UML — Luồng xin ghép sân chống Overbooking (`UC-01`)

```mermaid
sequenceDiagram
    actor P1 as Người chơi A
    actor P2 as Người chơi B
    participant API as POST /api/bookings
    participant SVC as services.create_booking
    participant DB as SQLite/PostgreSQL

    Note over DB: Court #1 còn slot_trong = 1
    par Hai người bấm xin ghép cùng lúc
        P1->>API: POST /api/bookings (court_id=1)
        P2->>API: POST /api/bookings (court_id=1)
    end

    API->>SVC: Kiểm tra role, thời gian, trùng đơn, phương thức cọc
    SVC->>DB: UPDATE courts SET slot_trong = slot_trong - 1<br/>WHERE id=1 AND trang_thai='open' AND slot_trong >= 1

    alt Request của P1 khớp trước
        DB-->>SVC: rowcount = 1
        SVC->>DB: INSERT bookings (pending) + payments (paid) + notifications
        SVC->>DB: COMMIT
        SVC-->>P1: HTTP 200 (booking_id, slot_con_lai=0) + push /ws
    else Request của P2 đến sau
        DB-->>SVC: rowcount = 0
        SVC->>DB: ROLLBACK
        SVC-->>P2: HTTP 409 ("Đã kín chỗ!")
    end
```

## 3. Các quyết định kiến trúc quan trọng (ADR)

### ADR-01: Tách biệt Frontend tĩnh (Vanilla JS + Leaflet) và Backend REST/WebSocket (FastAPI)
- **Bối cảnh:** Nhóm có 2 thành viên, cần triển khai thật lên nền tảng miễn phí (Netlify cho Frontend, Render cho Backend) đồng thời cho phép người chấm chạy cục bộ bằng một lệnh duy nhất.
- **Quyết định:** Xây dựng Backend bằng Python FastAPI + Uvicorn (tự động sinh Swagger UI tại `/docs` và phục vụ thư mục `frontend/` tại `/`), Frontend bằng HTML5/CSS3/Vanilla JS + Leaflet (không phụ thuộc bước build Node.js).
- **Lý do & Đánh đổi:**
  - *Ưu điểm:* Không cần toolchain build phức tạp (chạy cục bộ chỉ cần Python), tải nhẹ trên điện thoại, dễ tách deploy Netlify + Render và dễ kiểm thử API trực tiếp qua `TestClient`.
  - *Đánh đổi:* Khi giao diện phình to sẽ thiếu kiểm tra kiểu tĩnh như TypeScript; giảm thiểu bằng cách tách module rõ ràng (`common.js`, `main.js`, `host.js`, `extras.js`, `login.js`) và dùng hàm `esc()` chống XSS.

### ADR-02: Chống Overbooking bằng Conditional Atomic `UPDATE` + Partial Unique Index thay vì khóa bi quan toàn bảng
- **Bối cảnh:** Khi nhiều người cùng đặt vào slot cuối cùng (`slot_trong = 1`), kiểm tra kiểu `if court.slot_trong >= n: court.slot_trong -= n` trong Python dễ gặp race condition (TOCTOU). SQLite lại không hỗ trợ `SELECT ... FOR UPDATE` như PostgreSQL.
- **Quyết định:** Trong `services.py::reserve_slots`, thực hiện câu lệnh `UPDATE` có điều kiện trực tiếp trong CSDL (`WHERE id = :id AND trang_thai = 'open' AND slot_trong >= :n`), kiểm tra `rowcount == 1`; đồng thời đặt partial unique index `uq_booking_active` trên `(user_id, court_id)` với điều kiện `trang_thai IN ('pending', 'approved')` để chặn bấm đúp/song song từ cùng một tài khoản; bật `PRAGMA journal_mode=WAL` và `PRAGMA busy_timeout=30000`.
- **Lý do & Đánh đổi:**
  - *Ưu điểm:* Hoạt động nhất quán trên cả SQLite (demo/dev) và PostgreSQL (mở rộng cloud), không bao giờ làm `slot_trong < 0`, được kiểm chứng bằng `test_no_overbooking_under_concurrency` (12 luồng tranh 3 slot).
  - *Đánh đổi:* Giả định chạy một máy chủ DB duy nhất; phần đẩy thông báo `/ws` và `ratelimit.py` hiện lưu trong bộ nhớ tiến trình (nếu scale nhiều worker cần bổ sung Redis).

### ADR-03: Tách lớp luật nghiệp vụ thuần Python (`rules.py`) và tự động chuyển đổi CSDL cũ (`legacy_migration.py`)
- **Bối cảnh:** Cần giữ khả năng kiểm thử nhanh các quy tắc nghiệp vụ không phụ thuộc framework và đảm bảo dữ liệu từ bản `badminton.db` 3 bảng cũ không bị mất khi nâng cấp lên 8 bảng.
- **Quyết định:** Gom toàn bộ hằng số chính sách và hàm tính toán thuần (`EDIT_LOCK_HOURS`, `FREE_CANCEL_HOURS`, `reputation_label`, `court_display_status`, `hash_otp`, `strip_accents`) vào `src/rules.py`; viết `src/legacy_migration.py` tự sao lưu `.bak` trước khi migrate khi `init_db()` phát hiện schema cũ.
- **Lý do & Đánh đổi:**
  - *Ưu điểm:* 26 unit test thuần Python trong `test_rules.py`, `test_ratelimit.py`, `test_legacy_migration.py` chạy dưới 0.2 giây không cần cài FastAPI/SQLAlchemy; nâng cấp DB an toàn, giữ nguyên mật khẩu đã băm.
  - *Đánh đổi:* Cần giữ đồng bộ quy tắc giữa `rules.py` và các ràng buộc validation ở `routers/` & `frontend/`.
