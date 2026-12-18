# Kiến trúc, C4 và ERD — source nền
## C4 Context
```mermaid
flowchart LR
  O[Chủ trại] --> S[HaHa Farm]
  W[Nhân viên] --> S
  G[Khách thử] --> S
  S --> X[Tệp Excel]
```
## C4 Container
```mermaid
flowchart LR
  UI[React / Vinext] -->|HTTPS JSON| API[Cloudflare Worker / API routes]
  API --> A[Xác thực và phân quyền]
  API --> M[mutateFarm / service]
  A --> DB[(Cloudflare D1 SQLite)]
  M --> DB
  UI --> CL[Demo clone]
  UI --> EX[OOXML Excel]
```
Local: Wrangler và D1 mô phỏng, cùng schema khởi tạo; dữ liệu riêng. Không xác nhận sơ đồ nội bộ bản online mới.
## ERD vật lý thực tế (src/db/schema.ts)
```mermaid
erDiagram
 FARM_DOCUMENTS {
 string farm_id PK
 string payload
 int revision
 string updated_at
 }
 AUTH_USERS {
 string id PK
 string farm_id
 string username
 string password_hash
 string full_name
 string role
 string worker_id
 }
 AUTH_SESSIONS {
 string token_hash PK
 string user_id
 int expires_at
 }
 FARM_ACCESS_CODES {
 string farm_code PK
 string farm_id
 }
 AUTH_ATTEMPTS {
 string attempt_key PK
 int failures
 int reset_at
 }
 FARM_DOCUMENTS ||--o{ AUTH_USERS : logical
 AUTH_USERS ||--o{ AUTH_SESSIONS : logical
 FARM_DOCUMENTS ||--o| FARM_ACCESS_CODES : logical
```
Các cạnh là quan hệ logic theo service, không khẳng định có FK SQL. Unique index farm+username và farm_id của access codes.
## Mô hình logic nghiệp vụ
```mermaid
erDiagram
 BARN ||--o{ FLOCK : contains
 WORKER }o--o{ FLOCK : assigned
 FLOCK ||--o{ FEEDING : tracks
 INVENTORY ||--o{ FEEDING : supplies
 FLOCK ||--o{ HEALTH : tracks
 WORKER ||--o{ ATTENDANCE : records
 FLOCK ||--o{ FINANCE : costs
 FLOCK ||--o{ TASK : schedules
```
Các thực thể logic là mảng trong document JSON, không phải bảng vật lý. Xem ADR. 
