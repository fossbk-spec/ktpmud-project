# BÁO CÁO ĐÁNH GIÁ VIỆC SỬ DỤNG TRÍ TUỆ NHÂN TẠO (AI) TRONG DỰ ÁN

> **Dự án:** Hệ thống Quản lý và Bán hàng cho Cửa hàng Nội thất gỗ Khanh Vân (Thái Nguyên)  
> **Học phần:** Kỹ thuật Phần mềm Ứng dụng (KTPMUD) – Đại học Bách khoa Hà Nội (Trường Điện – Điện tử)  
> **Giảng viên hướng dẫn:** TS. Hoàng Quang Huy  
> **Nhóm thực hiện:** Nhóm 32 – Dương Văn Thắng, Dương Văn Đạt, Lê Thị Ngọc Anh  

---

## 1. Giới thiệu và Nguyên tắc sử dụng AI

Báo cáo này trình bày cách **Nhóm 32** sử dụng công cụ trí tuệ nhân tạo (AI) trong quá trình thực hiện dự án **Hệ thống Quản lý và Bán hàng cho Cửa hàng Nội thất gỗ Khanh Vân**, đồng thời đánh giá vai trò, mức độ hữu ích và những hạn chế có thể phát sinh khi ứng dụng AI trong phát triển phần mềm.

Trong dự án, AI được sử dụng như một **công cụ hỗ trợ** các thành viên tìm hiểu vấn đề kỹ thuật, phân tích lỗi, tham khảo phương án thiết kế, tăng tốc dựng giao diện nguyên mẫu và hỗ trợ rà soát diễn đạt tài liệu. AI **không thay thế** vai trò của thành viên nhóm trong việc khảo sát nghiệp vụ thực tế tại cửa hàng, đưa ra quyết định kiến trúc, kiểm duyệt – chỉnh sửa mã nguồn, thực hiện kiểm thử nghiệm thu hay chịu trách nhiệm về kết quả cuối cùng.

Nhóm thống nhất tuân thủ 4 nguyên tắc xuyên suốt khi làm việc với AI:
1. **Minh bạch và có kiểm chứng:** Mọi đoạn mã, thuật toán hoặc nội dung tài liệu có sự hỗ trợ từ AI đều phải được thành viên nhóm đọc hiểu, đối chiếu với đặc tả yêu cầu (`FR-01`–`FR-28`, `NFR-01`–`NFR-11`, `UC-01`–`UC-25`) và chạy kiểm thử thực tế trước khi tích hợp.
2. **Nghiệp vụ do con người làm chủ:** Các quy tắc đặc thù của hộ kinh doanh nội thất gỗ gia đình (cách tính giá đặt riêng, phân loại 3 xưởng sản xuất, quy trình tách hóa đơn điện tử khỏi đường găng, giao diện tối ưu cho người lớn tuổi) xuất phát từ khảo sát thực tế của nhóm, không để AI tự suy diễn.
3. **Không chia sẻ dữ liệu nhạy cảm:** Không đưa thông tin định danh thật của chủ cửa hàng, khách hàng, số tài khoản ngân hàng thực tế hoặc sổ sách công nợ thật vào công cụ AI; toàn bộ hệ thống nguyên mẫu sử dụng dữ liệu giả lập chuẩn nghiệp vụ (`src/data/mockData.ts`).
4. **Phản biện kỹ thuật:** Xem đầu ra của AI như một phương án tham khảo ban đầu, chủ động phát hiện các giả định sai, mã nguồn mang tính mô phỏng (placeholder) hoặc lỗi tiềm ẩn về trạng thái.

---

## 2. Phạm vi sử dụng AI theo các giai đoạn phát triển dự án

Dự án được triển khai hoàn chỉnh ở phía **Frontend** bằng **React 19 + TypeScript + Vite 8 + Tailwind CSS**, gồm **12 phân hệ nghiệp vụ** lưu trữ trạng thái cục bộ qua `localStorage`. Mức độ tham gia của AI ở từng giai đoạn được tóm tắt như sau:

