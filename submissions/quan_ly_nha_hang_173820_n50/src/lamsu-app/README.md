# 🍜 Lamsu App — Hệ Thống Quản Lý Chuỗi Nhà Hàng & Gọi Món Tại Bàn

**Lamsu App** là ứng dụng Flutter đa nền tảng (Android / iOS / Web) phục vụ quản trị chuỗi nhà hàng, vận hành chi nhánh theo thời gian thực và gọi món trực tiếp trên máy tính bảng / trình duyệt đặt tại bàn.

## 📑 Mục Lục
- [🚀 Hướng Dẫn Cài Đặt & Chạy Ứng Dụng](#-hướng-dẫn-cài-đặt--chạy-ứng-dụng)
- [📱 Hướng Dẫn Sử Dụng Ứng Dụng](#-hướng-dẫn-sử-dụng-ứng-dụng)
- [🎨 Quy Chuẩn Thiết Kế Giao Diện (UI Rules)](#-lamsu-app---quy-chuẩn-thiết-kế-giao-diện-ui-rules)

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Ứng Dụng

### 1. Yêu cầu môi trường
- **Flutter SDK** (Dart SDK `^3.11.5`)
- **Android Studio / Android SDK** (nếu chạy trên điện thoại Android / Emulator) hoặc **Google Chrome** (nếu chạy bản Web)
- **Node.js** (khuyến nghị LTS v18+) và **MongoDB** (chạy mặc định tại `mongodb://127.0.0.1:27017/lamsudatabase`) để khởi chạy backend `lamsu-server`

### 2. Khởi chạy Backend (`lamsu-server`)
Đảm bảo dịch vụ **MongoDB** đang chạy trên máy, sau đó mở terminal:

```powershell
cd C:\lamsu\lamsu-server
npm install
npm start
```

- Server mặc định lắng nghe ở cổng **`3000`** (`http://localhost:3000` và địa chỉ IP mạng LAN `http://<IP_MAY_TINH>:3000`).
- Tài liệu API Swagger UI: `http://localhost:3000/docs`.

### 3. Cấu hình địa chỉ Server cho Flutter App
Mở file [`lib/res/my_k.dart`](lib/res/my_k.dart) và cập nhật `baseUrl` trỏ đúng tới IP mạng LAN của máy tính đang chạy `lamsu-server`:

```dart
class MyK {
  static const String baseUrl = 'http://<IP_LAN_CUA_BAN>:3000';
  ...
}
```

> **Lưu ý mạng LAN:**
> - Xem nhanh IP trên Windows bằng lệnh `ipconfig` (dòng `IPv4 Address`).
> - Điện thoại và máy tính chạy backend cần kết nối **cùng mạng Wi-Fi/LAN** và tường lửa Windows cho phép cổng `3000`.

### 4. Cài đặt thư viện Flutter
```powershell
cd C:\lamsu\lamsu_app
flutter pub get
```

*(Chỉ cần chạy thêm lệnh sinh code bên dưới nếu bạn có chỉnh sửa các file `@freezed`, `@injectable` hoặc `@RegisterLayout`)*:
```powershell
dart run build_runner build --delete-conflicting-outputs
```

### 5. Chạy ứng dụng trên điện thoại Android (thiết bị thật)
1. Trên điện thoại Android, bật **Developer options (Cài đặt cho người phát triển)** → bật **USB debugging (Gỡ lỗi USB)** → cắm cáp USB vào máy tính và bấm **Cho phép (Allow)**.
2. Kiểm tra thiết bị đã được nhận:
   ```powershell
   cd C:\lamsu\lamsu_app
   flutter devices
   ```
3. Chạy ứng dụng lên thiết bị:
   ```powershell
   flutter run -d <device_id>
   ```
   *(Nếu chỉ kết nối 1 thiết bị duy nhất, chỉ cần gõ `flutter run`. Muốn chạy bản mượt tối ưu: `flutter run --release -d <device_id>`).*

### 6. Chạy ứng dụng trên Web (Chrome) — Dùng làm Máy bàn (Guest Tablet)
Bạn có thể chạy song song **Điện thoại (tài khoản Manager)** ở Terminal 1 và **Web Chrome (tài khoản máy bàn Guest)** ở Terminal 2:

```powershell
cd C:\lamsu\lamsu_app
flutter run -d chrome
```

### 7. Phím tắt hữu ích trong Terminal khi chạy `flutter run`
| Phím | Chức năng |
| :--- | :--- |
| `r` | **Hot Reload** (cập nhật giao diện tức thì) |
| `R` | **Hot Restart** (khởi động lại app & BLoC từ đầu) |
| `q` | Dừng ứng dụng |

---

## 📱 Hướng Dẫn Sử Dụng Ứng Dụng

Hệ thống phân quyền theo **4 vai trò**:
- **`admin` (Quản trị viên chuỗi)**: Quản lý toàn hệ thống, chi nhánh, thực đơn, nhân sự và cấp tài khoản Manager cho từng chi nhánh.
- **`manager` (Quản lý chi nhánh)**: Quản lý sơ đồ bàn, tạo tài khoản máy bàn (Guest), đón khách/đặt bàn, theo dõi bếp KDS, xử lý thanh toán và xem doanh thu ca trực.
- **`staff` (Nhân viên)**: Phục vụ bàn và theo dõi trạng thái bàn tại chi nhánh.
- **`guest` (Máy tính bảng / Web tại bàn)**: Giao diện tự gọi món, theo dõi trạng thái món ăn và thanh toán VietQR tại bàn.

### Bước 1: Tạo tài khoản Admin đầu tiên & Đăng nhập
1. Mở app, tại màn hình **Đăng nhập** bấm **Register** để tạo tài khoản **Admin** gốc (`Username`, `Display Name`, `Email`, `Phone Number`, `Password`).
2. Quay lại màn hình **Đăng nhập**, nhập `Email` và `Password` để vào giao diện quản trị.

### Bước 2: Thao tác dành cho Admin (Quản trị chuỗi)
- **Tổng quan (Tab Home)**:
  - Chuyển đổi xem số liệu **Toàn hệ thống** hoặc lọc riêng từng **Chi nhánh**.
  - Theo dõi **Doanh thu hôm nay**, **Đang ăn** (tạm tính các bàn đang phục vụ), so sánh hiệu quả từng chi nhánh, khung giờ cao điểm, món bán chạy và cảnh báo vận hành.
- **Quản lý Chi nhánh (Tab Chi nhánh)**:
  - Bấm biểu tượng **Thêm cơ sở mới** (góc trên bên phải) để tạo chi nhánh mới (Mã CN, Tên, Địa chỉ, Hotline, Giờ mở/đóng cửa).
  - Gạt công tắc để **Mở cửa / Tạm đóng** chi nhánh.
  - **Cấp tài khoản Manager cho chi nhánh**: Trên thẻ chi nhánh chưa có quản lý, bấm nút **"Tạo quản lý"** → nhập Họ tên, Email đăng nhập, SĐT (tùy chọn) và Mật khẩu → hệ thống tự động tạo tài khoản `manager` và gán vào chi nhánh đó.
- **Quản lý Thực đơn (Menu)**: Truy cập từ Dashboard Admin để thêm/sửa/xóa món ăn, tải ảnh món, thiết lập giá gốc/giá khuyến mãi và bật/tắt trạng thái còn món.
- **Quản lý Nhân sự (Tab Staff)**: Xem danh sách nhân sự theo chi nhánh/chức vụ, tìm kiếm và thêm hoặc chỉnh sửa hồ sơ nhân viên.

### Bước 3: Thao tác dành cho Manager (Quản lý chi nhánh)
Đăng nhập bằng `Email` và `Password` do Admin cấp:

1. **Thiết lập bàn & Tạo tài khoản máy bàn (Tab Bàn ăn)**:
   - Bấm nút **`+`** trên thanh tiêu đề để thêm bàn mới (số bàn, sức chứa 2 / 4 / 6 / 8 chỗ).
   - Bấm vào từng bàn → chọn **"Tạo tài khoản máy bàn (Guest)"** → nhập mật khẩu (ứng dụng gợi ý sẵn `username` dạng `table_01` và tên hiển thị `Tablet Bàn 01`).
2. **Đón khách & Xếp bàn / Đặt bàn trước**:
   - **Đón khách ngay**: Bấm banner **"Đón khách & Xếp bàn"** (hoặc bấm vào bàn trống → **Đón khách ngay**), nhập tên khách, số lượng khách và chọn bàn. Máy bàn (Guest) của bàn đó sẽ tự động chuyển từ màn hình chờ sang giao diện gọi món sau vài giây.
   - **Đặt trước bàn**: Chọn bàn trống → **Đặt trước bàn** để lưu giờ hẹn và thông tin khách; khi khách đến bấm **Khách đã đến (Nhận bàn ngay)**.
3. **Theo dõi món khách gọi & Điều phối Bếp KDS**:
   - Khi khách bấm gọi món trên máy bàn, màn hình **Bàn ăn** tự động đồng bộ mỗi **5 giây** (hiện thanh tổng **"Đang ăn tại quán"** và số tiền ngay trên từng thẻ bàn `Đang ăn • xxx đ`), màn hình **Home** tự đồng bộ mỗi **6 giây** (hiện badge **`Đang ăn: xxx đ`**).
   - **Xem chi tiết đơn của 1 bàn**: Chạm vào bàn đang có khách → bấm vào khung **Đơn #ORD...** hoặc nút **"Xem món đã gọi & Thanh toán"** để xem từng món (số lượng, ghi chú, thành tiền, trạng thái) và bấm cập nhật nhanh: **Nhận nấu → Món xong → Đã lên bàn** (hoặc **Hủy**).
   - **Xem toàn bộ món đang chờ của cả quán**: Tại tab **Home**, bấm **"Tiến độ bếp KDS"** để xem danh sách món của tất cả các bàn theo thứ tự gọi trước nấu trước (FIFO) và bấm chuyển trạng thái trực tiếp.
4. **Thanh toán & Ghi nhận Doanh thu**:
   - Mở chi tiết đơn của bàn → chọn phương thức thanh toán (**Tiền mặt / Chuyển khoản / Thẻ**) → bấm **"Thanh toán & Giải phóng bàn"** (hoặc khách tự xác nhận thanh toán trên máy bàn).
   - Sau khi thanh toán: bàn tự chuyển về **Trống**, tiền ở mục **Đang ăn** tự động trừ đi và cộng thẳng vào **Doanh thu hôm nay** (+1 **Đơn hoàn tất**).

### Bước 4: Thao tác dành cho Máy bàn (Guest Tablet / Web)
1. Mở ứng dụng trên máy tính bảng hoặc trình duyệt Chrome (`flutter run -d chrome`), đăng nhập bằng **`username`** (vd: `table_01`) và **`password`** do Manager tạo.
2. **Khi bàn chưa có khách**: Màn hình hiển thị giao diện chờ chào mừng.
3. **Khi Manager xếp khách vào bàn**: Màn hình tự động mở thực đơn kèm lời chào theo tên khách.
4. **Tab 1 — Gọi món ăn**: Chọn danh mục/tìm kiếm món, tăng giảm số lượng, thêm ghi chú (vd: *Không cay*) và bấm **Gọi món**. Khách có thể gọi thêm nhiều lần trong bữa ăn, hệ thống tự động cộng dồn vào đơn hiện tại.
5. **Tab 2 — Bữa ăn & Thanh toán**: Theo dõi tiến độ từng món theo thời gian thực (*Chờ bếp nhận → Đang chế biến → Sẵn sàng lên món → Đã lên bàn*), xem tổng tiền, quét mã **VietQR** và bấm **Xác nhận đã thanh toán** để hoàn tất bữa ăn.

### Bước 5: Cài đặt & Quản lý tài khoản cá nhân (Tab Setting)
- Cập nhật **Thông tin cá nhân**, **Đổi mật khẩu**, kiểm tra **Vai trò & Quyền hạn**, xem **Trung tâm hỗ trợ**, **Chính sách & Điều khoản**, **Phiên bản ứng dụng** hoặc **Đăng xuất**.

---

# 🎨 Lamsu App - Quy Chuẩn Thiết Kế Giao Diện (UI Rules)

Tài liệu này quy định các chuẩn mực bắt buộc khi triển khai và xây dựng giao diện (UI) trong toàn bộ dự án `lamsu_app`. Tất cả các màn hình mới phải tuân thủ chuẩn kiến trúc và phong cách đã được thiết lập mẫu tại [`InformationView`](lib/feature/information/presentation/information_view.dart) và [`ChangePasswordView`](lib/feature/change_password/presentation/change_password_view.dart).

---

## 📌 1. Cấu Trúc Màn Hình Chuẩn (Screen Architecture)

Mọi màn hình giao diện đều phải kế thừa từ **`BaseView`** và **`BaseViewState`** trong `core_bloc`.

```dart
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/<feature_name>/presentation/<feature_name>_bloc.dart';
import 'package:lamsu_app/feature/<feature_name>/presentation/<feature_name>_state.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';

class MyFeatureView extends BaseView {
  const MyFeatureView({super.key});

  @override
  State<MyFeatureView> createState() => _MyFeatureViewState();

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => BlocProvider(
          create: (_) => getIt<MyFeatureBloc>(),
          child: const MyFeatureView(),
        ),
      );
}

class _MyFeatureViewState extends BaseViewState<MyFeatureView, MyFeatureBloc, MyFeatureState> {
  // Đối với màn hình dạng Form/Action (như Login, Register, Change Password...):
  // Tắt loading & error toàn màn hình để tránh làm biến mất form
  @override
  bool get enableListenBuilderLoading => false;

  @override
  bool get enableListenBuilderError => false;

  @override
  Widget buildSuccessView() {
    return Scaffold(
      backgroundColor: context.background,
      appBar: const LamsuAppbar(
        title: 'Tiêu đề trang',
        subtitle: 'Mô tả phụ hoặc ngữ cảnh',
      ),
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) => WidgetListView(
            enablePullWidgetAppBar: true,
            padding: const EdgeInsets.symmetric(horizontal: 20),
            children: [
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: constraints.maxHeight),
                child: IntrinsicHeight(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // 1. Nội dung form hoặc các input...
                      const SizedBox(height: 20),

                      // 2. Tự động đẩy nút bấm xuống đáy
                      const Spacer(),
                      const SizedBox(height: 30),

                      // 3. Nút hành động chính
                      LamsuButton(
                        label: 'Xác nhận',
                        isLoading: viewIsLoading,
                        onTap: () => emitEvent(SubmitFeatureEvent()),
                      ),
                      const SizedBox(height: 25),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
```

### ⚠️ Quy tắc kiến trúc bắt buộc:
1. **Không sử dụng `setState`**: `setState` bị vô hiệu hóa trong `BaseViewState`. Mọi cập nhật UI phải thông qua **BLoC** (`emitEvent(...)` và đọc từ `state`).
2. **Tuyệt đối KHÔNG dùng `SingleChildScrollView`**: Luôn sử dụng **`WidgetListView`** (từ `core_bloc`).
3. **Khung cuộn chống tràn (Anti-Overflow Pattern)**:
   - Sử dụng bộ khung: `LayoutBuilder` ➔ `WidgetListView(enablePullWidgetAppBar: true, padding: ...)` ➔ `ConstrainedBox(minHeight: constraints.maxHeight)` ➔ `IntrinsicHeight`.
   - Kết hợp `const Spacer()` để đẩy các nút hành động (Button, Footer) xuống đáy màn hình một cách linh hoạt mà không bị overflow khi bàn phím mở lên.
4. **Padding ngang chuẩn**: Toàn bộ nội dung màn hình sử dụng `EdgeInsets.symmetric(horizontal: 20)`.

---

## 📜 2. Sử Dụng `WidgetListView` Thay Thế `SingleChildScrollView`

`WidgetListView` (được export sẵn trong `package:core_bloc/core_bloc.dart`) là widget cuộn chuẩn của hệ thống, thay thế toàn bộ việc sử dụng `SingleChildScrollView` hoặc `ListView` thông thường.

### 🌟 Ưu điểm vượt trội của `WidgetListView`:
1. **Hiệu ứng cuộn native (BouncingScrollPhysics)**: Mặc định tích hợp `AlwaysScrollableScrollPhysics` và `BouncingScrollPhysics` cho trải nghiệm vuốt chạm mượt mà chuẩn iOS & Android.
2. **Đồng bộ với `LamsuAppbar` (`enablePullWidgetAppBar: true`)**: Tự động đo khoảng cách kéo tràn (overscroll) và truyền trực tiếp vào `PullProgressCubit` của `LamsuAppbar` để tạo hiệu ứng co dãn header.
3. **Tích hợp sẵn Pull-To-Refresh (`onRefresh`)**: Hỗ trợ hiệu ứng kéo thả làm mới trang tùy biến, kèm rung phản hồi (HapticFeedback) khi kích hoạt.
4. **Hỗ trợ tự động phân trang (Load More)**: Khi truyền `controller: CoreScrollController`, tự động hiển thị loading spinner ở cuối danh sách khi cuộn đến đáy.

### 🛠️ Các cách sử dụng cụ thể:

#### Cách 1: Cho màn hình dạng Form / Có nút cố định dưới đáy (Anti-Overflow)
```dart
Widget buildSuccessView() {
  return Scaffold(
    appBar: const LamsuAppbar(title: 'Cập nhật thông tin'),
    body: SafeArea(
      child: LayoutBuilder(
        builder: (context, constraints) => WidgetListView(
          enablePullWidgetAppBar: true,
          padding: const EdgeInsets.symmetric(horizontal: 20),
          children: [
            ConstrainedBox(
              constraints: BoxConstraints(minHeight: constraints.maxHeight),
              child: IntrinsicHeight(
                child: Column(
                  children: [
                    // Các ô nhập liệu...
                    const Spacer(),
                    LamsuButton(label: 'Lưu thay đổi', onTap: () {}),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
```

#### Cách 2: Cho màn hình danh sách các phần tử tĩnh
```dart
WidgetListView(
  enablePullWidgetAppBar: true,
  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
  children: [
    _buildBanner(),
    const SizedBox(height: 20),
    _buildSectionCard(),
    const SizedBox(height: 20),
    _buildFooter(),
  ],
)
```

#### Cách 3: Cho danh sách động nhiều phần tử (`builder` hoặc `separated`)
```dart
// Dạng Builder thông thường:
WidgetListView.builder(
  itemCount: items.length,
  enablePullWidgetAppBar: true,
  padding: const EdgeInsets.symmetric(horizontal: 20),
  onRefresh: () async => emitEvent(RefreshEvent()),
  itemBuilder: (context, index) => ItemCard(item: items[index]),
)

// Dạng Separated có đường ngăn cách giữa các item:
WidgetListView.separated(
  itemCount: items.length,
  padding: const EdgeInsets.all(16),
  separatorBuilder: (context, index) => Divider(color: context.divider),
  itemBuilder: (context, index) => ItemCard(item: items[index]),
)
```

---

## 🎨 3. Hệ Thống Màu Sắc (Color System - Hỗ Trợ Dark / Light Mode)

> **QUY TẮC BẮT BUỘC:** Tuyệt đối không hardcode màu tĩnh (như `Colors.white`, `Colors.black`, hay `MyColor.text`) vào UI. Luôn sử dụng thông qua **`context.<màu>`** trong [`extension.dart`](lib/common/extension.dart) để tự động thích ứng với Light Mode và Dark Mode.

| Getter (`context.`) | Ý nghĩa & Vị trí sử dụng |
| :--- | :--- |
| `context.background` | Màu nền chính của màn hình (`Scaffold`) |
| `context.surface` | Màu nền của Card, BottomSheet, Dialog, Popup |
| `context.text` | Màu chữ chính (tiêu đề, nội dung chính) |
| `context.hint` | Màu chữ phụ, placeholder, gợi ý mờ |
| `context.icon` | Màu icon mặc định của hệ thống |
| `context.field` | Màu nền của các ô nhập liệu (`TextField`) |
| `context.divider` | Màu đường kẻ chia dòng, viền ngăn cách |
| `context.primary` | Màu chủ đạo (Cam `#C4694A`) |
| `context.primaryLight` | Màu chủ đạo tone sáng |
| `context.secondary` | Màu phụ (Xanh lá `#9CAF88`) |
| `context.secondaryLight` | Màu phụ tone sáng |
| `context.error` | Màu đỏ hiển thị thông báo lỗi |
| `context.shadow` | Màu đổ bóng mờ |
| `context.primaryGradient` | Dải màu gradient chính (Cam sang Cam sáng) |
| `context.secondaryGradient` | Dải màu gradient phụ (Xanh sang Xanh sáng) |
| `context.isDark` | Boolean kiểm tra màn hình đang ở chế độ Dark Mode |

---

## 🔤 4. Định Kiểu Chữ (Typography)

Tất cả `TextStyle` phải lấy từ extension `BuildContext` và kết hợp các modifier chuỗi:

### Các cấp độ kích thước:
- `context.textBig`: Kích thước lớn **20px** (Tiêu đề trang, Header).
- `context.textNormal`: Kích thước chuẩn **14px** (Nội dung thông thường, nhãn, body).
- `context.textSmall`: Kích thước nhỏ **12px** (Chú thích, liên kết phụ, error).

### Các modifier đi kèm (`StyleCustom`):
- `.bold`: Độ đậm `FontWeight.w700`.
- `.semiBold`: Độ đậm `FontWeight.w600`.
- `.medium`: Độ đậm `FontWeight.w500`.
- `.regular`: Độ đậm `FontWeight.w400`.
- `.light`: Độ đậm `FontWeight.w300`.
- `.setColor(Color)`: Thay đổi màu chữ (luôn truyền `context.<màu>`).
- `.setSize(double)`: Tuỳ chỉnh cỡ chữ riêng nếu đặc thù.
- `.underline()`: Gạch chân (dùng cho link/action như Forgot Password).

---

## 🌫️ 5. Hệ Thống Đổ Bóng Chuẩn Hóa Tối Giản (Box Shadow System)

> **QUY TẮC BẮT BUỘC:** Tuyệt đối **KHÔNG** tự viết `BoxShadow(...)` thủ công phân tán. Toàn bộ hiệu ứng đổ bóng trong ứng dụng được rút gọn tối giản về **1 chuẩn duy nhất**:

| Getter (`context.`) | Vị trí áp dụng | Thông số kỹ thuật |
| :--- | :--- | :--- |
| **`context.boxShadow`** | **Tất cả mọi nơi** (Card, Section Box, Profile Card, Hero Card, Dialog, Popup, Tab/Chip, Button). | `blurRadius: 16`, `offset: (0, 4)`, tự động đổi màu theo Theme (`context.shadow`). |
| **`context.boxShadowTop`** | Dành riêng cho `BottomNavigationBar` hoặc `BottomSheet` hắt ngược lên trên. | `blurRadius: 16`, `offset: (0, -4)`, tự động đổi màu theo Theme (`context.shadow`). |

### 💡 Ví dụ áp dụng chuẩn:
```dart
// 1. Dành cho Card, Section, Profile, Dialog (Chuẩn chung cho 99% màn hình):
Container(
  decoration: BoxDecoration(
    color: context.surface,
    borderRadius: BorderRadius.circular(16),
    boxShadow: context.boxShadow, // 👈 Đổ bóng chuẩn duy nhất
  ),
  child: ...,
)

// 2. Dành cho Tab hoặc Chip khi được chọn:
Container(
  decoration: BoxDecoration(
    color: isSelected ? context.surface : Colors.transparent,
    borderRadius: BorderRadius.circular(12),
    boxShadow: isSelected ? context.boxShadow : null,
  ),
  child: ...,
)

// 3. Dành cho BottomNavigationBar (đổ bóng ngược lên):
Container(
  decoration: BoxDecoration(
    color: context.surface,
    borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
    boxShadow: context.boxShadowTop, // 👈 Đổ bóng hắt lên trên
  ),
  child: ...,
)
```

---

## 🧩 6. Các Widget Chuẩn Dùng Chung (Component Rules)

Tất cả các màn hình phải sử dụng bộ widget tùy chỉnh trong thư mục [`lib/widget/`](lib/widget/):

### 1. `LamsuAppbar` ([`lib/widget/lamsu_appbar.dart`](lib/widget/lamsu_appbar.dart))
Appbar chuẩn của ứng dụng. Hỗ trợ tiêu đề lớn, subtitle tùy chọn, nút back bo góc tự động ẩn hiện theo ngăn xếp màn hình và liên kết overscroll với `WidgetListView`.

```dart
LamsuAppbar(
  title: 'Trung tâm hỗ trợ',
  subtitle: 'Hotline, hướng dẫn & khiếu nại', // Tùy chọn (có thể null)
)
```

### 2. `LamsuInput` ([`lib/widget/lamsu_input.dart`](lib/widget/lamsu_input.dart))
Ô nhập liệu đồng bộ với thiết kế toàn app (bo góc 14px, nền tự đổi theo theme, icon padding chuẩn).

```dart
LamsuInput(
  controller: bloc.accountController,       // Lấy từ Bloc
  errorText: state.errorUsername,           // Lấy từ State
  hintText: 'Email',                        // Chuỗi gợi ý
  prefixIcon: MyAssets.icMessage,           // Asset icon SVG/PNG
  keyboardType: TextInputType.emailAddress, // Bàn phím phù hợp
  obscureText: !state.isShowPassword,       // Ẩn/hiện mật khẩu
  suffixIcon: IconButton(                   // Icon phụ cuối ô nhập
    onPressed: () => emitEvent(ChangeHideShowPasswordLoginEvent()),
    icon: LamsuIcon(
      icon: state.isShowPassword ? MyAssets.icHide : MyAssets.icShow,
    ),
  ),
)
```

### 3. `LamsuButton` ([`lib/widget/lamsu_button.dart`](lib/widget/lamsu_button.dart))
Nút bấm hành động chính (Chiều cao chuẩn `60px` hoặc tùy chỉnh `52px`, bo tròn `30px`, hiệu ứng shadow mờ 22px, gradient cam):

```dart
LamsuButton(
  label: 'Cập nhật',
  icon: MyAssets.icLock,           // Icon trên nút (tùy chọn)
  isLoading: viewIsLoading,        // Trạng thái loading tự động hiện spinner
  onTap: () => emitEvent(SubmitEvent()),
)
```

### 4. `LamsuIcon` ([`lib/widget/lamsu_icon.dart`](lib/widget/lamsu_icon.dart))
Widget hiển thị icon dùng chung. Tự động xử lý cả 3 loại: SVG (`.svg`), Ảnh PNG (`.png`), và Flutter `IconData`.

```dart
LamsuIcon(
  icon: MyAssets.icLock,
  size: 20,
  color: context.icon,
)
```

---

## 🚫 7. Xử Lý Lỗi Thường Gặp (Troubleshooting)

### ❌ Lỗi: `ListTile background color or ink splashes may be invisible.`
```
The ListTile is wrapped in a DecoratedBox that has a background color. 
Because ListTile paints its background and ink splashes on the nearest Material ancestor, 
this DecoratedBox will hide those effects.
```

- **Nguyên nhân**: Trong Flutter, `ListTile` hoặc `ExpansionTile` vẽ hiệu ứng vệt mực (`InkSplash`) lên `Material` tổ tiên gần nhất. Khi bao bọc `ListTile` bên trong `Container(decoration: BoxDecoration(color: ...))` (tạo ra một `DecoratedBox` có màu nền), `DecoratedBox` này sẽ che mất hiệu ứng của `ListTile`, dẫn đến assertion error trong debug mode.
- **Cách khắc phục chuẩn**:
  1. **Không sử dụng `ExpansionTile` cho thẻ bo góc tùy biến**: Thay thế bằng custom card sử dụng `Material(color: Colors.transparent)` + `InkWell` + `AnimatedCrossFade` + `AnimatedRotation`.
  2. **Nếu cần ListTile với nền**: Đặt màu nền trực tiếp trên `Material` thay vì dùng `DecoratedBox`:
     ```dart
     // ĐÚNG:
     Material(
       color: context.surface,
       borderRadius: BorderRadius.circular(16),
       child: InkWell(
         borderRadius: BorderRadius.circular(16),
         onTap: () {},
         child: ...,
       ),
     )
     ```

---

## 🖼️ 8. Quản Lý Tài Nguyên & Icon (Assets)

1. Mọi đường dẫn icon/ảnh phải khai báo trong [`MyAssets`](lib/res/my_assets.dart).
2. Tuyệt đối không hardcode đường dẫn chuỗi `"assets/icon/..."` trực tiếp trong file view.

---

## 🔄 9. Tương Tác Giữa UI & BLoC

1. **Gửi sự kiện lên BLoC:** Dùng phương thức có sẵn `emitEvent(TênEvent())`:
   ```dart
   emitEvent(SubmitLoginEvent());
   ```
2. **Đọc dữ liệu hiển thị:** Dùng trực tiếp thuộc tính `state.<tên>` (vì `BaseViewState` tự động lắng nghe và cập nhật state).
3. **Truy cập controller/bloc:** Dùng `bloc.<tênController>`.
4. **Kiểm tra trạng thái tải:** Dùng getter `viewIsLoading` có sẵn trong `BaseViewState`.
