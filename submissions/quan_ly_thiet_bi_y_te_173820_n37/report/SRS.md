# Đặc tả yêu cầu MedEquip V12

## Mục đích và phạm vi

Mỗi máy có một hồ sơ theo mã riêng. Khoa đang sử dụng cần biết ai giữ máy và khi nào có thể nhận lại. Phòng vật tư cần đối chiếu hồ sơ máy và số dư theo từng lô. Ban giám đốc xem tình trạng và chi phí trong phạm vi toàn viện. Hệ thống không lưu bệnh án hay ra quyết định lâm sàng.

## Vai trò mặc định

| Vai trò | Phạm vi |
|---|---|
| Quản trị hệ thống | Cấp và khóa tài khoản, gán vai trò, quản lý quyền, xem nhật ký hoạt động. |
| Ban giám đốc | Xem tình trạng máy và chi phí sửa chữa toàn viện, đối chiếu theo khoa và chủng loại. |
| Quản lý phòng vật tư | Quản lý khoa, nhân sự, danh mục, hồ sơ máy và kho. Nghiệm thu độc lập, nhập dữ liệu Excel và khôi phục hồ sơ đã xóa. |
| Kỹ thuật viên | Tiếp nhận sửa chữa, ghi kết quả, theo dõi lịch hẹn, bảo trì, kiểm định và khắc phục. Tra cứu kho. |
| Nhân viên khoa | Tra cứu máy trong khoa, báo hỏng, ghi giờ sử dụng và xác nhận bàn giao. |

Quản lý phòng vật tư là tên dùng trong tài liệu cho EQUIPMENT_MANAGER. Tài khoản technician có quyền tra cứu kho nhưng không ghi giao dịch. Phạm vi truy cập do máy chủ quyết định theo quyền và thời hạn công tác. Quyền tùy chỉnh phải được cơ sở sử dụng xác nhận.

## Điều kiện chấp nhận theo chức năng

Mỗi dòng ghi điều kiện ban đầu, thao tác, kết quả có thể kiểm tra và trường hợp cần từ chối hoặc xử lý khác. Các mã FR-16, FR-18, FR-19, FR-20 đã ngừng sử dụng. Không tái đánh số.