| Giai đoạn | Công việc cụ thể trong dự án | Vai trò hỗ trợ của AI | Vai trò quyết định của Nhóm 32 |
|---|---|---|---|
| **1. Khảo sát & Phân tích yêu cầu** | Xác định 8 nhược điểm khi cửa hàng dùng KiotViet; chuẩn hóa danh mục `FR-01`–`FR-28`, `NFR-01`–`NFR-11`, `UC-01`–`UC-25`. | Gợi ý cấu trúc bảng ánh xạ yêu cầu – Use Case, rà soát các trường hợp biên (mất mạng, chuyển thiếu tiền, giao dịch lạ). | Trực tiếp khảo sát bài toán tại cửa hàng Nội thất gỗ Khanh Vân, xác định thứ tự ưu tiên nghiệp vụ và chốt phạm vi nguyên mẫu. |
| **2. Thiết kế kiến trúc & Mô hình dữ liệu** | Thiết kế mô hình 2 tầng Sản phẩm – Biến thể (`Product` / `ProductVariant`), máy trạng thái thanh toán (`PaymentStatus`), sổ cái tồn kho chỉ ghi thêm (`StockLedgerEntry`), phân quyền `OWNER`/`STAFF`. | Tham khảo cách tổ chức `src/types/index.ts`, cấu trúc Context (`AppContext`, `RoleContext`), đề xuất sơ đồ trạng thái đơn hàng. | Chốt cấu trúc thực thể, bản chụp giá (Price Snapshot), quy tắc giữ chỗ TTL 30 phút và cơ chế đưa HĐĐT ra ngoài đường găng. |
| **3. Thiết kế UI/UX cho người lớn tuổi** | Xây dựng 10 trang chức năng và 5 modal với bảng màu gỗ tự nhiên (`wood-900`, `amber-800`), chữ to, nút bấm rõ ràng, phím tắt `F1`/`F2`/`F4`. | Hỗ trợ sinh nhanh bố cục Tailwind CSS, gợi ý phân cấp trực quan cho màn hình POS, Trung tâm sự cố và Giả lập Máy nhận tiền Android. | Tinh chỉnh lại mật độ thông tin, ngôn ngữ tiếng Việt gần gũi với chủ cửa hàng (Bố/Mẹ), đảm bảo thao tác bán hàng ít bước nhất. |
| **4. Triển khai thuật toán & nghiệp vụ lõi** | Cài đặt VietQR EMVCo/Napas 247 (`vietqr.ts`), bộ tách kích thước tự nhiên (`dimensionParser.ts`), máy tính giá đặt riêng (`priceCalculator.ts`), tìm kiếm tiếng Việt không dấu (`search.ts`). | Giải thích chuẩn kỹ thuật (EMVCo TLV, CRC-16, Unicode NFD), gợi ý khung hàm TypeScript ban đầu. | Tự kiểm chứng chuẩn CRC-16, bổ sung quy tắc kích thước gỗ Việt Nam (`1m8`, `1m27`), từ điển đồng nghĩa và đối chiếu công thức giá. |
| **5. Kiểm thử & Gỡ lỗi** | Kiểm tra biên dịch `tsc -b`, lint bằng `oxlint`, đóng gói `vite build` và chạy các kịch bản nghiệm thu `TC-01`, `TC-02`, `TC-04`, `TC-07`, `TC-13`, `TC-14`, `TC-17`. | Hỗ trợ giải thích thông báo lỗi TypeScript/Vite/Tailwind, gợi ý danh sách ca kiểm thử biên. | Trực tiếp thực thi từng kịch bản trên trình duyệt, quét mã VietQR bằng app ngân hàng và xác nhận kết quả thực tế. |
| **6. Tài liệu hóa** | Hoàn thiện `README.md`, báo cáo kỹ thuật và kịch bản trình diễn (demo). | Hỗ trợ biên tập câu chữ, chuẩn hóa định dạng Markdown và bảng tổng hợp phân hệ. | Kiểm tra tính nhất quán giữa tài liệu, mã nguồn và các kịch bản kiểm thử đã chạy. |

---

## 3. Phân tích các tình huống ứng dụng AI tiêu biểu trong dự án

### 3.1. Cài đặt sinh mã VietQR cục bộ chuẩn EMVCo / Napas 247 (`src/utils/vietqr.ts`)
- **Nhu cầu kỹ thuật:** Để tránh kẹt thanh toán khi mất mạng hoặc phụ thuộc dịch vụ bên thứ ba, hệ thống cần tự sinh chuỗi VietQR động ngay trên thiết bị theo định dạng **Tag–Length–Value (TLV)** của Napas 247 và mã kiểm tra **CRC-16/CCITT-FALSE**.
- **Cách AI hỗ trợ:** AI hỗ trợ tóm tắt thứ tự các thẻ EMVCo (`00`, `01`, `38` với định danh `A000000727` và `QRIBFTTA`, `53` = `704`, `54`, `58` = `VN`, `62`, `63`) và phác thảo hàm `calculateCRC16`.
- **Kiểm duyệt của nhóm:** AI thường dễ nhầm giữa các biến thể CRC-16 (CCITT-FALSE, XMODEM, MODBUS) hoặc xử lý sai dấu tiếng Việt trong Tag `62`. Nhóm đã trực tiếp kiểm tra đa thức `0x1021` với giá trị khởi tạo `0xFFFF`, đối chiếu vector chuẩn `"123456789" => 29B1`, chuẩn hóa chuỗi memo sang ASCII in hoa không dấu và thực hiện quét thử mã QR bằng ứng dụng ngân hàng theo kịch bản **TC-01**.

