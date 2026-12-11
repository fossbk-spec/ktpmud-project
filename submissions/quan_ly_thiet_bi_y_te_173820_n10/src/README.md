> **Có bản mới:** xem `NANG-CAP-11-2026.md` để biết 8 thay đổi giao diện/nhân sự, API ảnh đại diện, mật khẩu cấp tạm 4 ký tự và Flyway V2 giữ dữ liệu. Nếu bạn đã cài bản cũ trên Mac, nên dùng **gói cập nhật** để không mất `.env.local` và thông tin mã hóa.

# Quản lý thiết bị – vật tư y tế | Phòng khám đa khoa Toàn Hùng

**Bản nâng cấp 11/2026 dành cho macOS, không dùng Docker**. Frontend **React + Vite**; backend **Spring Boot 3 / Java 21**; dữ liệu **PostgreSQL 16+**. Giao diện tiếng Việt tối giản, responsive (máy Mac, iPad, điện thoại). React được build vào Spring Boot JAR nên khi chạy bình thường chỉ cần **một địa chỉ**: http://localhost:8080.

> Đây là **mã nguồn có trình cài đặt tự động**, không phải ứng dụng `.app` ký số. Cần kết nối Internet lần đầu để cài thư viện nếu máy thiếu, và có thể cần mật khẩu quản trị macOS khi cài Homebrew. **Chưa nghiệm thu vận hành thực tế trên macOS/PostgreSQL**, cần kiểm thử theo `CHECKLIST.md` trước khi lưu dữ liệu thật.

## 1. Cách cài nhanh nhất trên macOS

1. Giải nén ZIP rồi mở **Terminal**.
2. Kéo thư mục dự án vào Terminal sau lệnh `cd `, nhấn Enter (hoặc `cd /duong/dan/toi/thu-muc`).
3. Chạy:

   ```bash
   bash BAT-DAU-MAC.command
   ```

4. Trình cài sẽ **kiểm tra các phần mềm đã có**. Nếu thiếu, nó cài Homebrew (nếu cần), JDK 21, Maven, Node.js 22/npm và PostgreSQL 16. Nếu bạn đã cài đủ, nó bỏ qua bước tải. PostgreSQL Homebrew sẽ được khởi động; không gỡ hoặc ghi đè dịch vụ PostgreSQL hiện có.
5. Khi được hỏi lần đầu, nhập **mã nhân viên Giám đốc**, **họ tên** và **mật khẩu mạnh** (ít nhất 12 ký tự). Mật khẩu không hiện lên màn hình. Không có tài khoản demo.
6. Script tự tạo database `toanhung_medical_local` và tài khoản PostgreSQL riêng `toanhung_local_app` với mật khẩu ngẫu nhiên; build React, chạy test Java và đóng gói JAR, sau đó **tự chạy server và mở trình duyệt**.
7. Đăng nhập tại **http://localhost:8080** bằng tài khoản Giám đốc bạn đã tạo và **đổi mật khẩu ngay**.

Nhấn **Ctrl+C** ở Terminal để dừng server. Lần sau chạy `bash CHAY-MAC.command` hoặc `bash BAT-DAU-MAC.command`. Nếu cần build lại sau khi sửa source, chạy `bash CAI-DAT-MAC.command` rồi `bash CHAY-MAC.command`.

**Người dùng muốn nhấp đúp:** Có thể mở các file `.command` bằng Terminal (nếu macOS cho phép). Cách `bash ...` ở trên ổn định hơn, đặc biệt với file ZIP tải từ Internet bị macOS chặn (Gatekeeper).

### Các script đi kèm

