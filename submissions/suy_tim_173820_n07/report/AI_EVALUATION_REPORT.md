# BÁO CÁO ĐÁNH GIÁ VIỆC SỬ DỤNG TRÍ TUỆ NHÂN TẠO (AI EVALUATION REPORT)
## HỆ THỐNG QUẢN LÝ BỆNH NHÂN SUY TIM – CARDIOCARE

**Nhóm thực hiện:** N07  
**Mã lớp:** 173820  
**Phiên bản hệ thống:** CardioCare v1.0  
**Phạm vi tài liệu:** Đánh giá việc sử dụng AI trong quá trình phát triển phần mềm

---

## 1. GIỚI THIỆU

### 1.1. Mục đích

Báo cáo này trình bày cách nhóm N07 sử dụng các công cụ trí tuệ nhân tạo (AI) trong quá trình thực hiện dự án CardioCare, đồng thời đánh giá vai trò, mức độ hữu ích và những hạn chế có thể phát sinh khi sử dụng AI trong phát triển phần mềm.

Trong dự án, AI được sử dụng như một công cụ hỗ trợ các thành viên tìm hiểu vấn đề kỹ thuật, viết mã nguồn (code), phân tích và sửa lỗi (fix bug), tham khảo phương án thiết kế và hỗ trợ diễn đạt tài liệu. AI không thay thế vai trò của thành viên nhóm trong việc đưa ra quyết định, triển khai mã nguồn hoặc chịu trách nhiệm về kết quả cuối cùng.

### 1.2. Phạm vi đánh giá

Báo cáo tập trung vào việc sử dụng AI trong quá trình phát triển, không đánh giá một chức năng AI được tích hợp vào sản phẩm.

Các phạm vi sử dụng được ghi nhận gồm:

- Hỗ trợ viết mã nguồn (code), phân tích và sửa lỗi (debug / fix bug) bằng **Gemini**.
- Hỗ trợ tham khảo phương án thiết kế cơ sở dữ liệu bằng **Gemini**.
- Hỗ trợ một phần trong quá trình soạn thảo báo cáo và tài liệu dự án bằng **ChatGPT**.

---

## 2. Sử dụng AI trong triển khai và hoàn thành dự án

### 2.1. Công cụ AI được sử dụng

Trong quá trình thực hiện dự án, nhóm sử dụng kết hợp hai công cụ AI cho từng nhóm nhiệm vụ cụ thể gồm **Gemini** và **ChatGPT**.

| Công cụ | Mục đích | Phạm vi sử dụng |
|---|---|---|
| Gemini Pro | Hỗ trợ viết mã nguồn (code), giải thích vấn đề kỹ thuật, phân tích và sửa lỗi (fix bug), tham khảo thiết kế cơ sở dữ liệu | Frontend, Backend và cơ sở dữ liệu |
| ChatGPT | Hỗ trợ tổ chức bố cục, diễn đạt nội dung và giải thích thuật ngữ chuyên môn | Báo cáo và tài liệu dự án |

Nhóm sử dụng **Gemini** và **ChatGPT** theo hình thức trao đổi bằng câu hỏi và cung cấp ngữ cảnh của vấn đề cần giải quyết. Từ thông tin đầu vào, các công cụ đưa ra giải thích, đoạn mã tham khảo, gợi ý xử lý lỗi hoặc phương án trình bày để thành viên xem xét.

### 2.2. Vai trò của AI trong quy trình

Trong dự án CardioCare, Gemini Pro và ChatGPT đóng vai trò là công cụ hỗ trợ. Các thành viên vẫn trực tiếp xem xét yêu cầu, lựa chọn phương án, chỉnh sửa mã nguồn, chạy thử và quyết định có áp dụng nội dung AI đề xuất hay không.

Nhóm không xem nội dung do AI tạo ra là kết quả mặc nhiên chính xác hoặc có thể sử dụng ngay mà không cần kiểm chứng.

---

## 3. PHẠM VI ỨNG DỤNG AI TRONG DỰ ÁN

### 3.1. Hỗ trợ lập trình và gỡ lỗi (Coding & Debugging)

