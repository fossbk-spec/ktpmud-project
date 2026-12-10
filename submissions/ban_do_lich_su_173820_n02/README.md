# Bản đồ sự kiện lịch sử Việt Nam — ban_do_lich_su_n02

Trang web nhằm tái hiện các vị trí và sự kiện lịch sử theo thời gian thực 

<!--
  Quy định: xem trang "Nộp Bài Đồ Án" (https://fossbk-spec.github.io/ktpmud-book/nop_bai).
  Giữ nguyên 6 tiêu đề mục bên dưới (CI kiểm tra). Xóa mọi dòng "(điền ...)" và
  chú thích HTML này trước khi nộp. Người lạ phải chạy được MVP trong ≤ 15 phút.
  Không ghi họ tên đầy đủ, khóa API, dữ liệu thật.
-->

## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Bất kỳ ai có đam mê hay mong muốn tìm hiểu và ôn tập lịch sử
- **Tính năng chính của MVP (3–5):**
1. Hiển thị bản đồ tương tác
2. Hiển thị sự kiện trên bản đồ
3. Đăng nhập quản trị
4. Timeline sự kiện

- **Demo:** (link video hoặc GIF) · **Ảnh chụp:** `report/screenshot-01.png`

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | 1, 2 |
| 🚧 Đang làm | 4 |
| ⬜ Chưa làm | 3 |
| 🚫 Ngoài phạm vi | không |

## 3. Kiến trúc & công nghệ
(điền sơ đồ C4 Context/Container — ảnh hoặc Mermaid)

- Ngôn ngữ/framework + phiên bản: HTML, node.js, SQLite 3.0
- Cấu trúc thư mục `src/`: (điền)

## 4. Cài đặt & cách sử dụng
**Yêu cầu môi trường:** Node.js, SQLite bản mới nhất

#### LƯU Ý: HÃY CHỌN ĐÚNG LỆNH CHO HỆ ĐIỀU HÀNH ĐANG CHẠY TRÊN MÁY TÍNH CỦA BẠN, DÒNG CÒN LẠI THÌ XÓA (NHƯ MÁY BẠN CHẠY WINDOWS THÌ XÓA DÒNG "LINUX VÀ MACOS")
```bash
# 0. Cài dependency (NHỚ NHẬP TRONG TERMINAL/COMMAND PROMPT/POWERSHELL CHỨ ĐỪNG MỞ TRONG SQLLITE HAY NODE.JS FOR GOD SAKE)
npm install

# 1. Trỏ đến thư mục chứa dữ liệu (CỰC KỲ QUAN TRỌNG NẾU MUỐN PHẦN MỀM CHẠY ĐƯỢC, ĐỪNG HỎI TẠI SAO CHƯA CHỊU CHẠY NẾU CHƯA LÀM BƯỚC NÀY)
	#1.1. Windows
	cd <đường dẫn thư mục chứa dữ liệu, nhanh nhất là đến thư mục chứa dữ liệu thì chọn thư mục đó rồi chọn "Copy as path">
	#1.2. Linux và macOS/OS X
	cd <đường dẫn thư mục chứa dữ liệu>

# 2. Tạo file cấu hình từ mẫu (nếu chưa có .env)
	#2.1. Windows (cmd): 
	copy .env.example .env
	#2.2. Linux và macOS/OS X
	cp .env.example .env 
	
# 3. Khởi động (server tự kết nối SQLite, tạo bảng + tài khoản admin + dữ liệu mẫu nếu DB trống)
	npm start
```
Khi chạy đúng, terminal sẽ in ra `Da ket noi SQLite database "..."` và `Server listening on port 3000`.

Truy cập:
- **Bản đồ công khai:** http://localhost:3000/
- **Quản trị:** http://localhost:3000/admin


**Dữ liệu/tài khoản mẫu (synthetic):** admin, password: admin123

**Kịch bản sử dụng (≥ 3):**
1. Người dùng mở trang bản đồ. -> Hệ thống tải bản đồ nền và dữ liệu sự kiện mặc định.

2. Người dùng chọn một sự kiện từ bản đồ hoặc danh sách. -> Hệ thống nhận mã sự kiện và truy vấn thông tin chi tiết.

3. Quản trị viên đăng nhập vào hệ thống. -> Hệ thống xác thực tài khoản và quyền quản trị.


## 5. Hướng phát triển Tuần 11–15
| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 (từ 18/11) | Chốt MVP & CI | hoàn thành README.md | 202414071 | Xong | ✅ |
| 12 | Kiểm thử & tích hợp | (điền) | (điền) | (điền) | ⬜ |
| 13 | Bảo mật, hiệu năng & AI | (điền) | (điền) | (điền) | ⬜ |
| 14 | Review chéo & code freeze | (điền) | (điền) | (điền) | ⬜ |
| 15 | Nghiệm thu & bảo vệ | (điền) | (điền) | (điền) | ⬜ |

Cập nhật cột *Trạng thái* (⬜ chưa / 🚧 đang / ✅ xong) vào cuối mỗi tuần.

## 6. Nhóm & tuân thủ
- Mã nhóm: (điền) · Thành viên: `MSSV – vai trò`
- Zero PII/PHI: (xác nhận toàn bộ dữ liệu là synthetic)
- Công cụ AI đã dùng & phạm vi: (điền)
- Dữ liệu lớn (>10MB): (link Drive/Kaggle/HuggingFace nếu có)

## Cấu trúc thư mục bài nộp
- `report/report.docx` — SRS, C4 Model, Test Report, báo cáo cuối kỳ
- `src/` — mã nguồn
- `slides/presentation.pptx` — slide thuyết trình