| Script | Tác dụng |
|---|---|
| `BAT-DAU-MAC.command` | Một lệnh cho cả lần đầu cài đặt lẫn những lần chạy sau |
| `CAI-DAT-MAC.command` | Bổ sung công cụ thiếu, cấu hình, build lại khi sửa source; **giữ dữ liệu cũ** |
| `CHAY-MAC.command` | Khởi động, tự gọi cài đặt nếu chưa có bản build |
| `XOA-MAT-KHAU-KHOI-TAO-MAC.command` | Xóa thủ công thông tin khởi tạo (thường đã tự xóa sau khi lần đầu chạy thành công) |
| `SAO-LUU-MAC.command` | Sao lưu database, tệp đính kèm và file cấu hình vào gói riêng tư |
| `PHAT-TRIEN-MAC.command` | Mở Vite để chỉnh sửa React (chạy riêng ở 5173) |
| `KIEM-TRA-MAC.command` | Kiểm tra công cụ và tình trạng server mà không hiện mật khẩu |

## 2. Các phần mềm và quyền truy cập

- Hỗ trợ macOS **Apple Silicon (M1/M2/M3/M4...) hoặc Intel**. Homebrew mặc định `/opt/homebrew` trên Apple Silicon, `/usr/local` trên Intel. macOS cũ không còn được Homebrew hỗ trợ có thể phải cài thủ công.
- Script sẽ dùng công cụ **có sẵn đúng phiên bản**; chỉ gọi `brew install` khi phát hiện thiếu. JDK 21 của Homebrew được ưu tiên trong **tiến trình chạy**, không sửa toàn bộ JAVA_HOME của máy.
- PostgreSQL dùng `localhost:5432` và database riêng `toanhung_medical_local`. Nếu máy có server PostgreSQL tương thích thì dùng lại **server** đó; không tự thay thế server/port khác. Nếu đã có database trùng tên **nhưng thiếu `.env.local`**, script từ chối tiếp tục để bảo vệ dữ liệu và khóa giải mã CCCD (hãy khôi phục file cấu hình từ sao lưu).
- Nếu PostgreSQL hiện có yêu cầu quyền quản trị, script sẽ hỏi tài khoản và mật khẩu PostgreSQL **một lần**, không lưu mật khẩu quản trị. Chỉ mật khẩu role ứng dụng được lưu trong `.env.local`.
- Dữ liệu khi bàn giao không có phòng/nhân viên/thiết bị/vật tư mẫu. Chỉ khởi tạo một tài khoản Giám đốc thật; phải đổi mật khẩu lần đầu. Script tự xóa mật khẩu khởi tạo trên đĩa sau khi xác nhận Giám đốc đã tạo trong database và server sẵn sàng.
- Web chỉ lắng nghe **127.0.0.1** mặc định, không được truy cập từ máy khác. Muốn triển khai cho toàn phòng khám phải bổ sung cấu hình nội bộ/HTTPS, tường lửa và bảo mật trước khi mở mạng.

## 3. Các chức năng theo tài liệu gốc

- **6 vai trò**: Giám đốc, Kế toán, Trưởng phòng VTTBYT, Nhân viên VTTBYT, Kỹ thuật viên, Nhân viên phòng khám. Kiểm quyền API phía backend.
- **Nhân sự**: mã nhân viên duy nhất, khóa tài khoản nhưng giữ lịch sử, CCCD mã hóa và chỉ Giám đốc xem, phê duyệt tuyển/nghỉ, phòng/ca chính và điều chuyển hỗ trợ tạm thời có thời hạn.
- **Thiết bị**: mỗi chiếc có mã riêng, hãng/model/serial, vị trí, chứng từ/đối chiếu Kế toán, điều chuyển, lịch sử, tài liệu, ngừng sử dụng.
- **Vật tư**: mặt hàng, đơn vị, lô, hạn dùng, tồn từng vị trí, nhập mới/tồn đầu, sử dụng theo ca/lô, đối chiếu số lượng cuối ca.
- **Cấp phát**: yêu cầu → VTTBYT đề xuất lô/số lượng → Trưởng phòng duyệt → thực xuất → phòng xác nhận thực nhận. Lưu cả 5 số lượng độc lập và số chờ nhận ở vị trí quá độ `TRANSIT`.
- **Báo hỏng/sửa chữa**: đánh dấu khẩn, đánh giá, duyệt, giao kỹ thuật, cập nhật kết quả và phòng xác nhận; lưu sự kiện sửa chữa.
- **Bảo dưỡng/kiểm định**: hạn/chu kỳ theo từng thiết bị, phân công, thực hiện và lịch sử.
- **Ca sử dụng**: chỉ sửa trong ca còn mở; sau khi hết ca phải xin phép Trưởng phòng VTTBYT; lưu cũ/mới, người yêu cầu/phê duyệt.
- **Báo cáo**: danh mục, tồn kho, sử dụng, bảo trì, nhật ký, xuất Excel theo quyền; không đưa CCCD/chi phí vào bản xuất của người không có quyền.