Trong quá trình phát triển, nhóm sử dụng **Gemini Pro** để hỗ trợ gợi ý cấu trúc mã nguồn (code), phân tích các vấn đề kỹ thuật và thông báo lỗi phát sinh (fix bug). AI có thể giúp đề xuất đoạn mã xử lý theo yêu cầu chức năng, giải thích nguyên nhân có khả năng dẫn đến lỗi, chỉ ra khu vực cần kiểm tra và đưa ra hướng khắc phục.

Việc sử dụng Gemini Pro trong hoạt động lập trình và debug giúp thành viên tiết kiệm thời gian tra cứu cú pháp và có thêm góc nhìn khi tìm nguyên nhân lỗi, đặc biệt trong những trường hợp cần xem xét mối liên hệ giữa nhiều thành phần của ứng dụng.

Tuy nhiên, mã nguồn và phương án sửa lỗi do Gemini Pro đề xuất cần được đối chiếu với kiến trúc hệ thống và kiểm tra bằng cách chạy thử. Nhóm không áp dụng máy móc mã nguồn hay phương án chỉ dựa trên lời giải thích của AI.

### 3.2. Hỗ trợ thiết kế cơ sở dữ liệu

**Gemini** được sử dụng để tham khảo và trao đổi về phương án tổ chức dữ liệu, cấu trúc bảng và mối quan hệ giữa các thành phần dữ liệu.

Đối với một hệ thống quản lý bệnh nhân, việc tổ chức dữ liệu cần bảo đảm thông tin có cấu trúc rõ ràng, thuận tiện cho thao tác thêm, xem, cập nhật và tra cứu. AI có thể hỗ trợ giải thích các khái niệm và gợi ý cách tổ chức dữ liệu để nhóm cân nhắc.

Phương án cuối cùng vẫn cần được đối chiếu với yêu cầu chức năng và cấu trúc thực tế của CardioCare. Nhóm chịu trách nhiệm lựa chọn và điều chỉnh thiết kế phù hợp với phạm vi dự án.

### 3.3. Hỗ trợ soạn thảo báo cáo

Nhóm sử dụng **ChatGPT** hỗ trợ một phần trong quá trình diễn đạt và tổ chức nội dung báo cáo. Công cụ có thể giúp gợi ý cách trình bày, giải thích thuật ngữ và cải thiện tính mạch lạc của nội dung.

Các thông tin về hệ thống, kết quả kiểm thử và nội dung chuyên môn cần được thành viên kiểm tra lại trước khi đưa vào tài liệu chính thức. Nhóm không sử dụng nội dung do AI tạo ra thay cho bằng chứng thực tế của dự án.

### 3.4. Tổng hợp phạm vi sử dụng

| STT | Hoạt động | Công cụ AI | Vai trò hỗ trợ của AI | Cách nhóm kiểm chứng |
|---|---|---|---|---|
| 1 | Lập trình (Code) & Debug (Fix bug) | Gemini Pro | Gợi ý mã nguồn, giải thích lỗi và đề xuất hướng xử lý | Đối chiếu mã nguồn, chạy thử và quan sát kết quả |
| 2 | Thiết kế cơ sở dữ liệu | Gemini Pro | Gợi ý cấu trúc và giải thích quan hệ dữ liệu | Đối chiếu yêu cầu và kiểm tra tính phù hợp với hệ thống |
| 3 | Viết báo cáo | ChatGPT | Gợi ý bố cục, diễn đạt và giải thích thuật ngữ | Kiểm tra lại thông tin với mã nguồn, tài liệu và kết quả dự án |

Bảng trên mô tả các nhóm công việc đã sử dụng AI, không phải thống kê số lần sử dụng hoặc tỷ lệ thành công của từng hoạt động.

---

## 4. PHƯƠNG PHÁP ĐÁNH GIÁ AI

### 4.1. Nguyên tắc đánh giá

Nhóm đánh giá việc sử dụng AI dựa trên mức độ hữu ích của nội dung đề xuất và khả năng kiểm chứng trước khi áp dụng. 

### 4.2. Các tiêu chí đánh giá

