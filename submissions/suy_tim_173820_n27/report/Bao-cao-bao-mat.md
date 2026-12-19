# Báo cáo bảo mật — HFCARE

**Nhóm:** 173820_n27 — HFCARE, CS-2.  
**Phiên bản tài liệu:** 1.0.  
**Ngày kiểm tra:** 08/12/2026.  
**Nhánh:** `submit/suy_tim-173820_n27`.  
**Mã nguồn được kiểm tra:** [`7581fef`](https://github.com/tnhh175/ktpmud-project/commit/7581fef7bcf12ac61a3b373d87554657558a15fa).  
**Bằng chứng dùng chung:** [kết quả kiểm thử và quét](evidence/ket-qua-kiem-thu-2026-12-08.json).  
**Tài liệu liên quan:** [Test Report](Test-Report-v1.md), [bảo mật](Bao-cao-bao-mat.md), [đánh giá AI](Danh-gia-AI.md).

## Mục lục

1. [Phạm vi và phương pháp](#1-phạm-vi-và-phương-pháp)
2. [Tài sản và kiểm soát](#2-tài-sản-và-kiểm-soát)
3. [Kết quả kiểm thử](#3-kết-quả-kiểm-thử)
4. [Quét mã và phụ thuộc](#4-quét-mã-và-phụ-thuộc)
5. [Phát hiện và rủi ro](#5-phát-hiện-và-rủi-ro)
6. [Giới hạn và kết luận](#6-giới-hạn-và-kết-luận)

## 1. Phạm vi và phương pháp

Rà mã Python, cấu hình, nội dung báo cáo bàn giao và các phép thử synthetic trên ứng dụng cục bộ. Dùng bộ tích hợp PostgreSQL của Test Report, 12 phép thử xác thực/CORS/validation bổ sung, Bandit 1.9.4 và pip-audit 2.10.1. Không tấn công hoặc thay đổi môi trường Railway.

Mỗi nhận định phân biệt **kết quả thực thi**, **rà mã/tài liệu**, **cảnh báo công cụ** và **chưa kiểm chứng**. Báo cáo không tự đổi một cảnh báo quét tĩnh thành lỗ hổng đã khai thác được.

## 2. Tài sản và kiểm soát

| Tài sản | Cơ chế thấy trong bản nộp | Phạm vi bằng chứng |
| --- | --- | --- |
| Mật khẩu | scrypt có salt ngẫu nhiên; không phải Argon2id chỉ vì tài liệu cũ ghi như vậy. | SEC01–03; test khởi tạo và đổi mật khẩu. |
| Access token | HS256, kiểm chữ ký, thời hạn; xác thực phiên ở CSDL. | SEC04–08 và E2E vòng đời phiên. |
| Refresh token | Băm khi lưu; rotation và thu hồi. | SEC09 và E2E refresh/logout. |
| Quyền hồ sơ/lượt | Vai trò, quyền hiệu lực và kiểm bác sĩ/phạm vi lượt. | E2E biên quyền và hai bác sĩ với hồ sơ mới; chưa phủ mọi endpoint. |
| Dữ liệu đầu vào | Validation Pydantic/hợp đồng, kiểm phiên bản; che đầu vào mật khẩu khi báo lỗi. | SEC12, E2E ba trạng thái và sửa dữ liệu. |
| Mật khẩu tạm | Kho mã hóa, thời hạn, khóa cấu hình; không lộ cho vai trò ngoài quyền. | Rà mã và ca E2E được chọn. |
| Kết quả/xuất dữ liệu | Snapshot, phiên bản và HMAC định danh khi xuất. | E2E xác nhận, bản sửa và xuất v2; HMAC không tự chứng minh ẩn danh tuyệt đối. |
| Nhật ký | Ghi sự kiện kiểm toán theo thao tác. | Ca E2E audit; chưa rà toàn bộ nội dung log hoặc tính bất biến ở mọi vai trò DB. |

Nguồn: [auth.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/auth.py), [permissions.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/permissions.py), [care.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/care.py), [app.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/app.py), [temporary_credentials.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/temporary_credentials.py), [hf_ai.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/hf_ai.py).

## 3. Kết quả kiểm thử

| Mã | Nội dung | Kết quả |
| --- | --- | --- |
| SEC01 | Xác minh mật khẩu đúng/sai | Đạt |
| SEC02 | Salt khác nhau cho cùng mật khẩu | Đạt |
| SEC03 | Từ chối hash không đúng định dạng | Đạt |
| SEC04 | JWT hợp lệ được xác minh | Đạt |
| SEC05 | Từ chối đổi vai trò trong payload JWT | Đạt |
| SEC06 | Từ chối JWT ký bằng khóa khác | Đạt |
| SEC07 | Từ chối token hết hạn | Đạt |
| SEC08 | Từ chối token sai định dạng | Đạt |
| SEC09 | Refresh token được chuyển thành digest | Đạt |
| SEC10 | CORS không chấp nhận origin ngoài danh sách | Đạt |
| SEC11 | API hồ sơ từ chối khi không có token | Đạt |
| SEC12 | Lỗi validation đăng nhập không trả lại dữ liệu mật khẩu | Đạt |

Các ca băm/JWT chủ yếu kiểm ở mức hàm; ca thiếu token/validation/CORS đi qua TestClient. Bộ tích hợp còn xác nhận sai mật khẩu, refresh rotation, logout, đổi mật khẩu giữ đúng phiên, vai trò, mật khẩu tạm và một số biên quyền. Xem danh sách và giới hạn trong [Test Report](Test-Report-v1.md#3-kết-quả-thực-thi).

**12/12 ca bổ sung đạt không có nghĩa đã kiểm thử bảo mật toàn diện.** Lỗi CORS INT01 vẫn tồn tại và được ghi riêng.

## 4. Quét mã và phụ thuộc

### 4.1 Bandit 1.9.4

Quét toàn thư mục `src/src` của ứng dụng, không loại test bằng `nosec`: 11.492 dòng được công cụ thống kê. Kết quả raw: **0 High, 27 Medium (B608), 1 Low (B105)**; công cụ trả exit code 1 vì có cảnh báo.

| Nhóm cảnh báo | Vị trí | Phân tích sau rà mã |
| --- | --- | --- |
| B608, 9 vị trí | `admin.py`: 240, 246, 687, 942, 1656, 1667, 2229, 2235, 2242 | Bộ lọc ghép từ mảnh SQL cố định; tham số q/ngày/trạng thái đi qua `%s`. Tên bảng ở 942 chọn từ hai hằng form_section/form_field; cột ngày chọn từ Literal hai giá trị. Chưa thấy input thô được đưa vào mảnh SQL ở các vị trí này. |
| B608, 6 vị trí | `care.py`: 28, 65, 75, 84, 289, 290 | Ghép hằng kiểm quyền, danh sách cột theo schema hoặc UPDATE/SHARE cố định; ID và chuỗi tìm đi qua tham số. |
| B608, 5 vị trí | `patients.py`: 440, 599, 779, 786, 846 | JOIN/cột tương thích schema và điều kiện cố định; ID/bộ lọc đi qua tham số. |
| B608, 5 vị trí | `visits.py`: 170, 171, 191, 192, 342 | Lọc vai trò/trạng thái và mảnh SQL cố định; các giá trị được bind qua `%s`. |
| B608, 2 vị trí | `workflow.py`: 257, 1051 | Khóa hàng chọn từ hằng; INSERT thêm cột theo sự tồn tại schema, giá trị dùng tham số. |
| B105, 1 vị trí | `auth.py`: 797 | Dương tính giả: hằng `PASSWORD_RESET_GENERIC_MESSAGE` chứa thông báo giao diện, không chứa mật khẩu. |

**Phân loại:** một dương tính giả đã xác định; 27 cảnh báo SQL chưa xác nhận là lỗ hổng sau rà nguồn tạo chuỗi. Không xóa/suppress cảnh báo trong code và không ghi “27 lỗ hổng SQL injection”. Đánh giá này chưa thay cho kiểm thử input tấn công trên từng endpoint.

### 4.2 pip-audit 2.10.1

Đã quét hai phạm vi: (1) phụ thuộc được resolve từ `requirements.txt` và (2) **18 gói runtime đã ghim đúng phiên bản trong môi trường chạy test**. Cả hai lần trả exit code 0 và không tìm thấy lỗ hổng đã biết theo nguồn tư vấn của PyPI tại ngày chạy.

Hai phạm vi không hoàn toàn giống phiên bản: ví dụ runtime dùng Starlette 1.9.0, còn resolver lấy bản mới hơn. Vì vậy báo cáo không lấy kết quả resolve mới để thay kết quả môi trường thật. Danh sách đầy đủ của cả hai được lưu trong JSON bằng chứng.

Không quét hệ điều hành, image Docker hoặc PostgreSQL; “không tìm thấy lỗ hổng đã biết” không có nghĩa không thể tồn tại lỗ hổng mới. Các gói công cụ audit cài riêng, không thay `requirements.txt` của sản phẩm.

### 4.3 Cách chạy lại

Từ `src/`, trong môi trường phân tích riêng có các công cụ đã nêu:

```powershell
python -m bandit -r src -f json -o ../report/evidence/retest-bandit.json
python -m pip_audit -r requirements.txt --format json -o ../report/evidence/retest-sca-resolved.json
```

Để lặp đúng phạm vi runtime, lấy danh sách tên/phiên bản tại `sca.runtime.dependencies` trong bằng chứng, tạo tệp requirements ghim phiên bản và chạy `pip_audit --no-deps --disable-pip -r <tệp-đã-ghim>`. Đây là danh sách dependency đã cài, không phải lockfile có hash. Quét lại sau khi đổi gói hoặc cấu hình triển khai.

## 5. Phát hiện và rủi ro

| Mã | Bằng chứng | Nhận định và việc cần xử lý | Trạng thái |
| --- | --- | --- | --- |
| SEC-01 | Báo cáo Word công khai, mục 4.5.1, có bảng mật khẩu demo. | Cần rà cách cấp tài khoản và loại thông tin xác thực còn hiệu lực khỏi tài liệu công khai. Không thử đăng nhập Railway nên chưa kết luận các mật khẩu đó hiện còn dùng được. | Mở; không chỉnh Word trong phạm vi ba báo cáo. |
| BUG-01 | INT01 trả 400 Disallowed CORS headers từ dev origin hợp lệ khi có Idempotency-Key. | Lỗi cấu hình tích hợp; không phải bằng chứng app cùng origin cũng lỗi. Cần thêm đúng header theo hợp đồng và giữ giới hạn origin. | Đã tái hiện; chưa sửa code. |
| DOC-01 | Nhánh xuất dữ liệu kiểm `HF_AI_HMAC_SECRET` và `HF_AI_KEY_VERSION`; README/Compose chưa chỉ dẫn đủ. | Cài mặc định có thể không dùng được chức năng xuất. Không đưa khóa thật vào repo; cần hướng dẫn cấp từ môi trường và kiểm lại trường hợp thiếu khóa. | Rà mã/cấu hình; chưa sửa hướng dẫn. |
| RISK-01 | `api-client.js` lưu token ở sessionStorage. | Nếu có XSS, script cùng origin có thể đọc token; chưa tái hiện XSS. Cần rà render dữ liệu tự do, CSP và phương án lưu phiên. | Rủi ro thiết kế cần đánh giá, chưa là lỗ hổng đã chứng minh. |
| RISK-02 | CI hiện tại chỉ kiểm cấu trúc và các mẫu dữ liệu nhạy cảm của bài nộp. | Không coi CI xanh là bằng chứng đã chạy pytest/SAST/SCA. Các quét trong báo cáo này là chạy cục bộ. | Giới hạn quy trình; không sửa CI. |

Không gọi việc kiểm tra HMAC định danh là mã hóa toàn bộ bệnh án hoặc ẩn danh tuyệt đối. Quyền tài khoản CSDL, TLS, dữ liệu log, mật khẩu tạm, backup và môi trường hosted phải được kiểm theo cấu hình thực tế trước sử dụng ngoài demo.

## 6. Giới hạn và kết luận

Chưa pentest đầy đủ SQLi/XSS/CSRF/IDOR, chưa đo chống brute force, chưa rà toàn bộ Git history, chưa thử backup/restore, chưa kiểm cấu hình hạ tầng Railway. Kiểm quyền hiện có mới bao phủ những ca Test Report đã nêu, không phải mọi endpoint và mọi tình huống đồng thời.

Các kiểm tra được chọn cho thấy cơ chế băm, token, phiên và biên quyền có kết quả tích cực; không có High do Bandit báo và hai phạm vi pip-audit không tìm thấy tư vấn lỗ hổng đã biết. **Vẫn có phát hiện/rủi ro mở; chưa đủ căn cứ tuyên bố hệ thống an toàn toàn diện hoặc sẵn sàng dùng bệnh án thật.** Báo cáo ghi hiện trạng, không xác nhận các lỗi đã được sửa.