### 3.2. Phân tích kích thước tự nhiên và tính giá hàng đặt riêng (`src/utils/dimensionParser.ts`, `src/utils/priceCalculator.ts`)
- **Nhu cầu nghiệp vụ:** Tại cửa hàng nội thất gỗ, nhân viên và khách hàng thường nhập kích thước theo cách nói tự nhiên như `"1m8"`, `"1,8m"`, `"180"`, `"1800"`, `"1m8 x 2m"`, hoặc kích thước Lỗ Ban đồ thờ như `"1m27"` (`1270 mm`), sau đó tính giá theo 3 công thức (`BY_LENGTH`, `BY_AREA`, `BY_TIER`) nhân hệ số loại gỗ và làm tròn 1.000đ.
- **Cách AI hỗ trợ:** Gợi ý biểu thức chính quy (regex) tách chuỗi đa chiều và khung `switch-case` cho công thức tính giá kèm chuỗi diễn giải phép tính (`explanation`).
- **Kiểm duyệt của nhóm:** Nhóm phải tự thiết kế ngưỡng phân biệt đơn vị cho số trần (`<= 10` hiểu là mét, `20–400` hiểu là cm, `>= 400` hiểu là mm), kiểm tra trường hợp 2 chữ số sau chữ `m` (`1m27` → `1270 mm` thay vì bị hiểu nhầm thành `12700` hay `1027`), và xác minh độ chính xác phép tính theo **TC-13** (`1.850.000 đ/m × 1.2 × 2.4m = 5.328.000 đ`).

### 3.3. Tìm kiếm tiếng Việt không dấu và từ điển đồng nghĩa (`src/utils/search.ts`)
- **Nhu cầu nghiệp vụ:** Thợ phụ hoặc người lớn tuổi thường gõ tắt, không dấu hoặc dùng tên gọi địa phương (`"tu ao"`, `"xoan dao"`, `"mit"`, `"giuong 1m8"`).
- **Cách AI hỗ trợ:** Đề xuất hàm bỏ dấu tiếng Việt bằng `normalize('NFD')` kết hợp tách token và so khớp đa từ khóa.
- **Kiểm duyệt của nhóm:** Bảng `SYNONYM_MAP` đặc thù của cửa hàng (như ánh xạ `"tu ao"` ↔ `"tu quan ao"`, `"tho"` ↔ `"an gian"`, `"sap tho"`, `"go do"` ↔ `"go ca te"`) và ánh xạ kích thước rút gọn (`1m8` ↔ `1800`) hoàn toàn do nhóm xây dựng và kiểm thử theo kịch bản **TC-14**.

### 3.4. Xây dựng luồng nghiệp vụ phức tạp và giao diện mô phỏng (`AppContext.tsx`, `PhoneSimulatorModal.tsx`, `InvoiceQueuePage.tsx`)
- **Nhu cầu nghiệp vụ:** Minh họa trực quan cách giải quyết điểm nghẽn của phần mềm bán hàng phổ thông:
  - Giả lập điện thoại Android "Máy nhận tiền" (`NotificationListenerService`) bóc tách mã đơn `KV\d{9}`, tự động khớp tiền đúng, phân loại đơn **Lệch tiền** (`LECH_TIEN`) hoặc **Giao dịch lạ** (`SUSPICIOUS_UNKNOWN`).
  - Nút xác nhận tay có bằng chứng (`ManualConfirmModal.tsx` – FR-25) có phân quyền: Chủ cửa hàng duyệt ngay, Thợ phụ phải tạo yêu cầu chờ Chủ phê duyệt.
  - Hàng đợi Hóa đơn điện tử nằm ngoài đường găng (`InvoiceQueuePage.tsx` – FR-27), vẫn bán hàng và in phiếu nội bộ bình thường khi bật chế độ **Ngoại tuyến** (`TC-17`).
