# 6.2.2 Thiết kế ERD

Mô hình thực thể – liên kết (ERD) được xây dựng dựa trên 8 thực thể chính của hệ thống trao đổi tài liệu học tập sinh viên (**CampusShelf**). Trong đó, mỗi thực thể được biểu diễn bằng một bảng dữ liệu và các mối quan hệ giữa các thực thể được thể hiện thông qua các khóa ngoại (FK).

```mermaid
erDiagram
    USER ||--o{ BOOK_POSTS : "đăng"
    BOOKS ||--o{ BOOK_POSTS : "được đăng thành"
    BOOK_POSTS ||--o{ EXCHANGE_REQUESTS : "nhận / đem đổi"
    USER ||--o{ EXCHANGE_REQUESTS : "gửi yêu cầu"
    EXCHANGE_REQUESTS ||--o| TRANSACTIONS : "trở thành"
    TRANSACTIONS ||--o{ MESSAGES : "có"
    USER ||--o{ MESSAGES : "gửi / nhận"
    TRANSACTIONS ||--o{ MEETINGS : "có"
    USER ||--o{ MEETINGS : "tạo"
    TRANSACTIONS ||--o{ REVIEWS : "có"
    USER ||--o{ REVIEWS : "viết / được đánh giá"

    USER {
        BIG_INT user_id PK
        VARCHAR student_code
        VARCHAR full_name
        VARCHAR email
        VARCHAR password_hash
        DECIMAL reputation_score
        VARCHAR status
    }

    BOOKS {
        BIG_INT book_id PK
        VARCHAR title
        VARCHAR author
        VARCHAR publisher
        VARCHAR category
    }

    BOOK_POSTS {
        BIG_INT post_id PK
        BIG_INT book_id FK
        BIG_INT owner_id FK
        TEXT description
        VARCHAR condition
        VARCHAR status
    }

    EXCHANGE_REQUESTS {
        BIG_INT request_id PK
        BIG_INT post_id FK
        BIG_INT requester_id FK
        BIG_INT offered_post_id FK
        TEXT message
        VARCHAR status
    }

    TRANSACTIONS {
        BIG_INT transaction_id PK
        BIG_INT request_id FK
        VARCHAR status
        TIMESTAMP created_at
        TIMESTAMP completed_at
    }

    MESSAGES {
        BIG_INT message_id PK
        BIG_INT sender_id FK
        BIG_INT receiver_id FK
        BIG_INT transaction_id FK
        TEXT content
        BOOLEAN is_read
    }

    MEETINGS {
        BIG_INT meeting_id PK
        BIG_INT transaction_id FK
        BIG_INT created_by FK
        TIMESTAMP meeting_time
        VARCHAR location_name
        VARCHAR status
    }

    REVIEWS {
        BIG_INT review_id PK
        BIG_INT transaction_id FK
        BIG_INT reviewer_id FK
        BIG_INT reviewed_user_id FK
        INT rating
        TEXT comment
    }
```
