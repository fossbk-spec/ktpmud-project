# Test Report v1 — HaHa Farm

**Nhóm:** `173820_n29` · **Slug:** `quan_ly_trang_trai` · **MSSV:** 202414241, 202414434, 202414422  
**Ngày kiểm thử:** 30/11/2026 · **Đợt nộp:** Tuần 13 (theo thông báo của giảng viên)  
**Phiên bản:** 2.3.2 (theo `src/package.json` trong gói nộp tuần 12).  
**Demo:** https://ha-ha-farm.hahafarm29.workers.dev/

## 1. Mục tiêu và phạm vi

Kiểm tra các nghiệp vụ quan trọng của hệ thống quản lý trang trại: đăng ký và xác thực, cách ly dữ liệu, quản lý đàn/chuồng, nhật ký cho ăn và sức khỏe, kho vật tư, phê duyệt, chấm công, chi phí và báo cáo. Kiểm tra thêm nhật ký thao tác (audit trail) và tính nhất quán của dữ liệu khi có cập nhật đồng thời.

Đối tượng kiểm thử là bản mã nguồn local đã rút gọn, được đóng gói cho PR tuần 12 (`HaHaFarm_PR_Tuan12.zip`), không phải phiên bản production đã được xác minh tại thời điểm kiểm thử. SHA-256 của ZIP đầu vào: `98ae79f54239daae6d5fc7be78850c19810216f912be90f355133fb00ebcdb97`. Không sửa mã nguồn nghiệp vụ hay sử dụng database Cloudflare thật. Toàn bộ test bổ sung dùng dữ liệu giả lập trong SQLite bộ nhớ; các tài khoản trong test chỉ phục vụ kiểm thử.

## 2. Môi trường và phương pháp

| Thành phần | Môi trường thực tế |
|---|---|
| Runtime | Node.js 22.16.0, Linux |
| Test runner | Node.js `node:test`, `node:assert/strict` |
| Coverage | Node.js V8 coverage thực nghiệm, loại trừ `*.test.mjs` |
| Integration | `node:sqlite` (SQLite in-memory), adapter mô phỏng giao diện D1 `prepare/bind/first/run/batch`; dùng SQL thật và module xác thực/nghiệp vụ thật |
| Giao diện | `farm/views.test.mjs` gồm 11 test render/kiểm tra mã; chưa cài dependency dự án |
| Phạm vi chưa kiểm tra | HTTP routes trên runtime Cloudflare, D1 thật, trình duyệt, deployment, tải đồng thời và hiệu năng |

Từ thư mục nhóm (`README.md`, `src/`, `report/`), chạy một lệnh để tái hiện các test đã đạt:

```bash
node --test src/farm/workflows.test.mjs report/integration-v1.test.mjs
```

Đo coverage bộ test nghiệp vụ:

```bash
cd src
node --test --experimental-test-coverage --test-coverage-exclude="**/*.test.mjs" farm/workflows.test.mjs
```

Kiểm tra toàn bộ bộ test gốc sau khi cài thư viện:

```bash
npx --yes pnpm@11.25.0 install --frozen-lockfile
npx --yes pnpm@11.25.0 test
npx --yes pnpm@11.25.0 typecheck
npx --yes pnpm@11.25.0 build
```

Các lệnh cài đặt/build trên là lệnh dự án, chưa xác minh lại thành công trong đợt này. Chạy `node scripts/run-local.mjs` từ `src/` để kiểm tra local sau khi cài dependency; không chạy deploy.

## 3. Tổng hợp kết quả

| Bộ kiểm thử | Số ca | Đạt | Không đạt do lỗi nghiệp vụ quan sát được | Chưa chạy |
|---|---:|---:|---:|---:|
| Nghiệp vụ gốc (`workflows.test.mjs`) | 19 | 19 | 0 | 0 |
| Tích hợp bổ sung (`integration-v1.test.mjs`) | 6 | 6 | 0 | 0 |
| Giao diện gốc (`views.test.mjs`) | 11 | 0 | Chưa xác định | 11 |
| **Tổng** | **36** | **25** | **0 trong 25 ca đã chạy** | **11** |

