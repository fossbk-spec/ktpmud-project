# Test Report v1

**Hệ thống Quản lý thiết bị y tế (CS-9)**

**Nhóm** `173820_n37`

**MSSV** `202414086`, `202414055`, `202414331`

**Phiên bản kiểm thử lại** commit `83e9c58`, gồm bản sửa ngày duyệt điều chuyển

**Ngày lập** 09/12/2026

## 1. Phạm vi và môi trường

Đợt kiểm thử bao quát API và lưu trữ PostgreSQL, định tuyến qua Gateway, xử lý phiên ở frontend và các luồng sử dụng chính trên trình duyệt. Backend dùng Java 21 và PostgreSQL 14.22 do bộ kiểm thử khởi tạo trên cổng tạm. Gateway dùng một dịch vụ mô phỏng để kiểm tra định tuyến và lỗi kết nối. Kiểm thử trình duyệt dùng Playwright với Edge trên máy Windows và phiên bản ứng dụng chạy cục bộ. Dữ liệu dùng trong các ca kiểm thử là dữ liệu tạo riêng cho kiểm thử và trình diễn.

## 2. Kết quả đã ghi nhận

| Bộ kiểm thử | Lần chạy | Kết quả | Bằng chứng |
|---|---|---|---|
| Backend sau khi sửa điều chuyển | 09/12/2026 lúc 01:02 giờ Việt Nam, Windows, múi giờ JVM mặc định | **43/43 đạt**, 0 thất bại, 0 lỗi, 0 bỏ qua | Maven Surefire. `BackendIntegrationTest` đạt 42/42 trên PostgreSQL. `AssetServiceTest` đạt 1/1 cho mốc đầu ngày Việt Nam. |
| Gateway và chế độ mô phỏng | 09/12/2026, Windows | 8/8 đạt, 0 lỗi, 0 bỏ qua | Maven Surefire, `GatewayIntegrationTest` (7), `MockIntegrationTest` (1) |
| Phiên đăng nhập ở frontend | 09/12/2026, Windows | 5/5 đạt, 0 lỗi, 0 bỏ qua | Node test runner, `frontend/tests/client.test.mjs` |
| E2E trên Edge | 02/12/2026, bản kiểm thử có trước commit `2bdc213` | 7/7 đạt | Playwright, `demo.spec.js` và `workspace.spec.js`. Có ca hồ sơ thiết bị và sửa chữa, phạm vi khoa, kho, bảo trì, kiểm kê, quản trị và phê duyệt tài sản. |
| E2E biểu đồ thiết bị và mua sắm | 04/12/2026, Gateway local | Hai kịch bản có kết quả đạt được lưu riêng | Có thao tác lọc và chọn khoa trên biểu đồ, đối chiếu thiết bị, duyệt đề xuất và kiểm tra danh sách chờ. [Nhật ký kiểm thử dự án](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/docs/testing/nghiep-vu-0.2.md) |
| CI ứng dụng trên Linux | 04/12/2026, commit `2bdc213` | Workflow `Verify application` thành công | [Kết quả GitHub Actions](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/actions/runs/47277755745). Workflow chạy test/build frontend và `verify` cho backend/Gateway. |

Kết quả CI trong bảng thuộc commit `2bdc213`. Bản sửa điều chuyển được kiểm thử trên máy Windows. Các kết quả E2E thuộc những đợt ghi trong bảng.

## 3. Kết quả theo nghiệp vụ

Mã TC dưới đây liên kết tới yêu cầu và ca dự kiến trong ma trận truy vết. Cột kết quả mô tả các nhánh đã được xác nhận bằng kiểm thử tự động.