| FR / US | Vai trò và mục tiêu | Khi | Kết quả cần đạt | Ngoại lệ cần kiểm tra |
|---|---|---|---|---|
| FR-01 / US-01 | Người dùng · Mở đúng màn hình theo vai trò | thông tin đăng nhập hợp lệ | hiện tổng quan theo vai trò | thông tin sai hoặc tài khoản bị khóa |
| FR-01 / US-02 | Người dùng · Kết thúc phiên khi rời máy | đăng xuất từ phiên đang dùng | phiên hiện tại hết hiệu lực | tiếp tục dùng phiên đã thu hồi |
| FR-02 / US-03 | Quản trị · Cấp quyền sử dụng cho nhân viên | tạo tài khoản hợp lệ rồi khóa | trạng thái và quyền đăng nhập thay đổi | người không có quyền quản trị |
| FR-03 / US-04 | Phòng vật tư · Xác định người đang công tác tại khoa | phân công nhân viên còn hiệu lực | phạm vi tra cứu gắn với khoa | phân công đã hết hiệu lực |
| FR-04 / US-05 | Phòng vật tư · Gắn hồ sơ đúng danh mục | chọn chủng loại hợp lệ | lưu và đọc lại đúng tham chiếu | mã tham chiếu không hợp lệ |
| FR-05 / US-06 | Phòng vật tư · Lập hồ sơ và bàn giao độc lập | người thứ hai nghiệm thu đạt và khoa xác nhận | lưu người nhận và kích hoạt máy | người lập tự nghiệm thu hoặc người nhận sai khoa |
| FR-06 / US-07 | Người tra cứu · Đối chiếu thiết bị theo khoa và loại | chọn khoa được phép, lọc mã hoặc loại máy | danh sách và biểu đồ đúng phạm vi | xem khoa ngoài phân công |
| FR-07 / US-08 | Phòng vật tư · Theo dõi người vận hành | gán người phụ trách đủ điều kiện | hồ sơ lưu phân công | người không có quyền ghi |
| FR-08 / US-09 | Nhân viên khoa · Báo hỏng đúng máy | báo sự cố cho máy hợp lệ tại khoa | phiếu lưu người báo và máy báo hỏng | thiết bị ngoài khoa |
| FR-09 / US-10 | Kỹ thuật viên · Nhận phiếu để xử lý | hai thao tác nhận cùng một phiếu chờ | chỉ một lần nhận thành công | phiếu đã được nhận |
| FR-10 / US-11 | Kỹ thuật viên · Ghi kết quả và chi phí từng lần sửa | máy phục hồi và được nghiệm thu độc lập | khoa xác nhận trước khi sử dụng lại, chi phí được tổng hợp theo máy | nghiệm thu không đạt phải quay lại sửa |
| FR-11 / US-12 | Người tra cứu · Xem lại các lần xử lý | mở hồ sơ được phép | truy xuất được các lần ghi nhận trên cùng phiếu | người ngoài phạm vi khoa |
| FR-12 / US-13 | Bộ phận kỹ thuật · Theo dõi hạn bảo hành | ghi thời hạn hợp lệ | xem được hồ sơ và thời hạn | thiếu quyền hoặc dữ liệu thời hạn sai |
| FR-13 / US-14 | Bộ phận kỹ thuật · Lập lịch bảo trì | tạo kế hoạch một lần hoặc định kỳ | có thể ghi thực hiện theo kế hoạch | chu kỳ ngoài phạm vi cho phép |
| FR-14 / US-15 | Bộ phận kỹ thuật · Ghi nhận kết quả bảo trì | lần bảo trì không đạt | mở việc khắc phục cùng giao dịch | đóng việc khi thiếu kết quả đạt mới |
| FR-15 / US-16 | Bộ phận kỹ thuật · Chỉ bàn giao khi đủ điều kiện kiểm định | kiểm định không đạt | tạm dừng máy và chờ xác minh lại | dùng kết quả cũ hoặc của máy khác để đóng việc |
| FR-17 / US-18 | Phòng vật tư · Tra cứu nguồn hồ sơ | gắn dự án đã có | đọc lại được liên kết | mã không tồn tại |
| FR-21 / US-22 | Phòng vật tư · Dùng đúng đơn vị cấp phát | chọn vật tư và đơn vị hợp lệ | vật tư dùng được trên phiếu | thiếu trường bắt buộc |
| FR-22 / US-23 | Phòng vật tư · Theo dõi tồn khả dụng và khóa lô thu hồi | nhập hàng kèm số lô và hạn dùng | tồn và chứng từ khớp nhau | thử cấp từ lô đã khóa |
| FR-23 / US-24 | Phòng vật tư · Cấp theo khoa và truy xuất lô | yêu cầu trong số khả dụng | ưu tiên lô đủ điều kiện hết hạn trước và lưu các lô đã cấp cho khoa | cấp vượt tồn hoặc thiếu khoa nhận |
| FR-24 / US-25 | Phòng vật tư · Đối chiếu đơn vị cung cấp | lưu nhà cung cấp theo nhóm thiết bị | tham chiếu được giữ khi đọc hồ sơ | tham chiếu lỗi |
| FR-25 / US-26 | Phòng vật tư · Chuẩn hóa tên thiết bị | sửa danh mục ở phiên bản hiện tại | thay đổi được lưu | ghi đè từ phiên bản cũ |
| FR-26 / US-27 | Người dùng · Quản lý các phiên của mình | thu hồi một phiên | phiên được chọn mất hiệu lực | thao tác trên phiên người khác |
| FR-27 / US-28 | Quản trị · Kiểm soát quyền truy cập | thay đổi quyền hợp lệ | quyền mới được áp dụng | loại bỏ quản trị viên cuối cùng |
| FR-28 / US-29 | Phòng vật tư · Giữ lịch sử nhân sự | kết thúc phân công | hết quyền tại khoa sau ngày cuối | tạo vòng lặp trong cây khoa |
| FR-29 / US-30 | Phòng vật tư · Xem lại máy đã ngừng sử dụng | xóa mềm có lý do rồi khôi phục đúng phiên bản | giữ mã và lịch sử kỹ thuật | máy còn phiếu mở hoặc phiên bản cũ |
| FR-30 / US-31 | Phòng vật tư · Thêm nhiều máy từ Excel | xác nhận một lô hợp lệ | tạo máy chờ nghiệm thu | một dòng trùng mã làm cả lô chưa được ghi |
| FR-31 / US-32 | Người tra cứu · Xuất danh sách theo phạm vi | xuất sau khi lọc | tệp giữ số 0 đầu và đúng phạm vi xem | xuất máy đã xóa khi thiếu quyền |
| FR-32 / US-33 | Người dùng · Chọn đúng hồ sơ trong một ô | tìm và chọn rồi bỏ chọn | lựa chọn cũ được xóa | gửi mã cũ sau khi đổi từ khóa |
| FR-33 / US-34 | Nhân viên khoa · Ghi giờ sử dụng theo máy và ngày | máy đang sử dụng tại khoa, ngày ghi từ lúc nhận đến hôm nay | mỗi máy có tối đa một bản ghi mỗi ngày, giờ dự kiến lớn hơn 0 và tối đa 24, giờ thực tế từ 0 đến 24 | trùng ngày, sai phạm vi, ngày trong tương lai hoặc số giờ ngoài giới hạn |