| Tiêu chí | Nội dung đánh giá |
|---|---|
| Tính chính xác | Thông tin và giải thích do AI cung cấp có phù hợp với vấn đề thực tế không |
| Tính phù hợp | Phương án đề xuất có đáp ứng công nghệ và cấu trúc của CardioCare không |
| Khả năng áp dụng | Nội dung có thể sử dụng sau khi được kiểm tra và điều chỉnh không |
| Tính dễ hiểu | AI có giúp thành viên hiểu rõ hơn vấn đề kỹ thuật không |
| Khả năng kiểm chứng | Nhóm có thể đối chiếu nội dung AI với mã nguồn, tài liệu hoặc kết quả chạy thử không |

### 4.3. Quy trình kiểm chứng kết quả AI

Nhóm áp dụng nguyên tắc kiểm tra thông tin do AI cung cấp trước khi sử dụng. Quy trình tổng quát gồm:

1. Xác định vấn đề hoặc yêu cầu cần hỗ trợ.
2. Cung cấp ngữ cảnh liên quan cho công cụ AI tương ứng (Gemini đối với tác vụ mã nguồn/kỹ thuật hoặc ChatGPT đối với tác vụ tài liệu).
3. Xem xét nội dung giải thích hoặc phương án được đề xuất.
4. Đối chiếu với yêu cầu dự án, mã nguồn và tài liệu kỹ thuật.
5. Chạy thử hoặc kiểm tra kết quả khi nội dung có liên quan đến mã nguồn.
6. Chỉ áp dụng sau khi thành viên đánh giá nội dung phù hợp; điều chỉnh hoặc không sử dụng nếu kết quả chưa đáp ứng yêu cầu.

Quy trình này giúp hạn chế việc phụ thuộc hoàn toàn vào câu trả lời do AI tạo ra.

---

## 5. KẾT QUẢ ĐÁNH GIÁ

### 5.1. Đánh giá theo từng phạm vi sử dụng

| Phạm vi | Công cụ sử dụng | Giá trị hỗ trợ | Nhận xét |
|---|---|---|---|
| Lập trình (Code) & Debug (Fix bug) | Gemini | Hỗ trợ gợi ý mã nguồn, phân tích lỗi và tìm hướng xử lý | Có ích trong quá trình triển khai và tìm hiểu vấn đề; mã nguồn và kết quả vẫn cần chạy thử |
| Thiết kế cơ sở dữ liệu | Gemini | Cung cấp thêm phương án và giải thích cấu trúc dữ liệu | Hỗ trợ tham khảo; thiết kế cuối cùng phải phù hợp yêu cầu hệ thống |
| Viết báo cáo | ChatGPT | Hỗ trợ tổ chức và diễn đạt nội dung | Giúp cải thiện cách trình bày; thông tin chuyên môn cần được kiểm tra và quyết định bởi thành viên nhóm |

### 5.2. Đánh giá tổng thể

Qua các phạm vi sử dụng được ghi nhận, Gemini và ChatGPT đóng vai trò hỗ trợ hiệu quả trong các công việc phát triển CardioCare theo đúng thế mạnh của từng công cụ. Các công cụ giúp nhóm có thêm nguồn tham khảo khi viết mã, phân tích lỗi, tìm hiểu cách tổ chức dữ liệu và xây dựng nội dung tài liệu.

Tác dụng của AI thể hiện chủ yếu ở khả năng hỗ trợ giải thích và gợi ý phương án. Hiệu quả cuối cùng vẫn phụ thuộc vào việc thành viên hiểu vấn đề, đánh giá tính phù hợp và kiểm chứng kết quả trong bối cảnh dự án.

### 5.3. Vai trò của con người

Trong toàn bộ quá trình, thành viên nhóm giữ vai trò quyết định đối với sản phẩm:

- Xác định yêu cầu người dùng và bài toán cần giải quyết.
- Thiết kế các sơ đồ hệ thống.
- Lựa chọn và điều chỉnh phương án phù hợp.
- Kiểm tra tính đúng đắn của thông tin AI đưa ra.
- Chạy thử mã nguồn và đánh giá kết quả.
- Chịu trách nhiệm về nội dung cuối cùng được đưa vào dự án và báo cáo.

Việc duy trì vai trò kiểm soát của con người là cần thiết để tránh sử dụng thông tin sai hoặc giải pháp không phù hợp.

---

## 6. HẠN CHẾ VÀ RỦI RO KHI SỬ DỤNG AI

### 6.1. Hạn chế của công cụ AI

