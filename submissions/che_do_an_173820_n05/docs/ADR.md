# Quyết định kiến trúc (ADR) của DietCare

Ghi lại các quyết định lớn của nhóm: vì sao đổi, chọn gì và ảnh hưởng ra sao. Minh chứng là các Pull Request, commit trong repo https://github.com/Zeref52/diet-control-system-KTPMUD-173820.

## ADR-01. Triển khai online miễn phí (Vercel + Neon) thay cho đóng gói Docker

- **Ngày:** 10/12/2026, sau góp ý buổi bảo vệ sơ bộ 09/12
- **Bối cảnh:** kế hoạch ban đầu là đóng gói Docker để giảng viên tự chạy. Buổi 09/12 nhóm chỉ demo được trên máy cục bộ; giảng viên yêu cầu có link truy cập được.
- **Lựa chọn đã xét:** (a) giữ Docker; (b) Render cho API + Neon cho CSDL + Vercel cho giao diện; (c) Vercel cho cả giao diện và API (Express chạy dạng serverless) + Neon.
- **Quyết định:** chọn (c). Một project Vercel phục vụ cả giao diện tĩnh và API ở `/api`, nên không cần cấu hình CORS giữa hai tên miền; CSDL PostgreSQL trên Neon cùng vùng Singapore.
- **Hệ quả:** có link online, tự cập nhật khi merge vào main. Đổi lại: máy chủ ngủ khi không có người dùng (lần đầu chờ 5 đến 10 giây, giao diện có thông báo "Máy chủ đang khởi động"); một số thư viện phải hạ phiên bản (pdfkit 0.17.2) để chạy trên Vercel; Docker vẫn giữ cho môi trường phát triển (`src/docker-compose.yml`).
- **Minh chứng:** PR #13, PR #14, `src/vercel.json`, `src/api/index.js`.

## ADR-02. Không đưa nhập liệu bằng OCR vào bản cuối

- **Ngày:** 06/12/2026
- **Bối cảnh:** khảo sát cho thấy 59,4% người trả lời thích ghi bữa bằng chụp ảnh; nhóm thử OCR ảnh nhãn dinh dưỡng bằng Tesseract.js.
- **Kết quả đo:** 95,8% trên 20 ảnh tổng hợp nhưng 20% trên 5 ảnh sản phẩm thật (`report/BaoCao_BaoMat_DanhGiaAI.md`, mục 4).
- **Quyết định:** không đưa vào bản cuối, ghi vào mục "Chưa làm" và backlog.
- **Lý do:** số liệu dinh dưỡng sai dẫn tới cảnh báo sai, ảnh hưởng người có bệnh nền; độ chính xác trên ảnh thật quá thấp.
- **Hệ quả:** nhu cầu ghi bữa nhanh được đáp ứng bằng cách khác: khẩu phần quen thuộc, món gần đây, chép bữa hôm qua, tìm không dấu.

## ADR-03. Khẩu phần và thành phần món lưu thành bảng riêng

- **Ngày:** 11/12 và 16/12/2026
- **Bối cảnh:** góp ý 09/12: người dùng không biết một bát phở bao nhiêu gram; khảo sát: 34,4% khó ước lượng khẩu phần.
- **Quyết định:** bảng `food_portions` (món, tên khẩu phần, số gram, khẩu phần mặc định) và bảng `food_components` (món, thành phần, số gram). Giá trị dinh dưỡng chỉ lưu một lần theo 100 g trong `foods`; calo của khẩu phần tính khi ghi bữa.
- **Lý do:** tránh lưu trùng giá trị dinh dưỡng ở nhiều nơi; sửa số liệu một món thì mọi khẩu phần và món ghép tự đúng theo.
- **Hệ quả:** truy vấn món cần ghép thêm bảng (đã có index nhờ khóa UNIQUE (food_id, unit_name) và khóa chính (dish_id, component_id)); dữ liệu mẫu 176 thực phẩm, 497 khẩu phần.
- **Minh chứng:** PR #13 (food_portions), PR #21 (food_components), `src/database/schema.sql`.

## ADR-04. Web App cài như ứng dụng (PWA) thay cho app native

- **Bối cảnh:** 84,4% người khảo sát muốn dùng trên điện thoại; nhóm 3 người, thời gian còn lại 3 tuần.
- **Quyết định:** làm một Web App responsive có manifest và service worker để cài từ trình duyệt.
- **Hệ quả:** một mã nguồn cho máy tính và điện thoại; chưa có thông báo đẩy và chưa đưa lên cửa hàng ứng dụng.
