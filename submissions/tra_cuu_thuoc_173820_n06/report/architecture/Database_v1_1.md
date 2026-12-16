# ERD và data dictionary — ThamThuoc v1.1

Ngày 16/12/2026. Đối chiếu `src/backend/database/models.py`, `database/migrations.py` và schema ORM tạo trên SQLite tạm. Các bảng catalog đọc bằng SQL (không được ORM tạo tự động) được tham chiếu theo [database.md v1.0](database.md); chưa kiểm tra trực tiếp bản catalog cuối trong deployment. Đây là bản bổ sung, không ghi đè ERD hình ảnh cũ.

## 1. ERD các thực thể ORM và quan hệ dữ liệu

```mermaid
erDiagram
    ACTIVE_INGREDIENTS o|--o{ MEDICINES : "FK cũ (tương thích)"
    MEDICINES ||--o{ MEDICINE_INGREDIENTS : "FK medicine_id"
    ACTIVE_INGREDIENTS ||--o{ MEDICINE_INGREDIENTS : "FK active_ingredient_id"
    PROFILES o|..o{ IMAGE_PROCESSING_HISTORIES : "profile_id logic"
    ACTIVE_INGREDIENTS ||--o{ INGREDIENT_ALIASES : "FK catalog"
    MEDICINES {
        int id PK
        string name
        string strength
        int active_ingredient_id FK
    }
    ACTIVE_INGREDIENTS {
        int id PK
        string name UK
    }
    MEDICINE_INGREDIENTS {
        int medicine_id PK, FK
        int active_ingredient_id PK, FK
        string source
        string review_status
    }
    PROFILES {
        int id PK
        string owner_id
        string name
    }
    IMAGE_PROCESSING_HISTORIES {
        int id PK
        string owner_id
        int profile_id
        string operation_type
        text result_text
        string status
    }
    SEARCH_HISTORIES {
        int id PK
        string owner_id
        string keyword
    }
    INGREDIENT_ALIASES {
        int id PK
        int active_ingredient_id FK
        string alias_name
        string review_status
    }
    DRUG_INTERACTIONS {
        int id PK
        string ingredient_a
        string ingredient_b
        string severity
        string source
    }
    INGREDIENT_INTERACTION_NOTES {
        int id PK
        string ingredient_key
        string note_hash
        string source
    }
```

`profile_id` là liên kết logic 0..1 hồ sơ cho mỗi lịch sử, không phải FK vật lý. Hai bảng tương tác tham chiếu theo tên/khóa chuẩn hóa; không khai báo FK đến active_ingredients trong bản catalog đã mô tả. owner_id là khóa phân tách phiên, không có bảng tài khoản. `symptoms` và `medicine_symptoms` là bảng catalog lịch sử, ngoài phạm vi tính năng tra cứu triệu chứng v1.1.

## 2. Data dictionary hiện tại

| Thực thể | Thuộc tính (kiểu, ràng buộc) | Vai trò |
|---|---|---|
| active_ingredients | id INTEGER PK; name VARCHAR NOT NULL UNIQUE; description TEXT nullable | Danh mục hoạt chất |
| medicines | id INTEGER PK; name VARCHAR NOT NULL; sdk_code, strength, dosage_form, manufacturer VARCHAR nullable; indication, contraindication, side_effect, warning TEXT nullable; active_ingredient_id INTEGER FK nullable | Sản phẩm, thông tin tham chiếu; FK cũ để tương thích |
| medicine_ingredients | medicine_id và active_ingredient_id INTEGER PK ghép, FK; source/review_status VARCHAR NOT NULL; review_note TEXT nullable; created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP | Quan hệ nhiều-nhiều và tình trạng đối chiếu; khai báo ondelete CASCADE phía thuốc, RESTRICT phía hoạt chất |
| profiles | id INTEGER PK; owner_id, client_ip VARCHAR(64) nullable; name VARCHAR(120) NOT NULL; note TEXT nullable; created_at DATETIME mặc định thời gian | Nhóm đơn theo phiên, không phải tài khoản |
| search_histories | id INTEGER PK; owner_id/client_ip VARCHAR(64) nullable; keyword VARCHAR(255); search_type VARCHAR(50) NOT NULL; result_summary TEXT; created_at DATETIME | Lịch sử tìm kiếm |
| image_processing_histories | id INTEGER PK; owner_id/client_ip VARCHAR(64) nullable; operation_type VARCHAR(50) NOT NULL; image_path VARCHAR(500), original_filename VARCHAR(255), content_type VARCHAR(100), detected_medicine_name VARCHAR(255), result_text/result_summary/error_message TEXT nullable; status VARCHAR(30) NOT NULL; profile_id INTEGER, prescription_date VARCHAR(10), image_sha256 VARCHAR(64), created_at DATETIME | Lịch sử OCR, bao bì, nhập tay; kết quả JSON trong TEXT |
| drug_interactions | id, ingredient_a/b, severity, description, recommendation, source (theo catalog v1.0; schema sản xuất chưa kiểm tra lại) | Cặp hoạt chất, dữ liệu tương tác có nguồn |
| ingredient_interaction_notes | id, ingredient_key, ingredient_name, note, note_hash, source (catalog v1.0) | Ghi chú từ nguồn tham chiếu |
| ingredient_aliases | id, alias_name, active_ingredient_id FK, source, review_status, review_note, created_at (catalog v1.0) | Tên đồng nghĩa của hoạt chất |

