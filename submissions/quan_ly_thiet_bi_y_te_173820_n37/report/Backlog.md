# Nhu cầu người dùng và ca kiểm thử V12

Quyền truy cập trong từng dòng được hiểu theo cấu hình năm vai trò của bản trình diễn. Với yêu cầu ghi dữ liệu, tài khoản thiếu quyền phải bị từ chối và dữ liệu hiện tại phải được giữ nguyên.

| Mã | Người dùng và giá trị | Ca chính | Tình huống bổ sung |
|---|---|---|---|
| US-01 | Người dùng · Mở đúng màn hình theo vai trò | TC-01 · thông tin đăng nhập hợp lệ → hiện tổng quan theo vai trò | TC-02 · thông tin sai hoặc tài khoản bị khóa |
| US-02 | Người dùng · Kết thúc phiên khi rời máy | TC-03 · đăng xuất từ phiên đang dùng → phiên hiện tại hết hiệu lực | TC-04 · tiếp tục dùng phiên đã thu hồi |
| US-03 | Quản trị · Cấp quyền sử dụng cho nhân viên | TC-05 · tạo tài khoản hợp lệ rồi khóa → trạng thái và quyền đăng nhập thay đổi | TC-06 · người không có quyền quản trị |
| US-04 | Phòng vật tư · Xác định người đang công tác tại khoa | TC-07 · phân công nhân viên còn hiệu lực → phạm vi tra cứu gắn với khoa | TC-08 · phân công đã hết hiệu lực |
| US-05 | Phòng vật tư · Gắn hồ sơ đúng danh mục | TC-09 · chọn chủng loại hợp lệ → lưu và đọc lại đúng tham chiếu | TC-10 · mã tham chiếu không hợp lệ |
| US-06 | Phòng vật tư · Lập hồ sơ và bàn giao độc lập | TC-11 · người thứ hai nghiệm thu đạt và khoa xác nhận → lưu người nhận và kích hoạt máy | TC-12 · người lập tự nghiệm thu hoặc người nhận sai khoa |
| US-07 | Người tra cứu · Đối chiếu thiết bị theo khoa và loại | TC-13 · chọn khoa được phép, lọc mã hoặc loại máy → danh sách và biểu đồ đúng phạm vi | TC-14 · xem khoa ngoài phân công |
| US-08 | Phòng vật tư · Theo dõi người vận hành | TC-15 · gán người phụ trách đủ điều kiện → hồ sơ lưu phân công | TC-16 · người không có quyền ghi |
| US-09 | Nhân viên khoa · Báo hỏng đúng máy | TC-17 · báo sự cố cho máy hợp lệ tại khoa → phiếu lưu người báo và máy báo hỏng | TC-18 · thiết bị ngoài khoa |
| US-10 | Kỹ thuật viên · Nhận phiếu để xử lý | TC-19 · hai thao tác nhận cùng một phiếu chờ → chỉ một lần nhận thành công | TC-20 · phiếu đã được nhận |
| US-11 | Kỹ thuật viên · Ghi kết quả và chi phí từng lần sửa | TC-21 · máy phục hồi và được nghiệm thu độc lập → khoa xác nhận trước khi sử dụng lại, chi phí được tổng hợp theo máy | TC-22 · chi phí âm, ngày hẹn đã qua hoặc tự nghiệm thu |
| US-12 | Người tra cứu · Xem lại các lần xử lý | TC-23 · mở hồ sơ được phép → truy xuất được các lần ghi nhận trên cùng phiếu | TC-24 · người ngoài phạm vi khoa |
| US-13 | Bộ phận kỹ thuật · Theo dõi hạn bảo hành | TC-25 · ghi thời hạn hợp lệ → xem được hồ sơ và thời hạn | TC-26 · thiếu quyền hoặc dữ liệu thời hạn sai |
| US-14 | Bộ phận kỹ thuật · Lập lịch bảo trì | TC-27 · tạo kế hoạch một lần hoặc định kỳ → có thể ghi thực hiện theo kế hoạch | TC-28 · chu kỳ ngoài phạm vi cho phép |
| US-15 | Bộ phận kỹ thuật · Ghi nhận kết quả bảo trì | TC-29 · lần bảo trì không đạt → mở việc khắc phục cùng giao dịch | TC-30 · đóng việc khi thiếu kết quả đạt mới |
| US-16 | Bộ phận kỹ thuật · Chỉ bàn giao khi đủ điều kiện kiểm định | TC-31 · kiểm định không đạt → tạm dừng máy và chờ xác minh lại | TC-32 · dùng kết quả cũ hoặc của máy khác để đóng việc |
| US-18 | Phòng vật tư · Tra cứu nguồn hồ sơ | TC-35 · gắn dự án đã có → đọc lại được liên kết | TC-36 · mã không tồn tại |
| US-22 | Phòng vật tư · Dùng đúng đơn vị cấp phát | TC-43 · chọn vật tư và đơn vị hợp lệ → vật tư dùng được trên phiếu | TC-44 · thiếu trường bắt buộc |
| US-23 | Phòng vật tư · Theo dõi tồn khả dụng và khóa lô thu hồi | TC-45 · nhập hàng kèm số lô và hạn dùng → tồn và chứng từ khớp nhau | TC-46 · thử cấp từ lô đã khóa |
| US-24 | Phòng vật tư · Cấp theo khoa và truy xuất lô | TC-47 · yêu cầu trong số khả dụng → ưu tiên lô đủ điều kiện hết hạn trước và lưu các lô đã cấp cho khoa | TC-48 · cấp vượt tồn hoặc thiếu khoa nhận |
| US-25 | Phòng vật tư · Đối chiếu đơn vị cung cấp | TC-49 · lưu nhà cung cấp theo nhóm thiết bị → tham chiếu được giữ khi đọc hồ sơ | TC-50 · tham chiếu lỗi |
| US-26 | Phòng vật tư · Chuẩn hóa tên thiết bị | TC-51 · sửa danh mục ở phiên bản hiện tại → thay đổi được lưu | TC-52 · ghi đè từ phiên bản cũ |
| US-27 | Người dùng · Quản lý các phiên của mình | TC-53 · thu hồi một phiên → phiên được chọn mất hiệu lực | TC-54 · thao tác trên phiên người khác |
| US-28 | Quản trị · Kiểm soát quyền truy cập | TC-55 · thay đổi quyền hợp lệ → quyền mới được áp dụng | TC-56 · loại bỏ quản trị viên cuối cùng |
| US-29 | Phòng vật tư · Giữ lịch sử nhân sự | TC-57 · kết thúc phân công → hết quyền tại khoa sau ngày cuối | TC-58 · tạo vòng lặp trong cây khoa |
| US-30 | Phòng vật tư · Xem lại máy đã ngừng sử dụng | TC-59 · xóa mềm có lý do rồi khôi phục đúng phiên bản → giữ mã và lịch sử kỹ thuật | TC-60 · máy còn phiếu mở hoặc phiên bản cũ |
| US-31 | Phòng vật tư · Thêm nhiều máy từ Excel | TC-61 · xác nhận một lô hợp lệ → tạo máy chờ nghiệm thu | TC-62 · một dòng trùng mã làm cả lô chưa được ghi |
| US-32 | Người tra cứu · Xuất danh sách theo phạm vi | TC-63 · xuất sau khi lọc → tệp giữ số 0 đầu và đúng phạm vi xem | TC-64 · xuất máy đã xóa khi thiếu quyền |
| US-33 | Người dùng · Chọn đúng hồ sơ trong một ô | TC-65 · tìm và chọn rồi bỏ chọn → lựa chọn cũ được xóa | TC-66 · gửi mã cũ sau khi đổi từ khóa |
| US-34 | Nhân viên khoa · Ghi giờ sử dụng theo ngày | TC-67 · lưu 24 giờ dự kiến và 24 giờ thực tế, hoặc 8 giờ dự kiến và 0 giờ thực tế ở ngày khác | TC-68 · trùng ngày, giờ dự kiến bằng 0 hoặc vượt 24, giờ thực tế vượt 24 |

