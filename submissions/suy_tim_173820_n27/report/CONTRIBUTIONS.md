# Đóng góp của thành viên HFCARE

**Nhóm 27 · CS-2** · [Bài nộp #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) · [Phân công theo vai trò](../README.md#6-nhóm--tuân-thủ)

Bảng ghi nhận phân công và đóng góp theo thông tin PO/BA tổng hợp. Các liên kết dẫn tới kết quả bàn giao, không mặc nhiên chứng minh quyền tác giả. Thành viên Backend và Frontend/QA đối chiếu phần của mình trước khi nhóm chốt.

| Vai trò | Việc thực sự đóng góp | Kết quả bàn giao hoặc trạng thái | Link minh chứng |
| --- | --- | --- | --- |
| PO/BA · Tìm hiểu nhu cầu | Đến bệnh viện tìm hiểu quy trình và trao đổi với các đầu mối trung gian giữa bệnh viện và nhóm dự án; dùng thông tin đó để xác định nhu cầu và phạm vi HFCARE. | Bối cảnh quy trình và phạm vi MVP. Link dẫn tới tài liệu đầu ra, không phải biên bản buổi trao đổi. | [Bối cảnh và quy trình](../docs/SRS.md#21-bối-cảnh-và-quy-trình) · [Phạm vi MVP](../docs/SRS.md#12-phạm-vi-bản-hiện-tại) |
| PO/BA · Yêu cầu và điều phối | Viết SRS, xây dựng tiêu chí nghiệm thu và RTM; điều phối nhóm, chốt thay đổi và theo dõi backlog. | SRS, tiêu chí nghiệm thu, ma trận truy vết và danh sách việc còn mở. | [SRS](../docs/SRS.md) · [RTM và tiêu chí nghiệm thu](../docs/RTM.md#31-tiêu-chí-nghiệm-thu-của-từng-fr) · [Backlog](https://github.com/tnhh175/ktpmud-project/commit/cf9163e663ed833b81de00362371ef0561283363) |
| Frontend/QA · User Story | Soạn User Story để diễn đạt các nhu cầu theo vai trò người dùng. | Danh mục User Story dùng làm đầu vào cho truy vết và nghiệm thu. | [User Story](../docs/user-stories.md#2-danh-mục-user-story) |
| PO/BA · Sơ đồ và rà thiết kế | Vẽ phần lớn sơ đồ trong báo cáo; rà bộ C1–C4 và UML để đối chiếu phạm vi và luồng làm việc. | Bộ sơ đồ báo cáo và tài liệu kiến trúc. | [Kiến trúc C1–C4](https://github.com/tnhh175/ktpmud-project/blob/3e805dc0d275bada38b2507ebc266553ced8f1c2/submissions/suy_tim_173820_n27/docs/architecture/architecture.md) · [Báo cáo, Chương 3](../docs/README.md) |
| Scrum Master/Backend · Thiết kế dữ liệu và API | Thiết kế ERD, schema PostgreSQL và hợp đồng OpenAPI. | Mô hình dữ liệu, SQL khởi tạo và đặc tả API của bản nộp. | [Thiết kế dữ liệu](../docs/thiet-ke-du-lieu.md) · [Schema SQL](../src/database/init.sql) · [OpenAPI](../src/api/openapi.yaml) |
| Scrum Master/Backend · Triển khai | Triển khai nghiệp vụ hồ sơ, lượt khám, hàng chờ, quyền theo lượt, quản lý biểu mẫu và M1–M4 theo luật mô phỏng. Chuẩn bị bản mẫu giao diện và thực hiện chỉnh sửa sau khi nhận góp ý. | Luồng tiếp nhận và khám, quản trị và hỗ trợ mô phỏng trong bản web. | [API của lượt khám](../src/src/mvp/visits.py#L102-L162) · [Quản trị](../src/src/mvp/admin.py) · [Điều phối M1–M4](../src/src/mvp/workflow.py#L821) |
| PO/BA và Frontend/QA · Rà giao diện | Cùng thử và đánh giá mockup, prototype và màn hình phát triển; đề xuất chỉnh sửa. PO/BA chốt yêu cầu, Backend thực hiện chỉnh sửa. | Góp ý chuyển thành yêu cầu giao diện; một trang đăng nhập cho ba vai trò và các trạng thái hàng chờ. | [Yêu cầu giao diện](../docs/SRS.md#31-giao-diện-người-dùng) · [Hàng chờ trên web](../src/web/app.js#L4103-L4138) |
| Cả nhóm · Kiểm thử và xử lý lỗi | Backend viết và chỉnh test. PO/BA và Backend chạy hoặc rà kết quả chạy; Codex hỗ trợ đọc tài liệu, kiểm thử và tổng hợp phần PO/BA phụ trách, PO/BA rà đầu ra. Cả ba cùng rà và chốt danh sách lỗi. | Test Report ngày 08/12 ghi kết quả trên `7581fef`; INT01 chưa đạt. Không phải một lần chạy mới trên nhánh nộp. | [Bộ test tích hợp](../src/tests/test_mvp_e2e.py) · [Kết quả và giới hạn](Test-Report-v1.md#5-lỗi-và-giới-hạn) |
| PO/BA và cả nhóm · Demo, phản hồi | PO/BA trực tiếp trình diễn HFCARE. Cả ba cùng tiếp nhận góp ý bằng lời. | Phản hồi sau khi xem demo, chưa gọi là khảo sát có phiếu hay dùng thử trực tiếp. PO/BA phụ trách quay video nộp bài; video chưa được xác nhận hoàn tất. | [Kịch bản demo và hướng dẫn chạy](../README.md#4-cài-đặt--cách-sử-dụng) |
| Cả nhóm · Báo cáo và slide | Cả ba cùng đóng góp báo cáo và slide. PO/BA biên soạn phần lớn báo cáo, rà toàn bộ báo cáo và slide, và chốt bảng tổng hợp cuối báo cáo. | Báo cáo và slide của nhóm. Không tự gán chương hoặc slide riêng khi chưa xác nhận. | [Tài liệu bàn giao](../docs/README.md#3-kiểm-thử-và-tài-liệu-bàn-giao) |

## Phạm vi hỗ trợ của AI trong đợt kiểm thử

Codex hỗ trợ [mã kiểm tra bổ sung](evidence/verify_reports.py), chạy thử trong môi trường riêng và soạn [báo cáo kiểm thử](Test-Report-v1.md), [báo cáo bảo mật](Bao-cao-bao-mat.md) và [đánh giá M1–M4](Danh-gia-AI.md#3-kết-quả-theo-module). PO/BA rà nội dung bàn giao do Codex hỗ trợ.

[Kết quả ngày 08/12/2026](evidence/ket-qua-kiem-thu-2026-12-08.json) trên `7581fef` ghi nhận **66/67 ca đạt**; INT01 chưa đạt. Tổng số có 34 ca luật mô phỏng M1–M4 và không chứng minh độ chính xác lâm sàng.