| Nghiệp vụ | Mã truy vết | Kiểm tra | Kết quả thực tế |
|---|---|---|---|
| Tra cứu và giới hạn dữ liệu theo khoa | `FR-06`, `US-07`, `TC-13`, `TC-14` | Tìm thiết bị, mở danh sách, hồ sơ và lịch sử bằng tài khoản chỉ thuộc một khoa | Danh sách ngoài khoa rỗng. Hồ sơ và lịch sử ngoài khoa trả `404`. Tài khoản nhân viên bị chặn khi tạo hồ sơ thiết bị. |
| Biểu đồ thiết bị theo khoa | `FR-06`, `US-07`, `TC-13`, `TC-14` | Chuẩn bị thiết bị ở các trạng thái khác nhau rồi truy vấn biểu đồ theo quyền | Bốn trạng thái được đếm đúng, máy đã thanh lý bị loại, khoa chỉ có máy đã thanh lý vẫn hiện số 0. Nhân viên chỉ nhận dữ liệu của khoa mình. |
| Sửa chữa, nghiệm thu và nhận lại máy | `FR-10`, `FR-11`, `US-11`, `US-12`, `TC-21`, `TC-22` | Ghi kết quả, kiểm tra người nghiệm thu, bàn giao và thử nhánh nghiệm thu không đạt | Người ghi kết quả bị chặn khi tự nghiệm thu. Phiếu không đạt quay lại hàng chờ sửa, vẫn giữ lịch sử. Nhận lại hợp lệ đưa thiết bị về trạng thái đang sử dụng. |
| Điều chuyển | `FR-16`, `US-17`, `TC-33`, `TC-34` | Kiểm tra mốc đầu ngày Việt Nam. Duyệt phiếu ngày hiện tại rồi thử từ chối nhận, nhận sai quyền, gửi phiên bản cũ và nhận hợp lệ. | Kiểm thử đơn vị xác nhận quy tắc chờ đến 00:00 giờ Việt Nam. Kiểm thử API qua PostgreSQL duyệt phiếu ngày hiện tại thành công và xác nhận giữ khoa cũ đến khi nhận hợp lệ. |
| Đề xuất và duyệt mua sắm | `FR-18`, `US-19`, `TC-37`, `TC-38` | Tạo đề xuất, đối chiếu số máy cùng loại trong khoa, kiểm tra quyền và duyệt phiếu | Phiếu thiếu số lượng bị từ chối. Danh sách chờ hiển thị đúng 2 máy đề nghị và 1 máy cùng loại đang hoạt động trong dữ liệu kiểm thử. Sau duyệt, phiếu rời danh sách chờ. |
| Cấp vật tư theo lô | `FR-23`, `US-24`, `TC-47`, `TC-48` | Cấp 5 đơn vị từ ba lô, gửi lại cùng yêu cầu rồi thử cấp thêm khi tồn đủ điều kiện chỉ còn 1 | Phiếu lấy 3 đơn vị từ lô hết hạn trong ngày và 2 từ lô còn hạn tiếp theo. Lô quá hạn không bị trừ. Gửi lại cùng yêu cầu không ghi trùng. Phiếu vượt tồn trả `409`. |
| Nâng cấp và nạp dữ liệu mẫu | Kiểm tra hồi quy khi triển khai | Nạp bộ dữ liệu mẫu hai lần trên DB có hồ sơ sẵn, đối chiếu số lượng và hồ sơ cũ | Chỉ bổ sung một lần 6 khoa và 69 thiết bị giả lập, giữ số tài khoản cũ. Phiếu sửa chữa mẫu không được gắn vào hồ sơ cũ. |

Kiểm thử tích hợp cũng kiểm tra dấu vết nghiệp vụ cho đặt lại mật khẩu, sửa chữa, điều chuyển và nhập/cấp vật tư. Bộ kiểm thử đối chiếu người thao tác, trạng thái hoặc sổ giao dịch theo từng luồng.

## 4. Kết quả sửa lỗi duyệt điều chuyển

Trên mã trước khi sửa, lần chạy mặc định đạt 41/42. Ca duyệt phiếu cho ngày hiện tại trả `409` thay vì `200` lúc 00:53 giờ Việt Nam. Lần chạy đối chứng với JVM đặt UTC đạt 42/42. Nguyên nhân là backend so sánh giờ thực với mốc 00:00 UTC dùng để lưu ngày của phiếu, tương ứng 07:00 tại Việt Nam.

Backend đã chuyển sang so sánh ngày ghi trên phiếu với ngày hiện tại tại Việt Nam (`Asia/Ho_Chi_Minh`). Phiếu đủ điều kiện về ngày từ 00:00 giờ Việt Nam. Kiểm thử đơn vị xác nhận còn một giây trước mốc thì bị chặn và đến đúng mốc thì được phép. Lần chạy lại lúc 01:02 với múi giờ mặc định đạt 43/43, gồm ca tích hợp duyệt phiếu thành công trong khoảng giờ từng phát sinh lỗi. Cách lưu ngày hiện có và dữ liệu lịch sử được giữ nguyên.

## 5. Tái lập và đối chiếu

Chạy từ thư mục chứa mã nguồn trên Windows sau khi chuẩn bị công cụ theo hướng dẫn của dự án. Có thể dùng một lệnh để build giao diện, kiểm thử/đóng gói backend và xác minh Gateway:

```powershell
.\scripts\build-deployment.ps1
```

Để chạy lại ba bộ tự động theo bảng kết quả:

```powershell
.\scripts\test-backend.ps1 -BundleWeb
.\scripts\build-gateway.ps1
.\scripts\test-frontend.ps1
```

Ba lệnh trên dùng các bộ kiểm thử đã có trong repo. Lần chạy backend/Gateway ngày 09/12 dùng Maven offline với thư viện đã tải. Đọc kết quả chi tiết trong `backend/target/surefire-reports/` và `gateway/target/surefire-reports/`. E2E chạy riêng sau khi khởi động ứng dụng demo local. Các lần chạy ngày 09/12 dùng PostgreSQL tạm hoặc dịch vụ mô phỏng, tách khỏi cơ sở dữ liệu triển khai. [Hướng dẫn kiểm thử frontend](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/frontend/README.md)

## 6. Kết luận và giới hạn

Lần chạy sau sửa đạt 43/43 ca backend, 8/8 ca Gateway và 5/5 ca client. Chưa có số đo bao phủ module cốt lõi để xác nhận mục tiêu 60% của môn học. Chưa xác minh cài từ đầu chỉ bằng README trên một máy sạch hoặc chạy lại toàn bộ E2E với bản sửa.

[Quy định nộp bài](https://fossbk-spec.github.io/ktpmud-book/nop_bai) · [Ma trận truy vết](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/docs/RTM.md) · [Kiểm thử Gateway](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/docs/testing/gateway.md)
