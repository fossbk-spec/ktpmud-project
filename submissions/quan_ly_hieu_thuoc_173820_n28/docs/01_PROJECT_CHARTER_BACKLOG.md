# PROJECT CHARTER, SDLC, MVP & BACKLOG

## 1. Thông tin dự án
- **Tên:** Phần mềm quản lý hiệu thuốc (CS-15) · **Nhóm:** N28 · **Lớp:** 173820.
- **Mục tiêu:** hỗ trợ chủ tiệm thuốc tự động hóa bán hàng, quản lý thông tin khách hàng, kho thuốc và kiểm soát dòng tiền doanh thu.
- **Bối cảnh:** hiệu thuốc gia đình, một cơ sở, một người vừa đứng quầy vừa quản kho vừa hạch toán; ghi chép thủ công/Excel gây tra cứu chậm, khó kiểm soát hạn dùng và đối soát tiền.
- **Người dùng:** Chủ nhà thuốc/quản lý (toàn quyền, kho, doanh thu, lợi nhuận); nhân viên bán hàng/dược sĩ đứng quầy (tra cứu, lập hóa đơn).
- **Công nghệ:** Java (JDK 26), Swing/AWT + FlatLaf 3.7.1, Maven, SQL Server 2025 Express qua JDBC (mssql-jdbc 12.6.1 jre11).

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Quản lý thuốc (+ cảnh báo sắp hết hạn); khách hàng; bán hàng/lập hóa đơn; nhà cung cấp; nhập hàng; báo cáo thống kê; tài khoản (đăng nhập, đổi mật khẩu, cấp tài khoản, phân quyền Admin/Nhân viên) |
| 🚧 Cần cải thiện | Băm mật khẩu; đưa credential DB ra cấu hình ngoài; kiểm tra quyền ở tầng xử lý; giới hạn đăng nhập sai; audit log; backup tự động và kiểm thử restore |
| ⬜ Ngoài MVP | Đăng ký khách VIP; lưu tuổi, diễn biến bệnh, cách dùng thuốc của khách (bảng `KhachHang` chỉ có `ghiChu`) – xem ADR-001 |
| 🚫 Ngoài phạm vi | Nhiều chi nhánh/đồng bộ cloud; máy quét mã vạch, máy in nhiệt; thanh toán tự động |

## 3. Giả định và ràng buộc
- Một cơ sở, ứng dụng desktop chạy tại máy quầy; dữ liệu lưu trên SQL Server cục bộ.
- Dữ liệu demo là dữ liệu mô phỏng. Báo cáo mục 3.3 ghi chuỗi kết nối và thông tin đăng nhập SQL Server còn đặt trong `DatabaseConnect.getConnection()`; cần chuyển ra cấu hình ngoài và tuyệt đối không công khai credential thật.
- Phản hồi người dùng thực tế đến từ chủ tiệm Tuệ Tâm Pharmacy (thông tin liên hệ đã ẩn).

## 4. Timeline SDLC thực tế (Câu 1)
Lịch kế hoạch ban đầu: tuần 1–13; các mốc nộp T11–T15. Cột "Bằng chứng" là artifact tương ứng trong hồ sơ.

