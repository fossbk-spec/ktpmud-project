# Đánh giá nhận dạng thuốc từ ảnh đơn thuốc — ThamThuoc

**Ngày tổng hợp:** 16/12/2026  
**Phạm vi:** kiểm thử thủ công đầu ra của quy trình OCR và phân tích đơn thuốc.  
**Tập thử:** 5 lượt kết quả giao diện do nhóm cung cấp; 1 ảnh trùng, loại khỏi thống kê, còn 4 ảnh khác nhau.  
**Phiên bản/commit thực tế khi quét:** chưa ghi nhận.

## 1. Phương pháp

Đối chiếu từng dòng thuốc trong ảnh mẫu với kết quả hệ thống trước chỉnh sửa thủ công. Chấp nhận tên hoạt chất hoặc tên thương mại nếu tên đó được ghi trên cùng dòng ảnh; bỏ qua khác biệt chữ hoa/thường và chuẩn hóa đơn vị. Tên sai hoặc có ký tự thừa không được tính là đúng. Mỗi dòng thuốc chỉ được ghép với một kết quả. Đếm các dòng thuốc được đánh số trong ảnh RX03; dòng Cotrimoxazol lặp, không đánh số, không tính thành thuốc riêng. Đây là quy ước đánh giá, không xác nhận tính hợp lệ y khoa của đơn.

Ảnh `RX*_input.png` là phần danh sách thuốc được cắt từ ảnh mẫu nhóm cung cấp, bỏ vùng định danh; không phải ảnh chụp màn hình hay bản sao toàn bộ đầu vào đã quét. Các file `RX*_result.txt` là trích đoạn kết quả giao diện do nhóm gửi, không phải JSON hoặc ảnh chụp màn hình gốc.

## 2. Kết quả

| Mã ảnh | Số thuốc trên ảnh | Số thuốc hệ thống trả về | Tên đúng | Tỷ lệ nhận diện tên (recall) | Minh chứng |
|---|---:|---:|---:|---:|---|
| RX01 | 2 | 2 | 1 | 50,0% | [Ảnh](RX01_input.png) · [Kết quả](RX01_result.txt) |
| RX02 | 3 | 3 | 3 | 100,0% | [Ảnh](RX02_input.png) · [Kết quả](RX02_result.txt) |
| RX03 | 4 | 5 | 4 | 100,0% | [Ảnh](RX03_input.png) · [Kết quả](RX03_result.txt) |
| RX04 | 4 | 1 | 1 | 25,0% | [Ảnh](RX04_input.png) · [Kết quả](RX04_result.txt) |
| **Tổng** | **13** | **11** | **9** | **69,2%** | |

- Recall tên thuốc = 9/13 = **69,2%**.
- Precision tên thuốc = 9/11 = **81,8%**.
- F1 = 75,0%.
- Hàm lượng: 8/8 trường hàm lượng có ghi rõ được chép đúng ở dòng tương ứng (kể cả dòng tên thuốc sai); nếu yêu cầu đúng cả tên lẫn hàm lượng: 7/8. Không tính dung tích 10 ml / 30 ml là hàm lượng.

## 3. Đối chiếu cụ thể

| Mã ảnh | Tên trên ảnh | Tên hệ thống trả về | Đánh giá |
|---|---|---|---|
| RX01 | Docifix | Docifix | Đúng |
| RX01 | Chymodk | Chymodok x | Sai tên / thừa ký tự |
| RX02 | Amoxicillin+Clavulanic (Augmentin) | Augmentin | Đúng |
| RX02 | Alphachymotripsin (Alphachymotrypsine) | Alphachymotrypsine | Đúng |
| RX02 | Multivitamin (Newcobex) | Multivitamin | Đúng tên chung |
| RX03 | Tenofovir | Tenofovir | Đúng |
| RX03 | Lamivudine | Lamivudine | Đúng |
| RX03 | Dolutegravir | Dolutegravir | Đúng tên, chưa xác minh hoạt chất |
| RX03 | Cotrimoxazol | Cotrimoxazol | Đúng |
| RX03 | — | Cotrimoxazol (dòng bổ sung) | Thừa theo quy ước đếm dòng đánh số |
| RX04 | Cefprozil | Cefprozil | Đúng |
| RX04 | Ambroxol | — | Bỏ sót |
| RX04 | Levocetirizine | — | Bỏ sót |
| RX04 | Nemydexa | — | Bỏ sót |

Ảnh thứ năm trùng RX02, kết quả tương tự nên không đưa vào mẫu thống kê.

## 4. Nhận xét

Hệ thống đọc được một phần đáng kể tên thuốc nhưng còn lỗi thừa ký tự, lặp dòng và bỏ sót thuốc ở đơn dạng bảng. Nhận dạng đúng tên không đồng nghĩa với xác minh đúng hoạt chất hay đánh giá tương tác chính xác. Cần đối chiếu ảnh gốc và cải thiện tách dòng, xử lý bảng, chống trùng.

Tập thử nhỏ, chưa xác minh nguồn gốc/tính hợp lệ của các đơn, chưa có đo CER/WER, số lượng, cách dùng, độ trễ hoặc độ chính xác chuyên môn; không dùng số liệu này để suy rộng cho toàn hệ thống. Các mẫu chỉ phục vụ kiểm thử kỹ thuật, không dùng để kê đơn hay hướng dẫn điều trị. Không công khai ảnh nguyên bản chứa thông tin cá nhân.
