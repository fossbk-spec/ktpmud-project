# Đặc tả yêu cầu hệ thống Quản lý thiết bị y tế

**Nhóm** `173820_n37` · **MSSV** `202414086`, `202414055`, `202414331`

Hệ thống theo dõi hồ sơ thiết bị, hiện trạng theo khoa, sửa chữa và biến động tài sản. Phạm vi bản đồ án bao gồm bảy nhóm chức năng. Quyền chi tiết trong bản demo là cấu hình của đồ án và cần đối chiếu với quy trình thực tế của cơ sở sử dụng nếu triển khai ngoài phạm vi môn học.

| Phân hệ | Yêu cầu chính |
|---|---|
| Tài khoản và phân quyền | Đăng nhập, quản lý phiên, cấu hình quyền theo vai trò và chặn thao tác vượt quyền. |
| Tổ chức và khoa phòng | Quản lý khoa, phân công nhân sự, giới hạn dữ liệu theo khoa và lưu lịch sử. |
| Danh mục | Quản lý nhóm và loại thiết bị, đơn vị tính, nhà cung cấp, dự án và vật tư. |
| Thiết bị và điều chuyển | Lưu hồ sơ, tra cứu và tổng hợp theo trạng thái/khoa. Cán bộ có quyền duyệt phiếu từ ngày ghi trên phiếu theo giờ Việt Nam. Thiết bị giữ khoa quản lý cũ đến khi khoa đích xác nhận nhận máy. |
| Bảo hành và kỹ thuật | Lập yêu cầu sửa chữa, ghi kết quả, nghiệm thu độc lập, bàn giao và lưu lịch sử. Theo dõi bảo trì, kiểm định và công việc khắc phục. |
| Nghiệp vụ tài sản | Theo dõi đề xuất mua sắm, phê duyệt theo quyền, chốt kiểm kê và lưu hồ sơ thanh lý. |
| Kho | Theo dõi nhập/cấp/tồn, hạn dùng và truy xuất lô. Phiếu thiếu số lượng còn hạn để cấp bị từ chối toàn bộ. |

Backend kiểm tra quyền và dữ liệu đầu vào, đồng thời lưu những thay đổi liên quan trong một giao dịch. Các mục tiêu độ bao phủ, độ trễ và tải chưa có kết quả đo để xác nhận. Xem [đặc tả theo mã yêu cầu](../src/docs/SRS_v1.0.md), [ma trận truy vết](../src/docs/RTM.md) và [bằng chứng kiểm thử](Test-Report-v1.md).