25/25 ca đã thực thi đạt. Không báo cáo 36/36. Khi chạy cùng hai file test gốc, Node trả về 19 pass và 1 lỗi nạp file test giao diện (`ERR_MODULE_NOT_FOUND: typescript`); lỗi này không phải một kết quả assertion giao diện. Kiểm thử E2E thực tế, build và typecheck chưa thực hiện thành công trong đợt này. Không có kết luận về toàn bộ website không còn lỗi.

## 4. Test cases nghiệp vụ (đã thực thi)

Các ca dưới đây tương ứng thứ tự test trong `src/farm/workflows.test.mjs`. Kết quả được lấy từ log thực thi, không suy diễn từ ảnh báo cáo.

| ID | Nghiệp vụ / đầu vào | Kết quả mong đợi được kiểm tra | Kết quả |
|---|---|---|---|
| U01 | Tạo trại mới; tạo hai phiên demo | Trại mới trống, các bộ dữ liệu demo độc lập | PASS |
| U02 | Đăng ký với yêu cầu bật toàn bộ dữ liệu mẫu | Trại đăng ký vẫn không chứa đàn/nhật ký mẫu (DB mock) | PASS |
| U03 | Nhập số bao hoặc lít không nguyên, kể cả nhập qua kg | Từ chối đầu vào không hợp lệ | PASS |
| U04 | Ghi cho ăn theo khoảng ngày | Tạo nhật ký mỗi ngày, cập nhật kho và chi phí đúng | PASS |
| U05 | Đổi giá kho và hiệu chỉnh nhật ký | Giá sử dụng đã duyệt được giữ ổn định | PASS |
| U06 | Nhân viên gửi nhật ký sử dụng vật tư | Chỉ tính giá/trừ kho khi chủ trại duyệt | PASS |
| U07 | Chủ trại xử lý báo cáo sức khỏe đang chờ | Không cộng hao hụt hai lần | PASS |
| U08 | Nhập đàn và chi phí mua; ghi nhận bán | Chi phí nhập tự tạo/chỉnh được, doanh thu bán nhập thủ công | PASS |
| U09 | Nhập kho và phân bổ vật tư theo đàn | Không tính trùng tiền kho hoặc vật tư sử dụng | PASS |
| U10 | Chấm công đã duyệt cho nhiều đàn | Phân bổ tiền công theo số lượng gà, dùng mức công đã lưu | PASS |
| U11 | Chấm công theo khoảng ngày có ngày đã ghi | Dùng mức công theo tháng, bỏ qua ngày trùng | PASS |
| U12 | Tổng hợp chi phí nhân công toàn trại | Nhóm theo tháng, không đếm trùng, đúng mức công | PASS |
| U13 | Chủ trại thay mức công theo tháng; nhân viên thử sửa | Đồng bộ chấm công và chặn nhân viên sửa mức công | PASS |
| U14 | Bật/tắt chấm công trên lịch | Phân biệt đúng ngày công đầy đủ và nửa ngày | PASS |
| U15 | Nhập mức công lần đầu rồi thay đổi | Bản ghi cũ giữ đúng giá trị đã chốt theo quy tắc | PASS |
| U16 | Báo cáo nhiều năm, nhiều đàn | Tổng hợp tháng và sheet từng đàn đúng | PASS |
| U17 | Bật/tắt danh mục giống mẫu | Không xóa giống đã chỉnh sửa hoặc có lịch sử | PASS |
| U18 | Đổi hướng ghim chuồng trên bản đồ | Duy trì hướng ngang/dọc | PASS |
| U19 | Chuẩn hóa dữ liệu đàn phiên bản cũ | Phân loại trống/mái ổn định, không đổi trường khác | PASS |

## 5. Test tích hợp bổ sung (đã thực thi)

Script: [`integration-v1.test.mjs`](integration-v1.test.mjs). Schema local được khởi tạo hai lần trong mỗi DB thử nghiệm để kiểm tra khả năng chạy lặp. Không truy cập hệ thống thật.