- **Cách AI hỗ trợ:** Giúp đẩy nhanh việc tạo bộ khung giao diện cho 10 màn hình và 5 modal, giảm đáng kể thời gian viết mã lặp lại (JSX, kiểu dữ liệu, bảng biểu, modal xác nhận).
- **Kiểm duyệt của nhóm:** Nhóm kiểm tra lại từng luồng chuyển trạng thái giữa các tab (`PosPage`, `OrdersPage`, `InventoryPage`, `DailyReconciliationPage`, `TroubleCenterPage`) để đảm bảo dữ liệu cập nhật nhất quán khi người dùng chuyển đổi vai trò giữa **Chủ cửa hàng** và **Thợ phụ**.

---

## 4. Quy trình kiểm soát chất lượng đầu ra từ AI (Human-in-the-Loop)

Để hạn chế sai sót khi có sự hỗ trợ của AI, Nhóm 32 áp dụng quy trình kiểm soát 4 bước:

1. **Chuẩn hóa yêu cầu đầu vào (Prompt có ngữ cảnh rõ ràng):** Chia nhỏ bài toán theo từng module/tiện ích (ví dụ tách riêng `vietqr.ts`, `dimensionParser.ts`, `priceCalculator.ts`, `search.ts` thay vì yêu cầu sinh cả hệ thống trong một lần) và nêu rõ mã yêu cầu (`FR`, `NFR`, `TC`).
2. **Đọc hiểu và đối chiếu mã nguồn (Code Review nội bộ):** Kiểm tra kiểu dữ liệu TypeScript, luồng dữ liệu qua `AppContext` và `RoleContext`, loại bỏ mã thừa và kiểm tra tính phù hợp với ngữ cảnh Việt Nam.
3. **Kiểm tra tĩnh và biên dịch:** Chạy đầy đủ bộ công cụ kiểm tra trước khi chốt phiên bản:
   - `npm run build` (`tsc -b && vite build`) để đảm bảo không còn lỗi kiểu dữ liệu và đóng gói sạch ra `dist/`.
   - `npm run lint` (`oxlint`) để rà soát lỗi cú pháp và các mẫu mã tiềm ẩn vấn đề.
4. **Kiểm thử chức năng theo kịch bản nghiệm thu:** Thực hiện thao tác trực tiếp trên trình duyệt theo bộ kịch bản `TC-01`, `TC-02`, `TC-04`, `TC-07`, `TC-13`, `TC-14`, `TC-17` (bao gồm cả thử nghiệm bật/tắt trạng thái mạng và chuyển đổi vai trò Chủ/Thợ).

---

## 5. Đánh giá mức độ hữu ích của AI trong dự án

| Khía cạnh đánh giá | Mức độ hữu ích | Nhận xét thực tế từ quá trình thực hiện dự án |
|---|---|---|
| **Tốc độ xây dựng giao diện & mã khung (Boilerplate)** | **Rất cao** | Rút ngắn đáng kể thời gian dựng 10 trang chức năng, 5 modal và hệ thống định dạng Tailwind CSS nhất quán. |
| **Tra cứu chuẩn kỹ thuật & thuật toán** | **Cao** | Nhanh chóng làm rõ cấu trúc EMVCo VietQR TLV, CRC-16, chuẩn hóa Unicode NFD và cấu hình Vite/TypeScript. |
| **Phân tích lỗi & gợi ý phương án sửa lỗi** | **Cao** | Hữu ích khi khoanh vùng lỗi kiểu dữ liệu TypeScript, lỗi hiển thị responsive hoặc xung đột trạng thái UI. |
| **Hỗ trợ biên tập & trình bày tài liệu** | **Cao** | Giúp hệ thống hóa bảng ánh xạ phân hệ – mã yêu cầu – kịch bản kiểm thử rõ ràng, mạch lạc hơn. |
| **Hiểu nghiệp vụ đặc thù cửa hàng nội thất gỗ** | **Trung bình – Thấp** | Cần con người cung cấp đầy đủ quy tắc nghề gỗ, 3 xưởng cung ứng, thói quen người lớn tuổi và tình huống thực tế tại quầy. |
| **Đảm bảo tính đúng đắn tuyệt đối của trạng thái phức tạp** | **Trung bình** | Khi mã nguồn dài (như `AppContext.tsx` hơn 700 dòng), AI dễ tạo ra lỗi tinh vi về bất biến dữ liệu (immutability) hoặc logic mô phỏng đơn giản hóa. |