## Nội dung TC sử dụng trong báo cáo

TC-11. Tạo và bàn giao hồ sơ hợp lệ. Nhập mã mới, chọn khoa, hoàn thành nghiệm thu và để khoa nhận. Hồ sơ được lưu, máy chuyển sang đang sử dụng.

TC-12. Kiểm tra dữ liệu và trách nhiệm. Thử nhập mã trùng, tự nghiệm thu hoặc nhận lại lần hai. Hệ thống chặn thao tác không hợp lệ.

TC-13. Tìm kiếm và tổng hợp. Lọc theo khoa và loại máy, sau đó chuyển trang. Kết quả phải đúng phạm vi và có thứ tự ổn định. Trên biểu đồ, máy đã xóa mềm không được tính, máy tạm ngừng được tách riêng.

TC-14. Tra cứu ngoài phạm vi. Nhân viên chỉ thuộc khoa A thử lọc hoặc mở hồ sơ khoa B. Hệ thống không trả dữ liệu của khoa B.

TC-17. Báo hỏng hợp lệ. Nhân viên chọn máy thuộc khoa đã bàn giao, nhập mô tả sự cố và mức ưu tiên. Hệ thống tạo phiếu chờ tiếp nhận và chuyển trạng thái thiết bị sang báo hỏng.

