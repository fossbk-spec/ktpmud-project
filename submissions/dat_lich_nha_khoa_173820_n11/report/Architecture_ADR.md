# Thiết kế, dữ liệu và tái lập bằng chứng

[15 sơ đồ chỉnh sửa được](ktpm.drawio) · [Thiết kế trong báo cáo](Bao_Cao_Cuoi_Ky.pdf) · [OpenAPI](openapi.json)

Tab 01–04 mô tả chức năng, Use Case và DFD. Tab 05–06 mô tả C4. Tab 07 là ERD đến Phase 9. Tab 08–09 mô tả trạng thái và xử lý cạnh tranh. Tab 10–15 là trình tự các luồng nghiệp vụ.

## Quyết định thiết kế

| Mã | Quyết định và căn cứ | Hệ quả cần quản lý |
| --- | --- | --- |
| ADR01 | React, Vite và Supabase dùng chung một ứng dụng cho khách và nhân sự. | Quyền truy cập phải được kiểm tra tại máy chủ cho từng yêu cầu. |
| ADR02 | PostgreSQL giữ chỗ trong giao dịch ngay khi nhận lịch chờ. | Ngăn vượt bốn chỗ. Lịch chờ cần được xử lý kịp thời. |
| ADR03 | PWA và Web Push chuyển tin đã lưu. Cron xử lý các mốc thời gian. | Tin còn trong tài khoản khi thiết bị mất mạng hoặc từ chối Push. |
| ADR04 | Tách quyền tự xóa và xóa hộ, dùng một giao dịch xử lý dữ liệu. | Phải xử lý hết lịch mở trước khi xóa và gỡ thông tin liên hệ. |

Dùng React và Vite để dùng chung giao diện web trên máy tính và điện thoại. Supabase cung cấp Auth, PostgreSQL và RPC. Quyền truy cập nằm ở RLS và hàm máy chủ. Chỉ Edge Function được sử dụng khóa máy chủ. Đổi lại nhóm phải quản lý đồng bộ migration, mã hàm, đăng ký trình duyệt và cấu hình Webhook. Phân tích lựa chọn thay thế ở mục 4.3 của báo cáo.

## Dữ liệu và vận hành

[ERD và từ điển](Database_Design.md) · [Sơ đồ nguồn](ktpm.drawio) · [Kết quả tích hợp](evidence/postgres.txt) · [Mẫu API](API_Test_Report.md)

## Tái hiện kiểm thử

Từ thư mục src chứa package.json, dùng Node 24 và Deno 2.9.9. Các tệp trong [logs](evidence) là log cục bộ ngày 19/12, không phải log production.

```powershell
npm ci
npm run lint
npm run build
node --test tests/pwa.test.mjs
node tests/api_contract.mjs
deno test --no-lock --node-modules-dir=none --allow-env --coverage=cov supabase/functions/send-notification/index_test.ts supabase/functions/delete-account/index_test.ts
deno coverage cov --include="index.ts$"
```

Để chạy [kiểm thử tích hợp PostgreSQL](evidence/verify_db.cjs), tạo cụm PostgreSQL cục bộ dùng một lần, chỉ lắng nghe 127.0.0.1. Không trỏ vào máy có dữ liệu cần giữ. Cần tài khoản postgres có quyền tạo role và database. Cài gói Node pg 8 trong thư mục thử tách biệt, cho NODE_PATH trỏ tới node_modules của nó. Đặt N11_LOCAL_PORT theo cổng cụm thử, N11_DISPOSABLE=YES và cung cấp PGPASSWORD bằng kênh riêng của môi trường thử. Ở thư mục src chạy `node ../report/evidence/verify_db.cjs`. Test tạo database mới, dùng Auth và danh mục Cron giả, thay đồng hồ trong các ca biên, giữ nguyên cơ chế khóa SQL. Dừng và hủy cụm thử sau khi hoàn tất. Tệp [sample.sql](../src/supabase/sample.sql) là ví dụ rút gọn trên cơ sở thử rỗng.


Đối chiếu [bản nguồn đóng gói](evidence/source_manifest.txt) trước khi chạy. npm ci cài lại theo lockfile. Việc CI của kho học phần kiểm tra cấu trúc và việc nhóm tự chạy các ca kiểm thử là hai bước riêng.