Không quản lý bệnh án, lịch khám, đơn thuốc, chẩn đoán hoặc điều trị bệnh nhân.

### Thứ tự đưa phòng khám vào sử dụng

1. Giám đốc đăng nhập, đổi mật khẩu, tạo Kế toán và Trưởng phòng VTTBYT.
2. Trưởng phòng VTTBYT tạo phòng, ca, đề nghị tuyển; Giám đốc duyệt; sau đó cấp tài khoản cho các vị trí khác và phân công.
3. Kế toán xác nhận chứng từ/số lượng; VTTBYT nhập thiết bị, vật tư/lô tồn đầu hoặc nhập mới.
4. Nhân viên phòng ghi sử dụng theo ca, yêu cầu cấp vật tư/báo hỏng; các vai trò duyệt/giao/nhận theo quy trình.

## 4. Chỉnh sửa và chạy chế độ lập trình

Sau khi `BAT-DAU-MAC.command` thành công, mặc định ứng dụng có địa chỉ duy nhất **http://localhost:8080**. Để sửa giao diện với Hot Module Reload (HMR), mở **hai Terminal**:

```bash
# Terminal 1: chạy Spring Boot ở cổng 8080
bash CHAY-MAC.command

# Terminal 2: chạy React ở cổng 5173, có proxy /api về Spring Boot
bash PHAT-TRIEN-MAC.command
```

Khi sửa backend hoặc cần bản deploy mới, chạy lại `bash CAI-DAT-MAC.command` để build JAR rồi khởi động lại.

Cấu trúc:

```text
BAT-DAU-MAC.command            Cài + chạy bằng một lệnh
CAI-DAT-MAC.command / CHAY-MAC.command
scripts/                       Cài công cụ, cấu hình CSDL, build, chạy
frontend/                      React, Vite, CSS responsive
backend/                       Spring Boot API, Flyway, kiểm soát quyền
backend/src/main/resources/db/migration/V1__schema.sql + V2__staff_avatars.sql
backend/src/test/              Unit tests Java
.env.local                     Tài khoản DB và các khóa (tự tạo, tuyệt đối không commit)
data/secure-uploads/           Tệp đính kèm thật
backups/                       Bản sao lưu (nên cất ở nơi được mã hóa)
docs/                          Yêu cầu gốc
CHECKLIST.md                   Kiểm thử nghiệp vụ
REQUIREMENTS.md                Đối chiếu từng yêu cầu
```

## 5. Sao lưu dữ liệu, xử lý lỗi và lưu ý vận hành