| Giai đoạn | Thời gian | Đầu vào | Đầu ra | Phụ trách | Quyết định chính | Bằng chứng |
|---|---|---|---|---|---|---|
| 1. Xác định vấn đề & khảo sát | Tuần 1–3 | Đề tài CS-15 | Khảo sát 4 phần mềm (MISA eShop, KiotViet, VNPT Pharmacy, Pharma Deluxe); phân tích tài liệu thực tế | Cả nhóm (BA chủ trì) | Chọn mô hình hiệu thuốc đơn lẻ, desktop | Báo cáo đồ án |
| 2. Thu thập & đặc tả yêu cầu | Tuần 4–6 | Phỏng vấn chủ tiệm, quan sát, chứng từ | FR-01…FR-07, yêu cầu dữ liệu, Use Case | BA (Thành viên 01) | Ưu tiên FR Cao trước | Báo cáo đồ án |
| 3. Thiết kế | Tuần 6–8 | Yêu cầu | Kiến trúc UI–Model–DAO–Utils; ERD 3NF (8 bảng); giao diện; mẫu biểu | BA/BE/FE | Dùng JDBC trực tiếp | Báo cáo đồ án; `docs/ERD_v1.1.png` |
| 4. Lập trình | Tuần 6–12 | Thiết kế | Mã nguồn `com.pharmarcy.*`, `database_pharmarcy.sql`, `danh sách tài khoản.sql` | BE (Thành viên 02), FE (Thành viên 03) | Cắt VIP/hồ sơ bệnh; thêm vai trò; một hạn dùng/thuốc | `src/`, `docs/DECISIONS.md` |
| 5. Kiểm thử | Tuần 12–13 (28/11) | Bản build | Test Report v1: 37 TC thủ công, 37 Pass | BA/BE/FE theo bảng phân công TC | Kiểm thử hộp đen; JUnit hoãn | `report/Test_Report_v1.md` |
| 6. Triển khai/bàn giao | T11 & T15 | Build, script SQL | README cài đặt/chạy, dữ liệu mẫu, tag `v1.0` (dự kiến) | BE/FE | Chạy local, cấu hình `sa` | README §4 |
| 7. Đánh giá | Tuần 13 | Bản chạy được | Khảo sát 6 người (TB 4,33/5) + phản hồi chủ tiệm | BA | Ghi nhận giới hạn thẳng thắn | Báo cáo chương 3 |
| 8. Bảo mật, AI, review chéo, code freeze | T13–T14 | Mã nguồn | Báo cáo bảo mật, khai báo AI, review nhóm khác | Theo README §5 | Ghi nhận nợ bảo mật | `report/09_SECURITY_REVIEW.md`, `AI_USAGE.md`; review chéo |

## 5. Backlog và acceptance criteria
FR và độ ưu tiên lấy từ báo cáo 2.3.1: FR-01, 02, 03, 05, 06 = **Cao**; FR-04, FR-07 = **Trung bình**.
*Các AC dưới đây chuẩn hóa từ chức năng đã làm; cột "Test" chỉ ra test case tương ứng.*

### US-01 – Đăng nhập và phân quyền (FR-01, FR-02)
Là chủ/nhân viên, tôi muốn đăng nhập để chỉ dùng chức năng phù hợp vai trò.
| AC | Nội dung | Test |
|---|---|---|
| AC1 | Tài khoản/mật khẩu hợp lệ mới vào được | TC-01 |
| AC2 | Sai thông tin hoặc để trống → báo lỗi, không vào | TC-03, TC-04 |
| AC3 | Nhân viên không dùng được chức năng quản trị (ẩn/khóa ở UI) | TC-02 |
| AC4 | Đổi mật khẩu, cấp tài khoản, chặn trùng tên | TC-05, TC-06 |
| AC5 | Đăng xuất kết thúc phiên | TC-01, TC-03 |

### US-02 – Quản lý thuốc (FR-03)
| AC | Nội dung | Test |
|---|---|---|
| AC1 | Mã thuốc không trùng | TC-10 |
| AC2 | Trường bắt buộc không trống | TC-08 (chưa xác nhận bằng mã nguồn) |
| AC3 | Giá, số lượng không âm | TC-09 (chưa xác nhận bằng mã nguồn) |
| AC4 | Tìm theo tên một phần/mã; không có kết quả không lỗi | TC-14 |
| AC5 | Thuốc đã có chứng từ không bị xóa làm mất lịch sử | TC-13 |
| AC6 | Cảnh báo hạn dùng; biên 30/31 ngày | TC-15, TC-16 |