Trong catalog cũ còn có các trường bổ sung như dosage, pharmacokinetics, interaction, storage và strength ở bảng liên kết; không coi chúng là trường ORM mới nếu models.py chưa ánh xạ.

## 3. Ràng buộc, toàn vẹn và dữ liệu lịch sử

- PK ghép của medicine_ingredients ngăn lặp cặp thuốc–hoạt chất, hỗ trợ thuốc phối hợp. Chỉ liên kết xác minh được dùng khi rà soát tương tác.
- Name thuốc không unique vì có sản phẩm khác hàm lượng/hãng; hoạt chất có UNIQUE tên trong schema ORM.
- Backend kiểm tra hồ sơ cùng owner trước gán, chỉ cho gán loại đơn, khi xóa hồ sơ gỡ gán hoặc xóa lịch sử. profile_id không có FK, rủi ro orphan nếu thao tác SQL ngoài API hoặc đồng thời; đề xuất ràng buộc FK và test concurrency khi nâng cấp.
- SQLite schema có khai báo FK nhưng kết nối sqlite3 thử nghiệm trả PRAGMA foreign_keys=0; listener hiện chỉ đăng ký vn_fold. Chưa chứng minh enforcement FK cho mọi connection; cần bật và kiểm thử trước khi coi CASCADE/RESTRICT được thực thi.
- Lưu snapshot phân tích trong result_text; cập nhật chỉnh sửa/reanalyze hiện ghi vào bản ghi, không có hệ thống audit version bất biến. image_sha256 giúp nhận diện ảnh trùng/cache, không UNIQUE.
- Migration thêm cột owner_id/client_ip/profile_id/prescription_date/image_sha256 khi thiếu; tạo index owner_id, profile_id và image_sha256. Sao lưu trước migration bằng SQLite backup API và integrity_check. Xem [models](../../src/backend/database/models.py), [migration](../../src/backend/database/migrations.py), [database](../../src/backend/database/database.py).

## 4. Dữ liệu mẫu và query plan

Dữ liệu tổng hợp của bộ test tại [conftest.py](../../src/backend/tests/conftest.py): 6 tên thuốc giả, 4 hoạt chất giả, liên kết tổng hợp và một tương tác giả lập; không dùng như thông tin y khoa.

[Script inspect_schema.py](../evidence/database/inspect_schema.py) tạo DB tạm, áp dụng migration, in PRAGMA table_info, foreign_key_list, index_list và EXPLAIN QUERY PLAN của truy vấn lịch sử (projection rút gọn, lọc owner_id/operation_type, sắp xếp created_at và phân trang). [Output thực tế](../evidence/database/query_plan.txt): dùng index owner_id nhưng vẫn cần temp B-tree để sắp xếp; integrity_check=ok trên CSDL giả lập. Không có benchmark tải sản xuất. Có thể cân nhắc index ghép owner_id, created_at và đo lại với dữ liệu lớn.

Khôi phục danh mục từ gzip qua prepare_database.py; snapshot lịch sử/ảnh phát sinh cần backup riêng và kiểm thử restore. Chưa có tự động backup bền vững trên Render.
