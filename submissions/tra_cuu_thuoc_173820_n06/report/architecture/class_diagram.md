# Class Diagram

> ThamThuoc v1.0 — Nhóm 6 (202414334, 202414030). Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

![Class diagram](./images/class_diagram.png)

## Các lớp miền nghiệp vụ
| Lớp | Trách nhiệm |
| --- | --- |
| Medicine | Thông tin sản phẩm thuốc |
| ActiveIngredient | Danh mục hoạt chất |
| MedicineIngredient | Liên kết thuốc – hoạt chất, hàm lượng, trạng thái |
| DrugInteraction | Cặp hoạt chất và cảnh báo |
| IngredientInteractionNote | Ghi chú tương tác |
| Profile | Tổ chức đơn thuốc |
| ImageProcessingHistory | Kết quả ảnh/đơn và metadata |
| SearchHistory | Lịch sử tra cứu |

```mermaid
classDiagram
 Medicine "1" -- "0..*" MedicineIngredient
 ActiveIngredient "1" -- "0..*" MedicineIngredient
 Profile "0..1" -- "0..*" ImageProcessingHistory : logical
 DrugInteraction ..> ActiveIngredient : tên chuẩn hóa
 IngredientInteractionNote ..> ActiveIngredient : khóa tên
 class Medicine {
   int id
   string name
   string strength
 }
 class ActiveIngredient {
   int id
   string name
 }
 class MedicineIngredient {
   int medicine_id
   int active_ingredient_id
   string review_status
 }
 class Profile {
   int id
   string name
 }
 class ImageProcessingHistory {
   int id
   int profile_id
   string result_text
 }
 class SearchHistory {
   int id
   string keyword
 }
```
Quan hệ tương tác theo tên/khóa hoạt chất, không giả định FK trực tiếp. Sơ đồ là mô hình miền, không phải bản sao đầy đủ mọi lớp ORM.