| ID | Kịch bản | Kết quả quan sát qua assertion | Kết quả |
|---|---|---|---|
| I01 | Khởi tạo schema, đăng ký, lấy danh tính từ session | Tạo trại trống; lưu mật khẩu đã băm và session | PASS |
| I02 | Đăng nhập sai/đúng, sau đó đăng xuất | Mật khẩu sai bị từ chối 401; session đúng hoạt động; đăng xuất vô hiệu session | PASS |
| I03 | Tạo hai trại, thêm chuồng ở trại A | Hai farm ID khác nhau; trại B không có chuồng của A | PASS |
| I04 | Lưu một lần rồi gửi lại revision cũ | Từ chối 409; revision đã lưu không bị ghi đè | PASS |
| I05 | Lưu nghiệp vụ thêm chuồng | Audit record được lưu cùng loại thao tác, người thực hiện, thời điểm và nội dung | PASS |
| I06 | Dữ liệu trả về nhân viên và thử sửa chuồng | Chỉ hiển thị đàn được giao, ẩn giá mua/thu chi/audit; thao tác chủ trại bị từ chối 403 | PASS |

I03 kiểm tra cách ly thông qua danh tính và service; không thay thế thử nghiệm tấn công truy cập chéo qua HTTP. I06 kiểm tra ở tầng model, không phải bài kiểm thử giao diện hoặc HTTP đầy đủ. Adapter SQLite không mô phỏng mọi đặc điểm vận hành Cloudflare D1.

## 6. Coverage

Kết quả từ `workflows.test.mjs`, loại trừ mã test; chỉ tính module được nạp bởi bộ test này.

| Module | Line % | Branch % | Function % |
|---|---:|---:|---:|
| `farm/catalog.mjs` | 100,00 | 60,00 | 50,00 |
| `farm/excel-style.mjs` | 100,00 | 100,00 | 100,00 |
| `farm/export.mjs` | 100,00 | 91,26 | 96,97 |
| `farm/finance.mjs` | 100,00 | 74,42 | 96,36 |
| `farm/flocks.mjs` | 100,00 | 70,00 | 100,00 |
| `farm/model.mjs` | 100,00 | 58,21 | 69,77 |
| `farm/operations.mjs` | 79,63 | 48,33 | 26,92 |
| `farm/reports.mjs` | 100,00 | 74,19 | 86,84 |
| `farm/service.mjs` | 20,69 | 100,00 | 0,00 |
| `farm/supplies.mjs` | 100,00 | 68,85 | 100,00 |
| `server/farm-auth.mjs` | 75,61 | 37,50 | 50,00 |
| `server/worker-auth.mjs` | 32,31 | 85,71 | 33,33 |
| **Tổng module được nạp** | **84,14** | **67,33** | **75,44** |

Coverage dòng vượt mốc tham chiếu 60% trên tập module đo; không chứng minh đạt 60% toàn bộ module cốt lõi. Một số module có nhiều biểu thức trên một dòng nên line coverage có thể cao dù nhánh chưa được thực hiện. Các module service và xác thực cần bổ sung test; sáu ca tích hợp mục 5 chưa được tính vào bảng coverage này. Không tính coverage GUI/HTTP/routes chưa được nạp.

## 7. Kịch bản E2E và kiểm tra trên máy sạch (chưa thực thi)

Bảng sau là kế hoạch xác nhận thủ công trên localhost, bằng dữ liệu giả lập; không phải kết quả đã đạt. Có thể bổ sung ảnh/log thực tế sau khi chạy.