### US-03 – Quản lý khách hàng (FR-04)
| AC | Nội dung | Test |
|---|---|---|
| AC1 | Mã khách hàng duy nhất | TC-17 |
| AC2 | SĐT sai định dạng bị chặn | TC-18 (chưa xác nhận bằng mã nguồn) |
| AC3 | Tìm theo tên, SĐT | TC-19 |
| AC4 | Sửa/xóa khách chưa có hóa đơn | TC-20 |

### US-04 – Bán hàng, lập hóa đơn (FR-05)
| AC | Nội dung | Test |
|---|---|---|
| AC1 | Tổng tiền = tổng thành tiền các dòng | TC-21, TC-22 |
| AC2 | Không bán vượt tồn; bán đúng tồn → tồn 0 | TC-23, TC-24 |
| AC3 | Số lượng 0/âm, hóa đơn rỗng bị từ chối | TC-25, TC-26 |
| AC4 | Ghi hóa đơn, chi tiết, trừ tồn trong một transaction; lỗi giữa chừng → rollback | TC-21, TC-22, TC-24 |
| AC5 | Thuốc hết hạn: chặn/cảnh báo theo thiết kế | TC-27 (chưa xác nhận bằng mã nguồn) |

### US-05 – Nhập hàng (FR-06)
| AC | Nội dung | Test |
|---|---|---|
| AC1 | Quản lý nhà cung cấp (thêm/sửa/xóa khi chưa có phiếu) | TC-28 |
| AC2 | Phiếu nhập một/nhiều dòng, tổng tiền đúng, cộng tồn | TC-29, TC-30 |
| AC3 | Số lượng ≤ 0 hoặc đơn giá âm bị từ chối | TC-31 |
| AC4 | Lỗi giữa chừng → rollback | TC-29, TC-30, TC-31 |

### US-06 – Báo cáo (FR-07)
| AC | Nội dung | Test |
|---|---|---|
| AC1 | Báo cáo theo ngày khớp tổng hóa đơn | TC-32 |
| AC2 | Theo tháng/năm: doanh thu, chi phí, lợi nhuận khớp chứng từ | TC-33 |
| AC3 | Kỳ không có giao dịch hiển thị 0 | TC-34 |

## 6. Backlog sau đánh giá (ưu tiên duy nhất, dùng chung cho `07` và `09`)
| Ưu tiên | Hạng mục | Trạng thái |
|---|---|---|
| **P0** | Hoàn thiện hồ sơ nộp: sửa `submission.json` theo validator, xác nhận CI, quét secret/PII, email duyệt thay thế API | Hoàn thành |
| **P1** | Băm mật khẩu (bcrypt/Argon2id/PBKDF2); đưa chuỗi kết nối ra cấu hình ngoài | Chưa hoàn thành theo báo cáo 3.3 |
| **P1** | Kiểm tra quyền ở tầng DAO/service (`Auth.isAdmin()` đã kiểm tra `Auth.user != null`) | Chưa hoàn thành theo báo cáo 3.3 |
| **P1** | Sao lưu định kỳ và diễn tập khôi phục; audit log; giới hạn đăng nhập sai | Chưa hoàn thành theo báo cáo 3.3 (backup thủ công) |
| **P2** | Bổ sung kiểm thử tự động JUnit cho DAO và hàm tính tiền/tồn; kiểm thử rollback bán/nhập | Chưa có minh chứng trong báo cáo được cung cấp |
| **P2** | Bảng `LoThuoc` (hạn dùng theo lô); lưu snapshot đơn giá bán trong chi tiết hóa đơn | Hướng phát triển |
| **P2** | Đo và tối ưu SQL (query plan, index) | Chưa có minh chứng trong báo cáo được cung cấp |
| **P3** | Cải thiện UI cho người mới | Hướng phát triển |
| **P3** | Máy quét mã vạch, máy in nhiệt, thanh toán QR | Hướng phát triển |
| **P4** | Cloud/đa chi nhánh | Hướng phát triển |
