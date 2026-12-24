# Phản biện Bài kiểm tra 3 · HaHa Farm

Nhóm N29, lớp 173820 · [PR #59](https://github.com/fossbk-spec/ktpmud-project/pull/59) · [Thông tin bài nộp](submission.json) ghi `quan_ly_trang_trai` và `CS-24`.

## Câu 1. Quyết định kỹ thuật nào quan trọng nhất và nhóm đã cân nhắc phương án nào khác?

Quyết định quan trọng nhất là **lưu trạng thái nghiệp vụ của mỗi trang trại trong một tài liệu JSON trên Cloudflare D1 và dùng số phiên bản để ngăn ghi đè**. Bảng `farm_documents` có cột `payload` chứa trạng thái và cột `revision` theo dõi phiên bản. Cách tổ chức này áp dụng cho dữ liệu nghiệp vụ của trại, không có nghĩa mọi dữ liệu của hệ thống đều nằm trong một bảng. Xem [lược đồ, dòng 2–5](src/db/schema.ts#L2-L5) và [ADR-01](report/DECISIONS.md).

**Vì sao chọn cách này?** Khi chủ trại duyệt một lần cho ăn, nhật ký, lượng tồn và chi phí phải nhất quán. Nếu nhật ký đã duyệt mà tồn kho chưa đổi, báo cáo sẽ sai. Với cách lưu hiện tại, ứng dụng tính trạng thái mới rồi ghi lại trong một lần cập nhật tài liệu. [Kiểm thử duyệt thức ăn](src/farm/workflows.test.mjs#L85-L96) minh họa quy tắc nghiệp vụ. [Hàm cập nhật](src/farm/service.mjs#L17-L28) cho thấy cách lưu trạng thái.

**Nếu hai người cùng sửa thì sao?** Máy chủ kiểm tra phiên bản khi nhận yêu cầu và kiểm tra lại ngay trong lệnh UPDATE bằng điều kiện `farm_id = ? AND revision = ?`. Bước thứ hai xử lý trường hợp có người vừa ghi thành công sau lần kiểm tra đầu. Nếu số dòng thay đổi khác 1, dịch vụ báo lỗi 409 và yêu cầu tải lại. Trong [I04](report/integration-v1.test.mjs#L50-L55), lần ghi đầu tăng phiên bản từ 1 lên 2. Lần ghi tiếp theo vẫn gửi phiên bản 1 nên bị từ chối và phiên bản lưu vẫn là 2.

**Phương án chưa chọn cho bản đầu** là tách đàn, chuồng, biến động kho và phê duyệt thành các bảng quan hệ riêng. Cách đó thuận lợi cho truy vấn theo đàn và ràng buộc khóa ngoại, nhưng cần phối hợp nhiều thao tác ghi trong một giao dịch khi duyệt. Với phạm vi ban đầu, nhóm ưu tiên đơn giản hóa việc giữ nhất quán giữa các phần dữ liệu. [ADR-01](report/DECISIONS.md) ghi nhận cả chi phí của quyết định này. Hai người sửa hai đàn khác nhau vẫn có thể xung đột vì dùng chung phiên bản. Ngoài ra, [dịch vụ giới hạn tài liệu ở 1.800.000 byte](src/farm/service.mjs#L24-L27). Đây là ngưỡng do ứng dụng đặt. Khi số lần xung đột hoặc kích thước dữ liệu tăng, hướng tiếp theo là tách bảng theo trại và đối chiếu tổng tồn, thu chi trước và sau chuyển đổi.

## Câu 2. Báo cáo kiểm thử bao phủ rủi ro nào quan trọng nhất và còn giới hạn gì?

Nhóm ưu tiên **nguy cơ ghi nhận sai lượng thức ăn và chi phí khi duyệt nhật ký**. Một lần duyệt sai có thể làm lệch đồng thời lượng cám còn lại và chi phí của đàn. Các ca dưới đây kiểm tra những điểm khác nhau của cùng quy trình.

| Rủi ro | Điều kiện và kết quả kiểm tra | Minh chứng |
|---|---|---|
| Tính chi phí quá sớm hoặc duyệt lặp | Khi yêu cầu còn chờ, tồn vẫn là 2.500 và chưa có khoản chi. Sau khi cập nhật đơn giá và duyệt, tổng chi là 600.000. Duyệt lại cùng bản ghi phát sinh lỗi. | [Ca nghiệp vụ, dòng 85–96](src/farm/workflows.test.mjs#L85-L96) |
| Dùng vượt tồn | Ghi trực tiếp vượt tồn và duyệt yêu cầu vượt tồn đều bị từ chối. Ca S04 so sánh trạng thái trước và sau mỗi lỗi. | [S04](report/security-final.test.mjs#L21) |
| Tự duyệt hoặc xem dữ liệu ngoài quyền | S03 kiểm tra nhân viên không thể duyệt. I06 kiểm tra phạm vi đàn được giao và việc ẩn dữ liệu tài chính. | [S03](report/security-final.test.mjs#L17-L20), [I06](report/integration-v1.test.mjs#L61) |
| Ghi đè dữ liệu mới | Yêu cầu có phiên bản cũ bị từ chối với mã 409. | [I04](report/integration-v1.test.mjs#L50-L55) |

**Phạm vi kết quả.** [Báo cáo cuối kỳ](report/TEST_REPORT_FINAL.md) và [log lõi](report/evidence/final-core.txt) ghi 29 ca đạt, gồm 19 ca nghiệp vụ, 6 ca tích hợp và 4 ca bảo mật. Có thể chạy lại từ thư mục nhóm với Node.js v24.24.0 bằng lệnh sau.

~~~sh
node --test src/farm/workflows.test.mjs report/integration-v1.test.mjs report/security-final.test.mjs
~~~

**Giới hạn quan trọng nhất** là I04 lần lượt gửi hai yêu cầu trên SQLite thử nghiệm. Ca này chưa chứng minh hai phiên HTTP đồng thời trên D1 sẽ chỉ ghi nhận một lần duyệt. Ngoài ra, [log bộ kiểm thử đầy đủ](report/evidence/final-full.txt#L7-L21) ghi lỗi thiếu gói `typescript` khi nạp `views.test.mjs`. Vì vậy, kết quả 29/29 chỉ áp dụng cho phần lõi. [Báo cáo, mục kiểm thử thực tế và hiệu năng](report/TEST_REPORT_FINAL.md) cũng phân biệt việc quan sát demo với kiểm thử toàn trình bằng tài khoản thật.

**Phép thử đề xuất, chưa thực hiện:** dùng hai phiên chủ trại trên môi trường thử nghiệm, cùng duyệt một nhật ký với cùng phiên bản. Điều kiện đạt là một yêu cầu thành công, yêu cầu còn lại nhận 409 và sau khi tải lại, lượng tồn chỉ giảm đúng một lần, chi phí chỉ phát sinh một lần.

## Câu 3. Từ review chéo nhận được, nhóm đã sửa gì, chưa sửa gì và vì sao?

Căn cứ là [nhận xét của N04 trên PR #59](https://github.com/fossbk-spec/ktpmud-project/pull/59#issuecomment-7706153466) được nhóm ghi trong [bảng xử lý góp ý](report/PEER_REVIEW.md). Bảng dưới đây tách phần thay đổi hồ sơ khỏi phần thay đổi triển khai.

| Góp ý | Xử lý và lý do | Commit và minh chứng |
|---|---|---|
| Thống nhất CS-24 và đồng bộ nhánh chính | Nhóm cập nhật thông tin bài nộp và hợp nhất nhánh chính để dùng bộ kiểm tra đã chấp nhận slug của đề tài. | `3786930` cập nhật [submission.json](submission.json), `bb852df` hợp nhất main. [Lần kiểm tra #477](https://github.com/fossbk-spec/ktpmud-project/actions/runs/50222219528) xác nhận hồ sơ qua kiểm tra. |
| Làm rõ JSON và xung đột phiên bản | Nhóm bổ sung phân tích đánh đổi và lộ trình tách bảng. Chưa chuyển sang nhiều bảng vì cần bảo đảm dữ liệu kho và tài chính vẫn khớp sau chuyển đổi. | `3786930` thêm lại [DECISIONS.md, ADR-01](report/DECISIONS.md). [Lược đồ hiện tại](src/db/schema.ts#L2-L5) vẫn dùng payload và revision. |
| Mô tả rõ hợp đồng API | Nhóm bổ sung mô tả POST /api/action, phiên bản và nội dung thao tác để người đọc biết cách gửi yêu cầu. Chưa xác nhận toàn bộ hợp đồng qua HTTP trên bản đa loài. | `3786930` thêm lại [API.md](report/API.md) và [openapi.json](report/openapi.json). Xem phạm vi trong phần mô tả của đặc tả. |
| Định dạng mã và dọn thành phần giao diện dư | Chưa dọn hàng loạt vì nhóm chưa xác minh được bản dựng và kiểm thử giao diện. Xóa phụ thuộc lúc này có thể làm hỏng màn hình chưa được kiểm tra. Bước tiếp theo là kiểm tra nơi sử dụng, dọn từng phần rồi chạy lại bản dựng và kiểm thử. | [e3763be](https://github.com/TRuong-c/ktpmud-project/commit/e3763be553cf169e9650e22185a074bf09c7e51b) cập nhật [bảng phản hồi](report/PEER_REVIEW.md) và [báo cáo kiểm thử](report/TEST_REPORT_FINAL.md). Đây là commit ghi nhận giới hạn, không phải commit hoàn thành dọn mã. |

Các mã commit rút gọn có thể tra trong [lịch sử PR #59](https://github.com/fossbk-spec/ktpmud-project/pull/59/commits). Phần N29 nhận xét N32 ở commit `8b0e761` là hoạt động gửi review, không dùng làm bằng chứng cho thay đổi từ góp ý nhận được.
