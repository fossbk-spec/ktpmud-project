# Bản đồ sự kiện lịch sử Việt Nam — ban_do_lich_su_n02

Trang web nhằm tái hiện các vị trí và sự kiện lịch sử theo thời gian thực 

## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Bất kỳ ai có đam mê hay mong muốn tìm hiểu và ôn tập lịch sử
- **Tính năng chính của MVP (3–5):**
1. Bản đồ tương tác
2. Tra cứu & lọc
3. Chi tiết sự kiện
4. Quiz lịch sử
5. Góp ý
- **Demo:** https://drive.google.com/drive/folders/1BUyKWjNQMEO_dyQMPAZv7PFPwljeHsNE?usp=sharing · **Ảnh chụp:** <img width="945" height="453" alt="image" src="https://github.com/user-attachments/assets/a875d61c-aeae-4798-95d7-57267d1cfbf2" />


## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | 1, 2, 3, 4, 5 |
| 🚧 Đang làm | không |
| ⬜ Chưa làm | không |
| 🚫 Ngoài phạm vi | không |

## 3. Kiến trúc & công nghệ
<img width="2400" height="1340" alt="image" src="https://github.com/user-attachments/assets/102db57c-bce3-4020-9f3c-5a0c4442c64d" />

- Ngôn ngữ/framework + phiên bản: HTML, node.js, SQLite 3.0
- Cấu trúc thư mục `src/`:
```
├── config/database.js      # Kết nối SQLite (helpers + transaction)
├── database/               # File cơ sở dữ liệu SQLite (history_map.sqlite)
├── models/                 # Truy vấn DB + schema + seed
├── controllers/            # Xử lý logic API
├── routes/index.js         # Gom tất cả API routes
├── middleware/             # Auth JWT, validate, upload
├── public/
│   ├── index.html          # Bản đồ công khai
│   ├── admin.html          # Quản trị
│   ├── data/               # GeoJSON lãnh thổ đã style
│   └── js/api.js           # Helper dùng chung frontend
├── map/                    # Dữ liệu bản đồ gốc (GeoJSON / QGIS)
└── server.js               # Entry point
```
## 4. Cài đặt & cách sử dụng
**Yêu cầu môi trường:** Node.js, SQLite bản mới nhất

#### LƯU Ý: HÃY CHỌN ĐÚNG LỆNH CHO HỆ ĐIỀU HÀNH ĐANG CHẠY TRÊN MÁY TÍNH CỦA BẠN, DÒNG CÒN LẠI THÌ XÓA (NHƯ MÁY BẠN CHẠY WINDOWS THÌ XÓA DÒNG "LINUX VÀ MACOS")
```bash
# 0. Cài dependency (NHỚ NHẬP TRONG TERMINAL/COMMAND PROMPT/POWERSHELL CHỨ ĐỪNG MỞ TRONG SQLLITE HAY NODE.JS FOR GOD SAKE)
npm install

# 1. Trỏ đến thư mục chứa dữ liệu (CỰC KỲ QUAN TRỌNG ĐỂ PHẦN MỀM CHẠY ĐƯỢC, ĐỪNG HỎI TẠI SAO CHƯA CHỊU CHẠY NẾU CHƯA LÀM BƯỚC NÀY)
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
| 12 | Kiểm thử & tích hợp | Trang web | 202414237 | Trang web hoạt động | ✅ |
| 13 | Bảo mật, hiệu năng & AI | Bảo mật, hiệu năng & AI | 202414237, 202414071 | Xong | ✅ |
| 14 | Review chéo & code freeze | Nhóm 11 | 202414237, 202414071 | Xong | ✅ |
| 15 | Nghiệm thu & bảo vệ | Bảo vệ đề tài | 202414237, 202414071 | Xong | ✅ |

Cập nhật cột *Trạng thái* (⬜ chưa / 🚧 đang / ✅ xong) vào cuối mỗi tuần.

## 6. Nhóm & tuân thủ
- Mã nhóm: 173820-n02 · Thành viên: `202414071 – kiểm thử`, `202414237 - back-end`
- Zero PII/PHI: Xác nhận
- Công cụ AI đã dùng & phạm vi: Antigravity (dùng để đưa web online), Claude (minh họa bằng hình ảnh và "giải ngố" nhiều thuật ngữ)
- Dữ liệu lớn (>10MB): https://drive.google.com/drive/folders/1BUyKWjNQMEO_dyQMPAZv7PFPwljeHsNE?usp=sharing

## Cấu trúc thư mục bài nộp
- `report/` — SRS, C4 Model, Test Report, báo cáo cuối kỳ
- `src/` — mã nguồn
- `slides/` — slide thuyết trình