## Yêu cầu phi chức năng

| Mã | Điều kiện | Bằng chứng và giới hạn |
|---|---|---|
| NFR-01 | Kiểm tra quyền và phạm vi tại API | [BE-49](evidence/backend.md#be-49) và [BE-21](evidence/backend.md#be-21) |
| NFR-02 | Không trả mật khẩu, có thể thu hồi phiên | [BE-13](evidence/backend.md#be-13) và [BE-17](evidence/backend.md#be-17) |
| NFR-03 | Ghi dữ liệu nguyên tử, xử lý cạnh tranh | [BE-22](evidence/backend.md#be-22) và [BE-40](evidence/backend.md#be-40) |
| NFR-04 | Đánh giá thời gian phản hồi dưới tải | [Khảo sát](Khao-sat.md) ghi nhận 5/6 phiếu đánh giá thao tác mượt và 1/6 thấy lần tải đầu hơi chậm. Chưa chốt ngưỡng p95 và chưa đo thời gian phản hồi dưới tải. |
| NFR-05 | Thao tác đúng vai trò và hiển thị lỗi | [Kiểm thử Edge](evidence/edge.md) kiểm tra giao diện theo vai trò và xử lý lỗi. Trong [6 phiếu khảo sát](Khao-sat.md), thông báo khi tải dữ liệu, tìm kiếm hoặc nhập liệu được đánh giá trung bình 4,33/5. Một ý kiến phản ánh thông báo bị che khuất, cần xác minh lại. |
| NFR-06 | Có thể dựng lại phần mềm từ tài liệu | [Quy trình chạy](../README.md). Đã dựng tại máy có công cụ, chưa thử máy sạch. |

## Phản hồi của người dùng thử

Ngày 20/12/2026, nhóm tổng hợp [6 phiếu trải nghiệm trên máy tính](Khao-sat.md). Cả 6 phiếu đều chấm mức 5/5 cho tìm kiếm, lọc và phân trang thiết bị (FR-06). Luồng báo hỏng đến tra cứu lịch sử sửa chữa (FR-08 đến FR-11) được đánh giá trung bình 4,50/5 trên 6 lượt trả lời. Kho vật tư (FR-22, FR-23) và lập kế hoạch bảo trì (FR-13) cùng nhận điểm trung bình 4,50/5, mỗi nội dung có 4 lượt trả lời.

Về phạm vi dữ liệu theo khoa, 4/6 phiếu đánh giá cách giới hạn là hợp lý, 1 phiếu ghi nhận bối rối lúc đầu và 1 phiếu đề nghị giải thích ngay trên màn hình. Chỉ 4 phiếu chọn vai trò nhân viên khoa, nên không thể quy cả 6 câu trả lời cho vai trò này.

Nhóm đề xuất kiểm tra tình huống thông báo bị che, hiển thị rõ khoa đang xem và thử nhắc sự kiện theo vai trò. Các đề xuất này chưa được nghiệm thu. [Ma trận truy vết](RTM.md) liên kết từng tiêu chí với yêu cầu liên quan. Khảo sát chưa có lượt thử trên thiết bị di động hoặc đánh giá riêng của giám đốc và chưa đủ để suy rộng cho nhân viên bệnh viện.

## Giới hạn thiết kế

Mã máy không tái sử dụng sau xóa mềm. Khoa nhận là bắt buộc khi cấp phát. Mỗi tệp nhập chỉ thêm mới, tối đa 500 máy và 5 MB. Chứng từ cũ được giữ để bảo toàn lịch sử. Quy trình thu hồi ghi số đối chiếu theo lượt cấp và không tự cộng hàng cách ly vào số khả dụng.