TC-18. Chặn báo hỏng trùng hoặc ngoài khoa. Thử gửi yêu cầu khi thiết bị đang có phiếu sửa chưa đóng hoặc chọn thiết bị ngoài phạm vi khoa. Hệ thống từ chối và giữ nguyên trạng thái cũ.

TC-21. Hoàn tất sửa chữa. Ghi kết quả và chi phí, nghiệm thu độc lập rồi bàn giao đúng khoa. Kiểm tra chi phí từng lần sửa và tổng chi phí của máy trong kỳ.

TC-22. Kết quả không hợp lệ. Thử ghi chi phí âm, hẹn ngày đã qua hoặc tự nghiệm thu. Hệ thống từ chối và giữ trạng thái trước thao tác.

TC-23. Tra cứu nhiều lần sửa. Mở lịch sử sau một lần chờ linh kiện và một lần phục hồi. Cả hai lần xử lý phải cùng thuộc một phiếu.

TC-24. Giới hạn lịch sử. Người ngoài phạm vi khoa thử mở lịch sử. Hệ thống không trả nội dung các lần sửa.

TC-31. Xác minh khắc phục. Ghi kết quả đạt mới cho đúng máy và đóng việc bằng tài khoản phụ trách. Hệ thống lưu lần kiểm định dùng để xác minh.

TC-32. Không đủ căn cứ đóng việc. Dùng kết quả đạt cũ hoặc của thiết bị khác. Việc khắc phục phải còn mở.

TC-45. Nhập và truy xuất lô. Nhập phiếu đủ số lô và hạn dùng. Lô, số dư và chứng từ phải khớp. Gửi lại cùng giao dịch không làm tăng tồn lần hai.

TC-46. Khóa lô thu hồi. Thử cấp từ lô bị khóa. Lô này phải bị loại khỏi tồn khả dụng. Hệ thống giữ lịch sử cấp và chặn đối chiếu vượt lượng đã cấp.

TC-47. Cấp phát hợp lệ. Chọn khoa và cấp trong giới hạn tồn. Hệ thống lấy lô hợp lệ gần hết hạn trước, lưu số lượng từng lô và cho phép truy lại khoa nhận.

TC-48. Phiếu cấp không hợp lệ. Thử cấp vượt tồn, bỏ trống khoa hoặc chọn máy làm nơi nhận. Hệ thống từ chối phiếu, giữ nguyên số dư và lịch sử kho.

TC-55. Gán quyền hợp lệ. Quản trị viên gán vai trò phù hợp. Tài khoản đích được phép truy cập các chức năng tương ứng.

TC-56. Thao tác trái quyền. Thử mở chức năng quản trị bằng tài khoản giám đốc hoặc xóa hồ sơ bằng tài khoản nhân viên khoa. Hệ thống từ chối yêu cầu.

TC-59. Xóa và khôi phục máy. Người có quyền nhập lý do, xóa máy đủ điều kiện rồi khôi phục. Mã máy và lịch sử phải được giữ nguyên.

TC-60. Chặn xóa sai điều kiện. Hệ thống từ chối khi tài khoản thiếu quyền, phiên bản đã cũ hoặc máy còn phiếu sửa chưa kết thúc.

TC-61. Nhập hợp lệ. Tệp đúng mẫu tạo đủ hồ sơ. Mỗi máy mới đều chờ nghiệm thu.

TC-62. Nhập sai dữ liệu. Nếu có mã trùng hoặc sai danh mục, cả lô chưa được ghi. Người dùng có thể sửa tệp và nhập lại.

TC-63. Xuất theo bộ lọc. Tệp phải chứa đầy đủ các trang kết quả và giữ nguyên số 0 đầu của số sê-ri.

TC-64. Giới hạn dữ liệu xuất. Nhân viên khoa không được xuất hồ sơ ngoài phạm vi công tác hoặc danh sách máy đã xóa.

TC-65. Tìm và chọn. Gõ tên hoặc mã, chọn bằng chuột hoặc bàn phím. Hệ thống dùng đúng định danh của đối tượng được chọn.

TC-66. Bỏ lựa chọn. Xóa giá trị hoặc nhập từ khóa không khớp. Mã cũ không còn được sử dụng và biểu mẫu thiếu trường bắt buộc chưa thể gửi.

TC-67. Giá trị hợp lệ. Nhân viên đúng khoa ghi 24 giờ dự kiến và 24 giờ thực tế. Ngày khác, ghi 8 giờ dự kiến và 0 giờ thực tế. Cả hai lần trả HTTP 204.

TC-68. Giá trị không hợp lệ. Ghi trùng ngày trả HTTP 409. Hệ thống trả HTTP 400 khi ghi 0 hoặc 24,01 giờ dự kiến, cũng như khi ghi 24,01 giờ thực tế. Chỉ hai bản ghi hợp lệ được lưu.