---

## 6. Những hạn chế, rủi ro phát sinh và bài học kinh nghiệm

Qua quá trình rà soát kỹ mã nguồn dự án, nhóm nhận diện rõ **5 hạn chế và rủi ro thực tế** khi sử dụng AI, đồng thời ghi nhận các điểm cần tiếp tục hoàn thiện:

### 6.1. Dễ phát sinh mã mô phỏng (placeholder) không khớp với mô tả kỹ thuật cao cấp
- **Thực tế quan sát được trong dự án:** Trong đặc tả và giao diện Audit Log (`src/types/index.ts`, `README.md`), nhóm thiết kế cơ chế nhật ký bất biến nối chuỗi mã băm **SHA-256**. Tuy nhiên, khi rà soát lại hàm `logAction` trong `src/context/AppContext.tsx`, phiên bản nguyên mẫu hiện tại mới sinh chuỗi ngẫu nhiên (`Math.random().toString(36) + Date.now().toString(36)`) để minh họa hiển thị, chưa thực hiện băm SHA-256 nối tiếp với bản ghi trước đó (`prevHash`).
- **Bài học:** AI có xu hướng viết logic mô phỏng nhanh để "chạy được giao diện" trước. Kỹ sư phần mềm bắt buộc phải đọc kỹ cài đặt chi tiết thay vì chỉ nhìn vào tên biến hoặc chú thích (comment).

### 6.2. Rủi ro lỗi tinh vi về quản lý trạng thái React khi file phình to
- **Thực tế quan sát được trong dự án:** Khi `src/context/AppContext.tsx` đảm nhiệm nhiều nghiệp vụ cùng lúc (đơn hàng, giữ chỗ tồn kho, sổ cái, duyệt yêu cầu thợ, giả lập ngân hàng), xuất hiện hai rủi ro kỹ thuật điển hình của mã sinh nhanh bằng AI:
  1. Thao tác cộng/trừ trực tiếp thuộc tính lồng nhau (`v.reservedQuantity += item.quantity`) trên mảng sao chép nông (`[...prevProducts]`), có thể gây sai lệch số lượng nếu chạy trong React StrictMode (nơi hàm cập nhật state được gọi kiểm tra 2 lần).
  2. Gọi `setOrders(...)` đặt trạng thái `DA_THANH_TOAN` rồi gọi ngay `updateOrderStatus(orderId, 'DA_THANH_TOAN')` trong cùng một lượt xử lý (`confirmManualPayment` và `simulateIncomingBankTransfer`), dễ dẫn tới việc điều kiện kiểm tra `ord.paymentStatus !== 'DA_THANH_TOAN'` bị bỏ qua trong cơ chế batching của React và làm sót bước trừ kho chính thức.
- **Bài học:** Cần tách nhỏ state/reducer theo từng miền nghiệp vụ, giữ nguyên tắc cập nhật bất biến (immutable update) và viết unit test tự động cho mọi chuyển trạng thái quan trọng.

### 6.3. Hạn chế trong các chi tiết tương thích môi trường và quy định pháp lý
- **Thực tế quan sát được trong dự án:**
  - Chức năng xuất gói dữ liệu CSV cho hàng đợi hóa đơn (`exportInvoiceDataPackage` trong `src/context/AppContext.tsx`) xuất chuỗi UTF-8 nhưng chưa chèn ký tự **UTF-8 BOM (`\uFEFF`)**, có thể khiến Microsoft Excel trên Windows hiển thị lỗi font tiếng Việt nếu mở trực tiếp bằng cách nhấp đúp.
  - Các tham chiếu quy định hóa đơn điện tử/thuế suất (như số hiệu Nghị định, Thông tư, thuế suất VAT) là lĩnh vực AI rất dễ suy diễn hoặc trích dẫn chưa chính xác theo thời điểm hiệu lực.
- **Bài học:** Mọi thông tin liên quan đến pháp lý, kế toán, thuế và chuẩn ngân hàng phải được nhóm tự kiểm chứng từ văn bản chính thức, tuyệt đối không tin mặc định vào câu trả lời của AI.