| ID | Kịch bản | Kết quả mong đợi | Trạng thái |
|---|---|---|---|
| E01 | Giải nén/clone; làm theo README trên máy sạch; mở localhost | Cài, build, khởi tạo DB, truy cập được trong 15 phút | NOT RUN |
| E02 | Dùng thử, chỉnh dữ liệu, thoát và mở phiên demo khác | Dữ liệu mẫu khôi phục, không tác động tài khoản thật | NOT RUN |
| E03 | Đăng ký trại giả lập; đăng nhập, đăng xuất | Dữ liệu trại ban đầu trống, đăng xuất chặn truy cập trang nội bộ | NOT RUN |
| E04 | Tạo chuồng, đàn và kho; ghi nhật ký cho ăn | Dữ liệu liên kết và số tồn cập nhật đúng | NOT RUN |
| E05 | Đăng nhập nhân viên, gửi nhật ký cho ăn; chủ trại duyệt | Chờ duyệt trước khi trừ kho; không trừ hai lần | NOT RUN |
| E06 | Gửi báo cáo sức khỏe, xử lý và duyệt | Số lượng đàn thay đổi đúng một lần | NOT RUN |
| E07 | Chấm công nhân viên, duyệt, xem lương và báo cáo thu chi | Số ngày công, tiền công và tổng hợp nhất quán | NOT RUN |
| E08 | Đăng nhập hai trang trại giả lập, thử xem dữ liệu không thuộc quyền | Không rò rỉ hoặc sửa dữ liệu của trại khác | NOT RUN |
| E09 | Khởi động lại local, đăng nhập lại và kiểm tra audit | Dữ liệu đã lưu còn tồn tại; nhật ký thao tác hiển thị | NOT RUN |
| E10 | Chạy `pnpm test`, `typecheck`, `build` sau khi cài đầy đủ | Tất cả thành công; lưu log và thời gian thực tế | NOT RUN |

## 8. Audit trail, vấn đề còn tồn tại và hành động tiếp theo

- **Audit trail:** mã nguồn `farm/model.mjs` tạo record gồm action, người thực hiện, thời điểm và nội dung; giới hạn 300 record. I05 xác nhận ghi và đọc lại qua DB tạm. I06 xác nhận ẩn audit với nhân viên. Chưa kiểm chứng đầy đủ mọi thao tác, giới hạn 300 record, tính chống sửa/xóa hoặc truy cập audit qua trình duyệt.
- **T13-01 — Test giao diện chưa chạy:** lỗi thiếu package `typescript` ở môi trường rà soát. Cài dependency theo lockfile và chạy lại 11 test. Chưa xác định có lỗi GUI thực tế hay không.
- **T13-02 — E2E và clean setup chưa có minh chứng:** thực hiện E01–E10; lưu log/ảnh synthetic, đo thời gian cài đặt thực tế. Chưa xác nhận đáp ứng mốc 15 phút.
- **T13-03 — Coverage còn thiếu:** ưu tiên `farm/service.mjs`, `server/worker-auth.mjs`, `farm/operations.mjs`, test HTTP và giới hạn quyền. Đo lại theo danh sách module cốt lõi đã thống nhất.
- **T13-04 — CI nộp bài:** theo kết quả gần nhất người dùng cung cấp, slug `quan_ly_trang_trai` chưa có trong validator chung, PR #58 đã đề xuất bổ sung. Trạng thái GitHub hiện tại chưa được xác minh. Không thay đổi validator trong PR nộp bài; tiếp tục xử lý theo giảng viên.
- **Tuân thủ:** không đính kèm kết quả khảo sát thô, dữ liệu trang trại thật, tài khoản thật hoặc secret. Các tên và số liệu minh họa trong mã mẫu cần nhóm xác nhận là synthetic trước khi công khai. Không đưa báo cáo Word/slide nguyên bản chứa thông tin cá nhân vào repo.

## 9. Minh chứng và kết luận

- [Log 19 test và coverage](evidence/workflows-coverage.txt)
- [Log 6 test tích hợp](evidence/integration.txt)
- [Log 25 test chạy cùng một lệnh](evidence/combined.txt)
- [Log lỗi nạp test giao diện](evidence/full-suite-blocked.txt)
- [README hướng dẫn sử dụng](../README.md)

**Kết luận:** 25 ca đã thực thi đều đạt, bao gồm các luồng nghiệp vụ chủ yếu và một số kiểm tra tích hợp xác thực, lưu trữ, revision, phân quyền và audit. Báo cáo v1 ghi nhận kết quả hiện có; kiểm thử giao diện, E2E, build, typecheck và coverage đầy đủ vẫn là phần đang thực hiện. Không tuyên bố CI hoặc toàn bộ tiêu chí tuần 13 đã hoàn thành khi chưa có bằng chứng.