Một số hạn chế có thể gặp trong quá trình sử dụng các công cụ AI (Gemini và ChatGPT):
- AI có thể hiểu chưa đầy đủ ngữ cảnh của dự án nếu thông tin đầu vào chưa rõ ràng.
- Phương án kỹ thuật hoặc mã nguồn được đề xuất có thể chưa tương thích với phiên bản thư viện hoặc cấu trúc mã nguồn hiện tại.
- Nội dung giải thích có thể thiếu một số điều kiện hoặc trường hợp ngoại lệ.
- Câu trả lời có thể nghe hợp lý nhưng chưa phản ánh đúng hành vi thực tế của hệ thống.
- Nội dung báo cáo do AI hỗ trợ có thể chưa phù hợp với kết quả mà nhóm thực sự đạt được nếu không được kiểm tra.

### 6.2. Rủi ro về dữ liệu và quyền riêng tư

Trong quá trình sử dụng AI, nhóm đã chú ý không cung cấp thông tin đăng nhập, khóa bí mật, thông tin kết nối hệ thống hoặc dữ liệu cá nhân và hồ sơ sức khỏe thật.

Đối với CardioCare, nhóm sử dụng dữ liệu giả lập khi đặt câu hỏi hoặc minh họa tình huống liên quan đến bệnh nhân. Mã nguồn hoặc nội dung đưa vào công cụ AI cũng đã được xem xét để tránh làm lộ thông tin cấu hình quan trọng.

### 6.3. Biện pháp hạn chế rủi ro

| Rủi ro | Biện pháp |
|---|---|
| AI đưa ra thông tin chưa chính xác | Đối chiếu với tài liệu và nguồn kỹ thuật phù hợp |
| Code AI đề xuất phát sinh lỗi | Kiểm tra, chạy thử và điều chỉnh trước khi áp dụng |
| Phương án không phù hợp hệ thống | Đánh giá theo kiến trúc và yêu cầu thực tế của CardioCare |
| Nội dung báo cáo thiếu căn cứ | Đối chiếu với mã nguồn, kết quả kiểm thử và tài liệu nhóm |
| Lộ dữ liệu nhạy cảm | Không đưa thông tin bí mật hoặc dữ liệu cá nhân thật vào câu hỏi |

---

## 7. KẾT LUẬN VÀ ĐỊNH HƯỚNG

### 7.1. Kết luận

Trong dự án CardioCare, nhóm N07 sử dụng kết hợp **Gemini** và **ChatGPT** như các công cụ hỗ trợ trong quá trình phát triển phần mềm; trong đó Gemini Pro hỗ trợ hoạt động viết mã nguồn (code), sửa lỗi (fix bug) và tham khảo thiết kế cơ sở dữ liệu, còn ChatGPT hỗ trợ soạn thảo một phần tài liệu báo cáo.

Việc sử dụng AI giúp nhóm có thêm nguồn tham khảo và hỗ trợ tìm hiểu các vấn đề kỹ thuật. Tuy nhiên, AI không thay thế quá trình phân tích, triển khai và kiểm thử của thành viên. Nhóm duy trì nguyên tắc kiểm tra và đối chiếu thông tin do AI cung cấp trước khi áp dụng.

### 7.2. Định hướng sử dụng AI trong tương lai

Trong các giai đoạn tiếp theo, nhóm có thể tiếp tục sử dụng AI để hỗ trợ tìm hiểu công nghệ, phân tích lỗi, rà soát tài liệu và cải thiện quy trình phát triển. Việc sử dụng cần đi kèm với kiểm chứng của con người, tuân thủ yêu cầu bảo mật và không đưa dữ liệu sức khỏe nhạy cảm vào công cụ AI một cách tùy tiện.

Về việc nghiên cứu tích hợp AI vào sản phẩm trong tương lai, nhóm cần xây dựng phạm vi đánh giá riêng, có dữ liệu kiểm thử phù hợp, tiêu chí đo lường rõ ràng và cơ chế giám sát của con người. Đối với các chức năng liên quan đến sức khỏe, kết quả AI không được xem là kết luận chuyên môn thay thế nhân viên y tế.

---

**Nhóm thực hiện:** N07  
**Dự án:** CardioCare – Hệ thống quản lý bệnh nhân suy tim  
**Tài liệu:** AI Evaluation Report