- **Phải sao lưu đủ 3 phần cùng nhau:** PostgreSQL `toanhung_medical_local`, thư mục `data/secure-uploads`, file `.env.local` (chứa khóa giải mã CCCD). Mất khóa `IDENTITY_KEY` thì dữ liệu CCCD đã mã hóa không thể khôi phục bằng backup DB đơn thuần.
- Có thể chạy `bash SAO-LUU-MAC.command` để tạo bản sao, sau đó chuyển gói sao lưu vào ổ đĩa/thư mục được mã hóa. Script không tự gửi backup lên Internet.
- **Không xóa** `.env.local`, `data/`, database hoặc bản sao lưu khi cập nhật mã nguồn.
- Nếu gặp lỗi `brew`, kiểm tra Internet và phiên bản macOS; nếu gặp lỗi `Connection refused`, kiểm tra PostgreSQL `brew services list`; nếu lỗi cổng 8080, đóng dịch vụ khác đang dùng cổng đó.
- Nếu ứng dụng chưa hiện trang web, kiểm tra thông báo lỗi **Spring Boot** trong Terminal; nếu `npm`/`mvn` tải thư viện thất bại, chạy lại script sau khi mạng ổn định. Script không xóa data khi tải thất bại.
- Mật khẩu và CCCD **không** được ghi nhật ký thao tác. Tệp đính kèm có kiểm tra quyền truy cập. Chưa tích hợp antivirus, TLS/reverse-proxy cho truy cập nhiều máy, giám sát, kiểm thử tải, hay kiểm thử tích hợp trên macOS thật.

## 6. Tài liệu kiểm thử

Xem `CHECKLIST.md` để kiểm thử đầy đủ trước khi dùng thật. Bộ mã nguồn đã có kiểm soát quyền và các nghiệp vụ tương ứng tài liệu nhưng cần **build và chạy test end-to-end với PostgreSQL trên máy của bạn** để xác nhận triển khai thực tế.

## Cập nhật nhỏ: nút mắt hiện/ẩn mật khẩu

Các ô mật khẩu trên trang đăng nhập, đổi mật khẩu lần đầu, đổi mật khẩu cá nhân, tạo nhân viên và đặt lại mật khẩu nhân viên đều có nút **hình con mắt**. Nhấn một lần để hiện, nhấn lần nữa để ẩn. Đây chỉ là hiển thị trên giao diện, không thay đổi cơ chế xác thực.

Nếu bạn đang dùng thư mục dự án trước đó, **không xóa hay cài lại database**. Dùng gói vá `toan-hung-macos-cap-nhat-con-mat.zip` để chép những file giao diện đã sửa vào dự án, rồi chạy lại `bash CAI-DAT-MAC.command` và `bash CHAY-MAC.command` (đóng phiên server cũ trước khi chạy lại). File `.env.local`, dữ liệu PostgreSQL và `data/` phải được giữ nguyên.

## 7. Cập nhật từ phiên bản trước (không xóa dữ liệu)

Nếu đã chạy hệ thống, nên sao lưu bằng `bash SAO-LUU-MAC.command`, tắt server cũ bằng `Ctrl+C`, rồi sử dụng **gói vá nâng cấp** nằm bên ngoài thư mục dự án:

```bash
bash CAP-NHAT-HE-THONG-MAC.command
```

Script vá tìm thư mục `toan-hung-medical-macos` ở cùng cấp, sao lưu các file mã nguồn bị thay vào `backups/source-before-upgrade-*`, copy source mới và chạy lại `CAI-DAT-MAC.command`. **Không đụng đến `.env.local` và PostgreSQL**. Nếu bản cài ở chỗ khác, script sẽ hỏi đường dẫn. Bản ZIP mã nguồn đầy đủ dành cho cài mới hoặc tham khảo source.


---

## Phiên bản sửa đổi 23/11/2026

Xem [`SUA-DOI-11-2026.md`](SUA-DOI-11-2026.md) để đọc các thay đổi theo tài liệu `sủa đổi.docx`, cách nâng cấp giữ database cũ và checklist kiểm thử.

## Bản cập nhật 24/11/2026

Cập nhật màn hình Vật tư y tế theo ngày, bộ lọc phòng/ca, trạng thái và hành động, thông tin giới tính nhân viên, cùng hướng dẫn nghiệp vụ Word. Chi tiết tại `CAP-NHAT-24-11-2026.md` và `docs/HUONG-DAN-VAT-TU-CHUNG-TU.docx`. Khi nâng cấp trên Mac đang hoạt động hãy dùng gói vá riêng và sao lưu dữ liệu; không giải nén đè nguyên dự án.
