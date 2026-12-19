# 6.2.3 Data Dictionary

Data Dictionary được xây dựng nhằm mô tả chi tiết cấu trúc dữ liệu của cơ sở dữ liệu trong hệ thống trao đổi tài liệu học tập sinh viên (**CampusShelf**). Nội dung bao gồm tên bảng, tên thuộc tính, kiểu dữ liệu, độ dài, khóa chính (PK), khóa ngoại (FK), ràng buộc và ý nghĩa của từng thuộc tính.

Việc xây dựng Data Dictionary giúp nhóm thống nhất cách tổ chức và sử dụng dữ liệu trong quá trình phát triển hệ thống. Đây cũng là cơ sở để triển khai cơ sở dữ liệu bằng DDL và xây dựng các chức năng xử lý dữ liệu ở phía backend.

## 1. `USER` – Người dùng

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `user_id` | `BIG_INT` | PK | `NOT NULL` | Mã người dùng |
| `full_name` | `VARCHAR(100)` | | `NOT NULL` | Họ tên |
| `email` | `VARCHAR(255)` | | `UNIQUE, NOT NULL` | Email |
| `password_hash` | `VARCHAR(255)` | | `NOT NULL` | Mật khẩu (đã băm) |
| `reputation_score` | `DECIMAL(3,2)` | | `CHECK 0–5` | Điểm uy tín |
| `status` | `VARCHAR(20)` | | `DEFAULT ACTIVE` | Trạng thái |

## 2. `BOOKS` – Tài liệu

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `book_id` | `BIG_INT` | PK | `NOT NULL` | Mã tài liệu |
| `title` | `VARCHAR(255)` | | `NOT NULL` | Tên tài liệu |
| `author` | `VARCHAR(255)` | | `NOT NULL` | Tác giả |
| `publisher` | `VARCHAR(255)` | | | Nhà xuất bản |
| `category` | `VARCHAR(100)` | | `NOT NULL` | Thể loại |

## 3. `BOOK_POSTS` – Bài đăng

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `post_id` | `BIG_INT` | PK | `NOT NULL` | Mã bài đăng |
| `book_id` | `BIG_INT` | FK | `NOT NULL` | Tài liệu đăng |
| `owner_id` | `BIG_INT` | FK | `NOT NULL` | Người đăng |
| `description` | `TEXT` | | | Mô tả |
| `condition` | `VARCHAR(20)` | | `CHECK` | Tình trạng tài liệu |
| `status` | `VARCHAR(20)` | | `DEFAULT ACTIVE` | Trạng thái |

> **Chú ý:** `BOOKS` lưu trữ thông tin định danh và mô tả chung của tài liệu, trong khi `BOOK_POSTS` lưu thông tin về việc người dùng đăng tải tài liệu đó lên hệ thống, bao gồm người đăng, mô tả bổ sung, tình trạng và trạng thái bài đăng. Tách hai thực thể giúp phân biệt dữ liệu tài liệu với dữ liệu phát sinh từ hoạt động đăng tin và trao đổi, tránh dư thừa dữ liệu và đạt chuẩn 3NF.

## 4. `EXCHANGE_REQUESTS` – Yêu cầu trao đổi

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `request_id` | `BIG_INT` | PK | `NOT NULL` | Mã yêu cầu |
| `post_id` | `BIG_INT` | FK | `NOT NULL` | Bài đăng muốn trao đổi |
| `requester_id` | `BIG_INT` | FK | `NOT NULL` | Người yêu cầu |
| `offered_post_id` | `BIG_INT` | FK | `NOT NULL` | Tài liệu đề nghị trao đổi |
| `message` | `TEXT` | | | Nội dung |
| `status` | `VARCHAR(20)` | | `CHECK` | Trạng thái |

## 5. `TRANSACTIONS` – Giao dịch

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `transaction_id` | `BIG_INT` | PK | `NOT NULL` | Mã giao dịch |
| `request_id` | `BIG_INT` | FK | `UNIQUE` | Yêu cầu liên quan |
| `status` | `VARCHAR(20)` | | `CHECK` | Trạng thái |
| `created_at` | `TIMESTAMP` | | `DEFAULT NOW` | Thời gian tạo |
| `completed_at` | `TIMESTAMP` | | | Thời gian hoàn thành |

## 6. `MESSAGES` – Tin nhắn

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `message_id` | `BIG_INT` | PK | `NOT NULL` | Mã tin nhắn |
| `sender_id` | `BIG_INT` | FK | `NOT NULL` | Người gửi |
| `receiver_id` | `BIG_INT` | FK | `NOT NULL` | Người nhận |
| `transaction_id` | `BIG_INT` | FK | | Giao dịch liên quan |
| `content` | `TEXT` | | `NOT NULL` | Nội dung |
| `is_read` | `BOOLEAN` | | `DEFAULT FALSE` | Trạng thái đọc |

## 7. `MEETINGS` – Cuộc hẹn

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `meeting_id` | `BIG_INT` | PK | `NOT NULL` | Mã cuộc hẹn |
| `transaction_id` | `BIG_INT` | FK | `NOT NULL` | Giao dịch |
| `created_by` | `BIG_INT` | FK | `NOT NULL` | Người tạo |
| `meeting_time` | `TIMESTAMP` | | `NOT NULL` | Thời gian |
| `location_name` | `VARCHAR(255)` | | `NOT NULL` | Địa điểm |
| `status` | `VARCHAR(20)` | | `CHECK` | Trạng thái |

## 8. `REVIEWS` – Đánh giá

| Trường | Kiểu | PK/FK | Ràng buộc | Ý nghĩa |
| :--- | :--- | :--- | :--- | :--- |
| `review_id` | `BIG_INT` | PK | `NOT NULL` | Mã đánh giá |
| `transaction_id` | `BIG_INT` | FK | `NOT NULL` | Giao dịch |
| `reviewer_id` | `BIG_INT` | FK | `NOT NULL` | Người đánh giá |
| `reviewed_user_id` | `BIG_INT` | FK | `NOT NULL` | Người được đánh giá |
| `rating` | `INT` | | `CHECK 1–5` | Điểm đánh giá |
| `comment` | `TEXT` | | | Nhận xét |
