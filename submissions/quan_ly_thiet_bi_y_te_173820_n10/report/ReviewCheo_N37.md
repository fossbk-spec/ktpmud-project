# Báo cáo review chéo: Nhóm 37 (173820_n37, MedEquip, Hệ thống quản lý thiết bị y tế)

Nhóm thực hiện review: Nhóm 10
Nhóm được review: Nhóm 37 (173820_n37), sản phẩm MedEquip
Đối tượng kiểm tra: [PR #102](https://github.com/fossbk-spec/ktpmud-project/pull/102), commit 776f96a; báo cáo bài tập lớn (PDF, 37 trang), Hướng dẫn sử dụng MedEquip (PDF, 21 trang) và kho mã nguồn của nhóm (link ở báo cáo mục V.5, nhánh main)
Ngày review: 20/12/2026
Phương pháp: đọc báo cáo và hướng dẫn sử dụng, đọc README.md, AGENTS.md và docs/15-phan-quyen-va-phe-duyet.md trong repo, đối chiếu các tài liệu này với nhau và với 10 câu, mục hồ sơ của đề Đánh giá cuối kỳ đồ án v2.0.0. Nhóm review chưa chạy thử bản deploy, chưa chạy lại test, và chưa đọc được mã nguồn trong backend/ và frontend/ (xem phần "Phạm vi và giới hạn" ở cuối). Các nhận xét dưới đây là nhận xét tĩnh, mọi mục cần xác nhận đều ghi rõ.

---

## 1. Điểm mạnh ghi nhận

**Tự đánh giá trung thực, không phóng đại.** Báo cáo nói thẳng những gì chưa làm: chưa khảo sát tại bệnh viện (mục III.1), chưa đo hiệu năng và độ sẵn sàng (bảng NFR, mục IV.4), loại N-HIS khỏi bảng so sánh vì chưa xác định rõ nguồn (mục III.2), nêu rõ kết quả kiểm thử chỉ phản ánh phạm vi ca đã chạy (mục V.3), và ghi thẩm quyền, hạn mức mua sắm cần căn cứ quy chế bệnh viện (UC10). Đúng tinh thần "không che giấu nợ kỹ thuật" của câu 3 và câu 10.

**Có bằng chứng kiểm thử theo dạng dữ liệu vào, kết quả mong đợi, kết quả quan sát.** Mục V.4 có 11 kịch bản gắn mã TC, kèm số liệu cụ thể (ví dụ cấp 5 đơn vị từ ba lô, phân bổ 3 + 2, phiếu cấp thêm bị từ chối 409). Kiểm thử chạy trên PostgreSQL thật thay vì H2, có ca riêng cho ranh giới ngày theo giờ Việt Nam khi máy chủ dùng UTC. Phụ lục A giải thích từng US và TC.

**Thiết kế nghiệp vụ nhất quán, có chiều sâu.** Nguyên tắc "người lập, người thẩm định, người quyết định phải khác nhau" xuất hiện đồng nhất ở vai trò (IV.1), use case (UC3, UC5, UC7, UC10, UC11), hướng dẫn sử dụng (trang 8, 10, 13, 14, 15) và test (TC-12, TC-22, TC-38, TC-56). Kho có phân bổ theo lô hết hạn trước, khóa lô thu hồi, đối chiếu từng nơi nhận, giao dịch có mã chống ghi lặp. Đây là các xử lý hiếm thấy ở đồ án môn học.

**Hướng dẫn sử dụng rất tốt.** 21 trang tổ chức theo công việc (không theo menu), có mục lục liên kết hai chiều, ảnh chụp thật, ví dụ số liệu, bảng "ai làm bước tiếp theo", bảng xử lý tình huống theo mã lỗi 400/403/409. Người chấm có thể làm theo mà không cần hỏi nhóm.

**Kiến trúc và quy ước kỹ thuật rõ ràng.** Backend Spring Boot, Flyway V1–V11, kiểm tra phiên bản chống ghi đè, API Gateway tách riêng, C4 mức C1 và C2 khớp với mô tả triển khai Render và Neon. AGENTS.md ghi quy ước giữ secret ngoài Git (JWT key và mật khẩu Neon chỉ nằm trong Environment của Render, `.runtime/` và `.env.local` bị .gitignore), Swagger tắt ở môi trường cloud.

**Kho mã có cấu trúc.** Thư mục backend, frontend, gateway, docs, scripts, `.github/workflows` tách rõ; docs đánh số thứ tự và có mục lục; có Dockerfile và script chạy.

---

## 2. Góp ý 

### 2.1. Đồng bộ phạm vi giữa báo cáo, hướng dẫn sử dụng và repo 


| Nguồn | Nội dung |
|---|---|
| README.md đầu trang (nhánh main) | "Bản local V12", "Đã gỡ toàn bộ mục Nghiệp vụ tài sản", "Phiếu cấp vật tư mới chỉ cấp cho khoa" |
| docs/15-phan-quyen-va-phe-duyet.md | "Đã gỡ mục Nghiệp vụ tài sản gồm mua sắm, thanh lý, điều chuyển và kiểm kê". Thêm xóa mềm, khôi phục, nhập/xuất Excel (V12) |
| Báo cáo mục IV, V | Vẫn mô tả đầy đủ UC7 (điều chuyển), UC9, UC10 (mua sắm), UC11 (kiểm kê, thanh lý), Hình 14, 16, 17, 18; TC-33, 34, 37, 38, 39, 40, 41, 42; cấp phát cho khoa hoặc thiết bị (UC8, Hình 15); lược đồ Flyway V1–V11 |
| Hướng dẫn sử dụng | Trang 13 (mua sắm), 14 (điều chuyển), 15 (thanh lý), 16 (kiểm kê), 18 (cấp cho thiết bị) vẫn là quy trình đang dùng; không có phần nhập/xuất Excel hay khôi phục hồ sơ |
| README | "Bản online cũ chưa thay đổi", "bản mới đang ở local" nhưng không nói rõ link nào ứng với V11 hay V12 |

Hiện nhóm đang có hai phiên bản mô tả khác nhau về một phần lớn nghiệp vụ. Người chấm đọc báo cáo (có mua sắm, thanh lý, điều chuyển, kiểm kê) rồi mở repo (không còn các mục này) sẽ không đối chiếu được, và các ca TC đã ghi "kết quả thực tế" cho những tính năng đó sẽ không tái lập được trên main.

Đề xuất, chọn một trong hai hướng và làm cho nhất quán:

- Nếu bản nộp là V11 (đủ nghiệp vụ tài sản): gắn tag hoặc release cho đúng commit, ghi tag đó ở đầu README, báo cáo mục V.5 và mục VII; đưa V12 sang nhánh riêng hoặc ghi rõ "ngoài phạm vi nộp".
- Nếu bản nộp là V12: cập nhật báo cáo (bỏ hoặc đánh dấu "đã gỡ" cho UC7, UC9–UC11, TC-33/34/37–42), cập nhật hướng dẫn sử dụng, thêm hướng dẫn nhập/xuất Excel và khôi phục, và nêu lý do gỡ như một thay đổi có kiểm soát (xem câu 3).

Nhóm review chỉ đọc được nhánh main tại thời điểm xem và không mở được nội dung PR #102, nên nếu PR đã sửa các điểm này thì mục 2.1 có thể không còn áp dụng; nhóm 37 vui lòng đối chiếu lại.

### 2.2. Rà soát thông tin đăng nhập và thông tin cá nhân trong tài liệu công khai

Đề mục VIII.1 yêu cầu không đưa credential, MSSV, họ tên lên repo công khai. Các điểm cần kiểm tra:

| Vị trí | Hiện trạng | Đề xuất |
|---|---|---|
| Báo cáo mục V.5 (trang 33) và Hướng dẫn sử dụng trang 3 | Công bố bảng sáu tài khoản demo và một mật khẩu dùng chung cho tất cả, gồm cả tài khoản `admin`, trên hệ thống đang chạy công khai | Nếu hai tài liệu này (hoặc bản .docx) nằm trong repo công khai, bỏ cột mật khẩu và gửi riêng qua Teams. Nếu giữ để giảng viên dùng thử, nên đổi mật khẩu sau khi chấm và để rõ đây là dữ liệu giả |
| README.md và AGENTS.md | README nói tài khoản demo và mật khẩu "riêng của máy" ở hướng dẫn backend và trang đăng nhập đã "tách thông tin tài khoản trình diễn khỏi giao diện". Nhưng báo cáo và hướng dẫn lại in sẵn mật khẩu chung | Thống nhất một cách phát hành credential; không để hai tài liệu nói ngược nhau |
| AGENTS.md (ghi chú 18/11/2026) | Có endpoint ADMIN đặt lại mật khẩu và ghi nhận đã đồng bộ mật khẩu tất cả tài khoản online | Vì mật khẩu admin đang được công bố, nên thêm giới hạn thử đăng nhập sai và cân nhắc khóa tài khoản demo ghi dữ liệu khi không dùng |
| Bìa báo cáo, bảng thành viên | Có họ tên, MSSV, ngành | Chấp nhận được với bản PDF nộp Teams. Cần kiểm tra các file báo cáo, slide, phân công trong docs/ (ví dụ docs/08-ke-hoach-nop-bao-cao-va-demo.md) và tên file không chứa họ tên, MSSV |

### 2.3. Khai báo sử dụng AI và bảng đóng góp

- Repo có AGENTS.md ở thư mục gốc, ghi nhiều chỉ dẫn cho trợ lý AI, trong đó có câu cả nhóm "chưa biết code và dự định dùng AI hỗ trợ". Đây là minh bạch tốt, nhưng báo cáo không có mục nào khai báo AI, và thư mục gốc chưa có AI_USAGE.md. Đề yêu cầu tệp AI_USAGE.md (mục VII): thành viên nào dùng công cụ nào, thời điểm, prompt chính, đầu ra nào được giữ hoặc bỏ, người chịu trách nhiệm từng phần. Có thể lấy lịch sử trong AGENTS.md làm nguyên liệu, rồi bổ sung phần thành viên tự rà soát và kiểm chứng.
- Báo cáo mục I.3 để trống cột Đóng góp và Chữ ký ("đang chờ xác nhận"). Nên điền trước hạn.
- Mục I.2 nêu phân công ba người (phân tích và báo cáo, backend và demo, kiểm thử). Repo có 16 commit trên main nhưng nhóm review chưa thấy cách tách đóng góp từng người. Nên thêm CONTRIBUTIONS.md kèm bằng chứng thay thế (biên bản họp, ảnh làm việc, PR, issue) nếu Git không phản ánh đủ.

### 2.4. Cho kết quả kiểm thử có thể kiểm chứng

Bảng V.3 ghi Backend 51/51, Gateway 8/8, Phiên đăng nhập 5/5, Giao diện Edge 16/16, Đối chiếu triển khai 74/74. Số liệu rõ, nhưng:

- Chưa có đường dẫn đến log hoặc báo cáo chạy. Báo cáo chỉ nêu `target/surefire-reports` "sau khi chạy". Nên đính kèm một lần output Maven, kết quả Playwright, hoặc link tới lượt chạy GitHub Actions.
- Bảng NFR (mục IV.4) viết "Quy trình tích hợp liên tục kiểm tra ứng dụng". Repo có thư mục `.github/workflows`, nhưng AGENTS.md từng ghi "cấu hình CI mới chưa phải bằng chứng CI đã chạy". Nếu CI đã chạy xanh thì gắn badge và link run vào README; nếu chưa thì sửa lại câu này cho đúng.
- Chưa có số liệu coverage. Nên chạy JaCoCo cho backend và ghi con số kèm phạm vi, hoặc nói rõ chưa đo.
- Ca đo "chi phí sửa chữa 500 đồng" trong V.4 mục 7 nhìn như dữ liệu test. Nên ghi rõ là dữ liệu của ca kiểm thử để tránh bị hiểu là số liệu minh họa nghiệp vụ.

---

## 3. Nhận xét theo 10 câu của đề

| Câu | Nhận xét | Đề xuất bổ sung |
|---|---|---|
| 1. SDLC | Có kế hoạch 15 tuần (mục II) nhưng ở dạng dự kiến, chưa có trạng thái thực hiện, đầu ra, người phụ trách hay link artifact. AGENTS.md lại có nhiều mốc ngày thật (18/10 bắt đầu code, 01/11 bản 0.2 và Gateway, 18/11 đồng bộ mật khẩu online). | Lập bảng timeline thực tế: tuần, đầu vào, đầu ra, người phụ trách, link commit hoặc tài liệu, lấy mốc từ AGENTS.md và lịch sử Git. |
| 2. Truy vết | RTM (mục IV.10) có 11 dòng, gắn FR, US/UC, TC và vị trí trong báo cáo. Hạn chế: có hai hệ đánh mã (UC1–UC12 trong báo cáo, UC-xx trong RTM) nên "Hồ sơ và nhận máy mới" là UC3 ở báo cáo nhưng UC-06 ở RTM; chưa có cột đến endpoint, bảng dữ liệu, file test; chưa phủ hết FR và chưa có NFR. | Thêm bảng ánh xạ UC1–UC12 sang UC-xx. Chọn 2 yêu cầu (ví dụ báo hỏng và cấp phát theo lô) và viết chuỗi đầy đủ: vấn đề, US, UC, sơ đồ, endpoint, bảng Flyway, tên test, ảnh demo. Bổ sung dòng cho NFR. |
| 3. Thay đổi | Báo cáo không có phần thay đổi. Nhưng repo có ít nhất ba thay đổi đáng kể: (a) mô hình năm vai trò thay cho mô hình cũ; (b) API Gateway từ "hoãn" sang "triển khai" (AGENTS.md 01/11); (c) V12 gỡ toàn bộ Nghiệp vụ tài sản. Thay đổi (c) hiện chỉ thấy trong README, chưa được báo cáo ghi nhận. | Viết 3 ADR ngắn: bối cảnh, quyết định, tác động phạm vi và chất lượng, hậu quả với test và tài liệu. Đây là cách giải quyết mục 2.1 một cách có kiểm soát. |
| 4. Tái lập | README có script PowerShell, Dockerfile, hướng dẫn riêng cho backend, frontend, gateway, rõ ràng. Hạn chế: README đầu trang dài, trộn nhiều lớp "lịch sử" ("các mô tả phiên bản trước bên dưới là lịch sử") nên khó biết bước chạy hiện hành; hướng dẫn thiên về Windows; link demo và tài khoản không nằm trong README; bản online đang là "bản cũ". | Viết lại README theo mẫu: giới thiệu, bản nộp (tag), cách chạy (Windows và Docker), link demo, bảng Đã làm / Chưa làm, link báo cáo, video, AI_USAGE. Chuyển phần lịch sử sang docs/CHANGELOG.md. Nêu rõ Render free có thể mất vài chục giây khởi động lại lần đầu. |
| 5. Đánh giá kết quả | Có số liệu kiểm thử (V.3) và đối chiếu triển khai 74/74, nhưng chưa có bảng mục tiêu, chỉ số, phương pháp đo, kết quả, kết luận. Hiệu năng và độ sẵn sàng đã tự nhận là chưa đo. | Lập bảng KPI 4–6 chỉ số đo được: tỉ lệ test đạt, coverage, số UC đạt trên tổng, thời gian phản hồi một số API chính (đo bằng curl hoặc k6 trên bản deploy), số lỗi 4xx/5xx trong chu kỳ kiểm thử. Kèm log. |
| 6. Khảo sát | Báo cáo ghi rõ chưa khảo sát bệnh viện và không bịa dữ liệu, rất trung thực. Câu này có điểm nên đáng làm nếu kịp. | Khảo sát nhanh 5–10 người (bạn cùng lớp đóng vai quản lý thiết bị, kỹ thuật viên, nhân viên khoa là chấp nhận được nếu ghi rõ), công bố phiếu và dữ liệu ẩn danh, tổng hợp và nêu 3 cải tiến ưu tiên. Có thể dùng Hướng dẫn sử dụng làm kịch bản thử. |
| 7. ERD | Hình 21 chỉ là trích lược khoảng 10 bảng, trong khi AGENTS.md cho biết schema có 30 bảng nguồn cộng thêm inventory_items, stock_movements, operation_events và các bảng V9–V12. Mô tả có FK, version, idempotency, nhưng chưa có data dictionary và chưa thể hiện phần tài sản đã gỡ ở V12 (phiếu cũ vẫn được giữ trong DB). | Thêm ERD đầy đủ hoặc chia theo phân hệ, kèm data dictionary tóm tắt (bảng, khóa, ràng buộc chính). Giải thích rõ số phận các bảng mua sắm, thanh lý, điều chuyển, kiểm kê sau V12. |
| 8. Toàn vẹn, bảo mật | Điểm mạnh: kiểm tra vai trò và phạm vi khoa ở backend, version chống ghi đè, giao dịch kho khóa số dư và sổ cái không sửa, mã chống ghi lặp, thu hồi phiên khi đổi mật khẩu, secret nằm ngoài Git. Cần bổ sung: giới hạn thử đăng nhập, chính sách mật khẩu demo (xem 2.2), phương án sao lưu và khôi phục Neon, kiểm thử cho endpoint đặt lại mật khẩu (chỉ ADMIN, thu hồi phiên). | Thêm mục bảo mật vào báo cáo với 3–4 test: không token trả 401, sai vai trò trả 403, mật khẩu trả về không có hash, phiên bị thu hồi sau khi reset. Thêm đoạn nói về backup (pg_dump hoặc snapshot Neon). |
| 9. API | Báo cáo chỉ nói "OpenAPI mô tả các điểm truy cập" và Swagger UI "phục vụ kiểm thử tại máy phát triển". AGENTS.md cho biết Swagger bị tắt ở cloud nên người chấm không xem được trên bản deploy. Route có versioning /api/v1 nhất quán; mã lỗi 400/403/409 đã có trong hướng dẫn nhưng chưa có trong tài liệu API. | Đưa docs/api/openapi.yaml vào báo cáo hoặc xuất ra PDF/HTML; đối chiếu với V12 (thêm endpoint Excel, xóa mềm, khôi phục, đặt lại mật khẩu); thêm bảng mã lỗi và 2–3 ví dụ request/response. |
| 10. Phản biện, kế hoạch | Mục hạn chế rải rác khá thẳng thắn (phạm vi chưa khảo sát, quy chế bệnh viện, hiệu năng), nhưng chưa có mục tổng hợp bài học, rủi ro và kế hoạch cải tiến có ưu tiên, cũng chưa có bài học cá nhân. | Thêm mục "Hạn chế và hướng phát triển" có thứ tự ưu tiên (ví dụ: khảo sát thực tế, đo tải, cổng nhà phân phối ở UC12) và mỗi thành viên viết 1 bài học cá nhân. |

### Mục hồ sơ (15 điểm)

- **README cuối kỳ:** đang mang tính nhật ký phiên bản hơn là README bàn giao; thiếu bảng "Đã làm / Chưa làm", thiếu link demo và video (xem câu 4).
- **AI_USAGE.md:** chưa có ở thư mục gốc (xem 2.3).
- **Bảng đóng góp và chữ ký:** còn trống (mục I.3).
- **Video demo:** nhóm review chưa tìm thấy link video trong báo cáo hay README; nên thêm link và kiểm tra quyền xem công khai.
- **Slide:** file `.pptx` khoảng 10 MB nằm sát giới hạn 10 MB của đề
- **Tài liệu tham khảo:** [6] thiếu đường dẫn, [3] và [4] là tên file nội bộ. Bảng so sánh sản phẩm (III.2) mới có MISA AMIS và EvoMed; EvoMed là phần mềm phòng khám nên ít liên quan đến quản lý thiết bị. Có thể thêm một sản phẩm chuyên thiết bị y tế hoặc bài báo như "Phát triển phần mềm Phasolpro iEquip 1.5 – quản lý thiết bị y tế trong bệnh viện" (Tạp chí Y học Việt Nam, 2024; nhóm review tìm thấy qua tra cứu, chưa đọc toàn văn).
- **Số khoa chưa khớp:** mục V.5 viết đối chiếu "74 hồ sơ thiết bị thuộc 8 khoa", ngay sau đó liệt kê dữ liệu giả lập "sáu khoa". Nếu có 8 khoa trong DB nhưng chỉ 6 khoa có dữ liệu demo thì nên nói rõ.

---

## 4. Thứ tự ưu tiên gợi ý

1. Chốt phiên bản nộp (V11 hay V12), gắn tag, đồng bộ báo cáo, hướng dẫn sử dụng và README (mục 2.1).
2. Xử lý mật khẩu demo công khai và rà soát họ tên, MSSV trong repo (mục 2.2).
3. Tạo AI_USAGE.md, điền bảng đóng góp, thêm CONTRIBUTIONS.md (mục 2.3).
4. Đính kèm bằng chứng chạy test: log Maven, kết quả Playwright, link GitHub Actions; ghi coverage nếu có (mục 2.4).
5. Viết lại README cuối kỳ, thêm 3 ADR (câu 3), bảng KPI (câu 5), xuất openapi và bảng mã lỗi (câu 9), ERD đầy đủ và data dictionary (câu 7), khảo sát nhanh nếu còn thời gian (câu 6).

## 5. Kết luận

MedEquip là một đồ án có chiều sâu nghiệp vụ rõ rệt: phân tách trách nhiệm nhất quán, kho theo lô, kiểm thử trên PostgreSQL thật, hướng dẫn sử dụng chất lượng cao, và phần tự đánh giá trung thực. Vấn đề lớn nhất hiện nay không nằm ở chất lượng từng phần mà ở sự lệch phiên bản giữa báo cáo, hướng dẫn và repo (V11 và V12). Nếu chốt được phiên bản nộp, xử lý credential công khai và bổ sung khai báo AI, nhóm 37 sẽ có thêm minh chứng chắc chắn cho các câu 2, 3, 4, 8 và mục hồ sơ. 

## Phạm vi và giới hạn của review

Phần repo được đọc gồm README.md, AGENTS.md, docs/15-phan-quyen-va-phe-duyet.md và danh sách thư mục gốc của nhánh main tại thời điểm xem; chưa đọc mã nguồn backend, frontend, gateway, workflow CI, openapi.yaml hay log test, và chưa chạy bản deploy. Vì vậy báo cáo này không khẳng định chất lượng mã hay tính đúng của các con số kiểm thử, và các nhận xét về lệch phiên bản ở mục 2.1 cần nhóm 37 xác nhận lại. Báo cáo này không chứa MSSV, họ tên, mật khẩu hay dữ liệu cá nhân của nhóm 37.

Nhóm review có dùng công cụ AI (Claude) để hỗ trợ đọc tài liệu.