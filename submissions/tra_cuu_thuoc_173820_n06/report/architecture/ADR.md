# Architecture Decision Records — ThamThuoc v1.1

Tổng hợp hồi cứu 16/12/2026. Các ADR dưới đây giải thích quyết định thể hiện trong sản phẩm và tài liệu, không phải biên bản họp có chữ ký hoặc Issue lịch sử. Trạng thái "áp dụng" là đã có trong mã snapshot, không bảo đảm toàn bộ thay đổi ở commit nộp cuối.

## ADR-01 — OCR cloud bằng Groq Vision, giữ OCR local tùy chọn

- **Bối cảnh:** kế hoạch ban đầu thử PaddleOCR + Ollama/Qwen. Khó nhận chính xác ảnh đơn Việt Nam nhiều bố cục, cấu hình local phức tạp; Gemini đã được thử nhưng bị giới hạn lượt gọi.
- **Quyết định:** dùng Groq Vision ở chế độ cloud để đọc ảnh; parser/quy tắc và danh mục chuẩn hóa/đối chiếu đầu ra. Giữ code PaddleOCR/local như phương án tùy chọn.
- **Lựa chọn khác:** chỉ OCR local (không phụ thuộc API ngoài nhưng khó ổn định trên môi trường triển khai); Gemini (đã thử, ràng buộc quota); cho LLM sinh luôn tương tác (loại vì không có nguồn kiểm soát).
- **Tác động:** bổ sung adapter dịch vụ, biến môi trường, timeout/cache và test mock; giảm phụ thuộc OCR nặng ở môi trường deploy. Đổi lại có latency, quota, dữ liệu ảnh truyền ra nhà cung cấp, sai sót vẫn phải kiểm tra; tập 4 ảnh có recall 69,2%.
- **Kiểm soát:** không tự tạo bản ghi tương tác từ AI; không ghi ảnh bệnh nhân thật lên cloud. Bản trước/sau được quản lý Git; chưa có biên bản phê duyệt riêng.
- **Minh chứng:** [AI usage](../../AI_USAGE.md), [README](../../README.md), [OCR service](../../src/backend/services/ocr_service.py), [Groq adapter](../../src/backend/services/groq_vision_service.py), [OCR evaluation](../evidence/ocr/OCR_Evaluation.md), [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60).

## ADR-02 — Tách danh mục thuốc và hoạt chất nhiều-nhiều; chỉ dùng liên kết đã xác minh

- **Bối cảnh:** một biệt dược có thể nhiều hoạt chất, nhiều thuốc có thể cùng hoạt chất; chỉ một FK cũ không mô tả đầy đủ.
- **Quyết định:** giữ FK active_ingredient_id cũ để tương thích và bổ sung bảng medicine_ingredients với PK ghép, nguồn và review_status. Rà soát tương tác trên hoạt chất đã xác minh, tách trạng thái ứng viên/thiếu dữ liệu.
- **Lựa chọn khác:** lưu chuỗi danh sách hoạt chất trong một cột gây khó tìm và trùng dữ liệu; xóa FK cũ ngay có nguy cơ phá tương thích.
- **Tác động:** hỗ trợ thuốc phối hợp và truy vấn tập hoạt chất; phát sinh việc đồng bộ quan hệ cũ/mới, xác minh danh mục và nợ chuẩn hóa dữ liệu tương tác theo tên.
- **Minh chứng:** [Models](../../src/backend/database/models.py), [Matching](../../src/backend/services/medicine_matching_service.py), [Interaction service](../../src/backend/services/drug_interaction_service.py), [RTM](../RTM.md), BE12–BE19.

## ADR-03 — Không đăng nhập, cách ly lịch sử theo token trình duyệt

- **Bối cảnh:** MVP cần dùng trực tiếp; lịch sử không nên gộp các người dùng chung IP. Nhu cầu tách lịch sử ảnh bao bì và đơn, gán hồ sơ.
- **Quyết định:** token ngẫu nhiên ở frontend, gửi X-Client-Token; backend kiểm tra định dạng và dùng SHA-256 làm owner_id; IP có thể ghi nhận nhưng không phải quyền truy cập. Bảng lịch sử/hồ sơ được thêm cột và index bằng migration chỉ thêm.
- **Lựa chọn khác:** IP làm chủ sở hữu (không đáng tin khi NAT/IP đổi); tài khoản đầy đủ (chưa thuộc MVP). Token chỉ là cơ chế phiên ẩn danh, không phải đăng nhập bảo mật đầy đủ.
- **Tác động:** thao tác đơn giản, cách ly truy cập trong các workflow đã test; mất token có thể mất quyền xem, không đồng bộ đa thiết bị, cần quản lý retention và bảo vệ token; FK profile_id còn kiểm soát bằng ứng dụng.
- **Minh chứng:** [Database](../../src/backend/database/database.py), [Migrations](../../src/backend/database/migrations.py), [Client](../../src/frontend/src/api/client.ts), BE03/10/20/22/29, [Security Report](../Security_AI_Evaluation.md).
