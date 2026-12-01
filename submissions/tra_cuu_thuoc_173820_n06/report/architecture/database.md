# Thiết kế cơ sở dữ liệu

> ThamThuoc v1.0 — Nhóm 6 (202414334, 202414030). Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

## 1. ERD
![ERD](./images/database_erd.png)

SQLite, SQLAlchemy. Từ điển dữ liệu dưới đây trích cấu trúc từ bản SQLite được cung cấp, không trích dữ liệu cá nhân.

## Bảng `active_ingredients`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Có |
| name | VARCHAR(255) | — | Có |
| description | TEXT | — | Không |

Không có FK khai báo trong bản SQLite này.

## Bảng `symptoms`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Có |
| name | VARCHAR(255) | — | Có |
| description | TEXT | — | Không |

Không có FK khai báo trong bản SQLite này.

## Bảng `medicines`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Có |
| name | VARCHAR(255) | — | Có |
| sdk_code | VARCHAR(50) | — | Không |
| active_ingredient_id | INTEGER | — | Không |
| strength | VARCHAR(100) | — | Không |
| dosage_form | VARCHAR(100) | — | Không |
| manufacturer | VARCHAR(255) | — | Không |
| indication | TEXT | — | Có |
| contraindication | TEXT | — | Không |
| side_effect | TEXT | — | Không |
| warning | TEXT | — | Không |
| dosage | TEXT | — | Không |
| pharmacokinetics | TEXT | — | Không |
| interaction | TEXT | — | Không |
| storage | TEXT | — | Không |

FK khai báo: active_ingredient_id → active_ingredients.id.

## Bảng `medicine_symptoms`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| medicine_id | INTEGER | 1 | Có |
| symptom_id | INTEGER | 2 | Có |

FK khai báo: symptom_id → symptoms.id, medicine_id → medicines.id.

## Bảng `search_histories`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Có |
| keyword | VARCHAR(255) | — | Không |
| search_type | VARCHAR(50) | — | Có |
| result_summary | TEXT | — | Không |
| created_at | DATETIME | — | Không |

Không có FK khai báo trong bản SQLite này.

## Bảng `image_processing_histories`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Có |
| operation_type | VARCHAR(50) | — | Có |
| image_path | VARCHAR(500) | — | Không |
| original_filename | VARCHAR(255) | — | Không |
| content_type | VARCHAR(100) | — | Không |
| detected_medicine_name | VARCHAR(255) | — | Không |
| result_text | TEXT | — | Không |
| result_summary | TEXT | — | Không |
| status | VARCHAR(30) | — | Có |
| error_message | TEXT | — | Không |
| created_at | DATETIME | — | Không |
| profile_id | INTEGER | — | Không |
| prescription_date | VARCHAR(10) | — | Không |
| image_sha256 | VARCHAR(64) | — | Không |

Không có FK khai báo trong bản SQLite này.

## Bảng `drug_interactions`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Không |
| ingredient_a | TEXT | — | Có |
| ingredient_b | TEXT | — | Có |
| severity | TEXT | — | Không |
| description | TEXT | — | Không |
| recommendation | TEXT | — | Không |
| source | TEXT | — | Có |

Không có FK khai báo trong bản SQLite này.

## Bảng `ingredient_aliases`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Không |
| alias_name | TEXT | — | Có |
| active_ingredient_id | INTEGER | — | Có |
| source | TEXT | — | Có |
| review_status | TEXT | — | Có |
| review_note | TEXT | — | Không |
| created_at | TEXT | — | Có |

FK khai báo: active_ingredient_id → active_ingredients.id.

## Bảng `medicine_ingredients`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| medicine_id | INTEGER | 1 | Có |
| active_ingredient_id | INTEGER | 2 | Có |
| source | TEXT | — | Có |
| review_status | TEXT | — | Có |
| review_note | TEXT | — | Không |
| created_at | TEXT | — | Có |
| strength | VARCHAR | — | Không |

FK khai báo: active_ingredient_id → active_ingredients.id, medicine_id → medicines.id.

## Bảng `profiles`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Có |
| name | VARCHAR(120) | — | Có |
| note | TEXT | — | Không |
| created_at | DATETIME | — | Không |

Không có FK khai báo trong bản SQLite này.

## Bảng `ingredient_interaction_notes`
| Cột | Kiểu | PK | NOT NULL |
| --- | --- | --- | --- |
| id | INTEGER | 1 | Không |
| ingredient_key | TEXT | — | Có |
| ingredient_name | TEXT | — | Có |
| note | TEXT | — | Có |
| note_hash | TEXT | — | Có |
| source | TEXT | — | Có |

Không có FK khai báo trong bản SQLite này.

## Quy mô danh mục triển khai đã ghi nhận
| Dữ liệu | Số lượng |
| --- | --- |
| Thuốc | 19890 |
| Hoạt chất | 1265 |
| Thuốc có liên kết hoạt chất | 14704 |
| Liên kết | 28628 |
| Tương tác | 532 |
| Ghi chú | 710 |

`review_status` là trạng thái dữ liệu, không phải chứng nhận lâm sàng. `profile_id` liên kết logic với hồ sơ. Bản cloud khôi phục danh mục từ gzip; dữ liệu phát sinh có thể mất khi redeploy.