### 6.4. Độ bao phủ của bộ tìm kiếm và dữ liệu biên
- **Thực tế quan sát được:** Trong `src/utils/search.ts`, ánh xạ kích thước rút gọn hiện mới liệt kê cứng một số kích thước phổ biến (`1m8`, `1m6`, `2m`, `1m27`) thay vì tái sử dụng trực tiếp hàm chuẩn hóa tổng quát trong `src/utils/dimensionParser.ts`.
- **Bài học:** AI thường giải quyết từng file độc lập nếu không được nhắc tái sử dụng module hiện có; thành viên nhóm cần chủ động tái cấu trúc (refactor) để tránh trùng lặp logic.

### 6.5. Nguy cơ phụ thuộc vào AI và giảm khả năng làm chủ hệ thống
- Nếu thành viên lạm dụng việc sinh mã hàng loạt mà không tự hiểu luồng dữ liệu, nhóm sẽ gặp khó khăn khi gỡ lỗi dây chuyền, mở rộng tính năng hoặc trả lời câu hỏi phản biện chuyên sâu về kiến trúc hệ thống.

---

## 7. Phân công trách nhiệm và Cam kết liêm chính học thuật

| Thành viên (Nhóm 32) | Trách nhiệm chính & Kiểm duyệt đầu ra AI |
|---|---|
| **Dương Văn Thắng** | Kiến trúc Frontend, quản lý trạng thái (`AppContext`, `RoleContext`), tích hợp thuật toán lõi (`vietqr.ts`, `priceCalculator.ts`, `dimensionParser.ts`), rà soát build & chất lượng mã nguồn. |
| **Dương Văn Đạt** | Phân tích nghiệp vụ cửa hàng gỗ, luồng POS – Kho 3 xưởng – Sổ nợ – Máy nhận tiền, xây dựng và đối chiếu dữ liệu mẫu (`mockData.ts`), thực thi kịch bản kiểm thử nghiệm thu. |
| **Lê Thị Ngọc Anh** | Chuẩn hóa đặc tả yêu cầu (`FR`/`NFR`/`UC`), thiết kế trải nghiệm cho người lớn tuổi (Trung tâm sự cố, Chốt ca, Hàng đợi HĐĐT), biên tập tài liệu báo cáo và đánh giá kiểm thử. |

**Cam kết của nhóm:** Nhóm 32 cam kết báo cáo trung thực mức độ sử dụng công cụ AI trong quá trình thực hiện đồ án. Toàn bộ kiến trúc, quyết định nghiệp vụ, mã nguồn nộp trong kho lưu trữ và kết quả kiểm thử đã được các thành viên trong nhóm trực tiếp kiểm tra, hiểu rõ nguyên lý hoạt động và chịu hoàn toàn trách nhiệm trước giảng viên hướng dẫn cũng như hội đồng chấm đồ án.

---

## 8. Kết luận và Định hướng hoàn thiện

Việc sử dụng AI một cách có định hướng và kiểm soát đã giúp **Nhóm 32** nâng cao đáng kể hiệu suất xây dựng nguyên mẫu Frontend gồm **12 phân hệ nghiệp vụ** cho **Cửa hàng Nội thất gỗ Khanh Vân**, đặc biệt ở các khâu tra cứu chuẩn kỹ thuật (VietQR EMVCo), dựng giao diện thân thiện với người lớn tuổi và hệ thống hóa tài liệu. Tuy nhiên, thực tế triển khai cũng khẳng định rằng AI chỉ phát huy hiệu quả tích cực khi đặt dưới sự dẫn dắt nghiệp vụ và quy trình kiểm duyệt chặt chẽ của con người.

Từ các hạn chế đã phát hiện ở Mục 6, nhóm xác định các bước cải tiến ưu tiên cho phiên bản phát triển tiếp theo:
1. Tái cấu trúc `AppContext.tsx` theo hướng bất biến hoàn toàn (immutable state updates) và tách thành các custom hook/reducer độc lập cho Kho, Đơn hàng và Thanh toán.
2. Cài đặt băm **SHA-256 nối chuỗi thực tế** (Web Crypto API ở client và xác thực ở server) cho `AuditLog` thay cho chuỗi giả lập hiện tại.
3. Bổ sung **UTF-8 BOM** khi xuất CSV hóa đơn và tái sử dụng `parseSingleDimensionToMm` trong `src/utils/search.ts` để hỗ trợ mọi kích thước tự nhiên.
4. Bổ sung bộ **Unit Test tự động (Vitest)** cho các module lõi (`vietqr.ts`, `dimensionParser.ts`, `priceCalculator.ts`, `search.ts`) và nâng cấp lưu trữ từ `localStorage` lên Backend/CSDL thực tế khi triển khai vận hành tại cửa hàng.
