# Backlog sau đánh giá và roadmap — CRE-HINT

Backlog được theo dõi bằng GitHub Issues trong milestone [Sau Tuần 15](https://github.com/truonghoanglong364/CRE-HINT/milestone/1) của repo CRE-HINT (tạo ngày 19/12/2026). Thứ tự ưu tiên: rủi ro bảo mật và mất dữ liệu trước, sau đó là thiếu bằng chứng đánh giá, cuối cùng là nợ kỹ thuật.

## Backlog

| Mã | Ưu tiên | Hạng mục | Nhóm | Issue |
|---|---|---|---|---|
| B-01 | Cao | Khoá tự đăng ký vai trò bác sĩ, nhân viên y tế | Bảo mật | [#3](https://github.com/truonghoanglong364/CRE-HINT/issues/3) |
| B-02 | Cao | Giới hạn bác sĩ trên lượt khám được phân công | Bảo mật | [#4](https://github.com/truonghoanglong364/CRE-HINT/issues/4) |
| B-03 | Cao | Không cho lưu nháp đè kết quả đã công bố | Toàn vẹn dữ liệu | [#5](https://github.com/truonghoanglong364/CRE-HINT/issues/5) |
| B-04 | Cao | Đo p95 trên bản Render/Turso và khảo sát sau dùng thử | Đánh giá | [#6](https://github.com/truonghoanglong364/CRE-HINT/issues/6) |
| B-05 | Trung bình | Gộp tiếp nhận vào một giao dịch và thêm UNIQUE số thứ tự | Toàn vẹn dữ liệu | [#7](https://github.com/truonghoanglong364/CRE-HINT/issues/7) |
| B-06 | Trung bình | Rate limit đăng nhập, giới hạn CORS, nhật ký truy cập hồ sơ | Bảo mật | [#8](https://github.com/truonghoanglong364/CRE-HINT/issues/8) |
| B-07 | Thấp | Ô hẹn tái khám trống sau khi khôi phục phiên bản | Lỗi | [#9](https://github.com/truonghoanglong364/CRE-HINT/issues/9) |
| B-08 | Trung bình | Bỏ truy vấn N+1 ở danh sách bệnh nhân và thêm phân trang | Hiệu năng | [#10](https://github.com/truonghoanglong364/CRE-HINT/issues/10) |
| B-09 | Trung bình | Diễn tập khôi phục CSDL Turso | Vận hành | [#11](https://github.com/truonghoanglong364/CRE-HINT/issues/11) |
| B-10 | Trung bình | Test tự động cho route chưa phủ và test giao diện | Kiểm thử | [#12](https://github.com/truonghoanglong364/CRE-HINT/issues/12) |
| B-11 | Trung bình | Tính ngày dùng thuốc theo giờ Việt Nam | Lỗi | [#13](https://github.com/truonghoanglong364/CRE-HINT/issues/13) |
| B-12 | Thấp | Tách server.js theo router và thống nhất tên trường JSON | Nợ kỹ thuật | [#14](https://github.com/truonghoanglong364/CRE-HINT/issues/14) |
| B-13 | Thấp | Bỏ bảng users_legacy bằng migration | Nợ kỹ thuật | [#15](https://github.com/truonghoanglong364/CRE-HINT/issues/15) |
| B-14 | Thấp | Cập nhật SRS theo thay đổi FR-5.3 và thêm FR-5.5 | Tài liệu | [#16](https://github.com/truonghoanglong364/CRE-HINT/issues/16) |
| B-15 | Cao | Ngưỡng cảnh báo sinh hiệu có mặc định, bác sĩ chỉnh theo bệnh nhân; cân nặng theo mức thay đổi (khảo sát: ưu tiên số 1, 11/13) | Người dùng | [#17](https://github.com/truonghoanglong364/CRE-HINT/issues/17) |
| B-16 | Trung bình | Thông báo đẩy cho cảnh báo ưu tiên (khảo sát: 12/13) | Người dùng | [#18](https://github.com/truonghoanglong364/CRE-HINT/issues/18) |
| B-17 | Trung bình | Biểu đồ xu hướng sinh hiệu phía bác sĩ (khảo sát: 7/13) | Người dùng | [#19](https://github.com/truonghoanglong364/CRE-HINT/issues/19) |
| B-18 | Trung bình | Khoá lạc quan (`row_version` + `If-Match`) khi lưu nháp kết luận (học từ review chéo N27) | Toàn vẹn dữ liệu | [#20](https://github.com/truonghoanglong364/CRE-HINT/issues/20) |

Căn cứ ưu tiên: B-01…B-03 cho phép truy cập trái phép hoặc làm bệnh nhân mất kết quả đã công bố (ảnh hưởng an toàn người bệnh nếu dùng thật); B-04 là bằng chứng còn thiếu cho NFR-01 và tác động người dùng; B-05, B-09 là rủi ro dữ liệu; phần còn lại là chất lượng và nợ kỹ thuật.

## Nợ kỹ thuật đã ghi nhận

- `server.js` một tệp 1.000+ dòng, SQL viết trực tiếp trong route (B-12).
- Endpoint cũ `PUT /api/visits/{id}/result` ghi đè kết quả không qua phiên bản, vẫn còn song song với luồng nháp/công bố.
- `users_legacy` và trigger đồng bộ (B-13).
- AI-CDSS trả văn bản cố định; dữ liệu HIS mô phỏng có giá trị kiểm tra hợp lệ cố định.
- Ngày tính theo UTC (B-11); response trộn snake_case/camelCase.

## Mức độ sẵn sàng triển khai

| Bối cảnh | Sẵn sàng? | Lý do |
|---|---|---|
| Demo học tập, dữ liệu synthetic | **Có** | Chạy ổn định trên Render; test và CI; tài liệu đủ để người khác dựng lại |
| Thử nghiệm nội bộ với nhân viên y tế, dữ liệu giả | **Có điều kiện** | Cần xong B-01, B-02, B-03 trước |
| Dùng với bệnh nhân thật | **Không** | AI mô phỏng chưa kiểm định; thiếu nhật ký truy cập, xoá mềm, sao lưu đã diễn tập; chưa đánh giá pháp lý về dữ liệu sức khoẻ và phần mềm y tế |

## Roadmap

| Giai đoạn | Thời gian | Nội dung | Tiêu chí hoàn thành |
|---|---|---|---|
| 1. Vá rủi ro | Tuần 16 (đến 27/12/2026) | B-01, B-02, B-03; trả lời phản biện (`PHAN_BIEN.md`) | 3 issue đóng, mỗi issue có test hồi quy |
| 2. Bằng chứng | Tháng 1/2027 | B-04, B-09, B-05 | Có số p95 production; một lần khôi phục Turso được ghi lại; khảo sát sau dùng thử ≥ 10 phản hồi |
| 3. Chất lượng | Tháng 1–2/2027 | B-06, B-08, B-10, B-11, B-07 | Độ phủ `server.js` ≥ 75%; 3 kịch bản demo có test Playwright |
| 4. Mở rộng (nếu tiếp tục) | Sau 2/2027 | Chuẩn HL7 FHIR, thiết bị đo tại nhà (thay FR-5.3), AI có kiểm định | Ngoài phạm vi học phần |
