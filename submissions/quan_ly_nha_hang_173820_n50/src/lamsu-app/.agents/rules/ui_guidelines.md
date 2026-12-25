# UI Development Guidelines for Lamsu App

When creating, generating, or modifying any UI in `lamsu_app`:

1. **Follow the reference implementation**:
   - Strictly follow the pattern established in `lib/feature/information/presentation/information_view.dart`, `lib/feature/change_password/presentation/change_password_view.dart`, and documented in `README.md`.

2. **Screen Architecture**:
   - Extend `BaseView` and `BaseViewState<View, Bloc, State>`.
   - For Form / Action screens (like Login, Register, Input, Change Password): override `enableListenBuilderLoading => false` and `enableListenBuilderError => false`.
   - Never call `setState()` in BaseViewState screens (all state updates go through BLoC).
   - Use `emitEvent(...)` to dispatch events to the Bloc.
   - Use `state.<field>` to read state properties.
   - Use `bloc.<controller>` for controllers.
   - Use `viewIsLoading` for button loading indicators.

3. **Responsive Layout Structure (Use WidgetListView Instead of SingleChildScrollView)**:
   - **DO NOT USE `SingleChildScrollView`**: Always use **`WidgetListView`** (exported from `package:core_bloc/core_bloc.dart`).
   - **Form / Sticky Bottom Button Screens**:
     Wrap body in:
     `SafeArea` -> `LayoutBuilder` -> `WidgetListView(enablePullWidgetAppBar: true, padding: const EdgeInsets.symmetric(horizontal: 20))` -> `ConstrainedBox(minHeight: constraints.maxHeight)` -> `IntrinsicHeight` -> `Column(children: [...])`.
     Use `const Spacer()` inside the Column to responsively pin the action button to the bottom without causing keyboard overflow.
   - **Scrollable Content / Info Screens**:
     Use `WidgetListView(enablePullWidgetAppBar: true, padding: ..., children: [...])` or `WidgetListView.builder(...)` / `WidgetListView.separated(...)`.
   - **Why `WidgetListView`**:
     - Built-in `BouncingScrollPhysics` + `AlwaysScrollableScrollPhysics` for smooth iOS/Android native feel.
     - `enablePullWidgetAppBar: true`: Seamlessly links overscroll progress to `LamsuAppbar` / `PullProgressCubit`.
     - Built-in `onRefresh` with custom refresh indicators and haptic feedback.
     - Built-in pagination/load-more when combined with `CoreScrollController`.

4. **Lists, Tiles & Accordions (Avoid ListTile inside DecoratedBox)**:
   - **NEVER wrap `ListTile` or `ExpansionTile` inside a `Container` or `DecoratedBox` that has a background color**:
     Flutter throws an assertion error (`ListTile background color or ink splashes may be invisible`).
   - **Best practice**: Build custom collapsible cards or tiles using `Material(color: Colors.transparent)` + `InkWell` + `AnimatedCrossFade` + `AnimatedRotation`, OR use `Material(color: context.surface, borderRadius: ...)` instead of `BoxDecoration(color: context.surface)`.

5. **Box Shadows (Quy Chuẩn Đổ Bóng Tối Giản)**:
   - **TUYỆT ĐỐI KHÔNG tự viết `BoxShadow(...)` trực tiếp trong code UI**.
   - Toàn bộ app quy về đúng 1 chuẩn đổ bóng duy nhất:
     - **`context.boxShadow`**: Áp dụng cho **mọi** Card, Section Card, Container, Dialog, Popup, Tab/Chip trong toàn ứng dụng (`blurRadius: 16`, `offset: (0, 4)`).
     - **`context.boxShadowTop`**: Dành riêng cho `BottomNavigationBar` hoặc `BottomSheet` hắt lên trên (`offset: (0, -4)`).
   - Tự động thích ứng màu theo Light Mode & Dark Mode qua `context.shadow`.

6. **Colors (Theme-Aware)**:
   - NEVER hardcode static colors like `Colors.white`, `Colors.black`, or `MyColor.text` in UI elements.
   - ALWAYS use `context.<color>` from `lib/common/extension.dart` (e.g., `context.background`, `context.surface`, `context.text`, `context.hint`, `context.field`, `context.primary`, `context.secondary`, etc.) to ensure full Light Mode and Dark Mode support.

7. **Typography**:
   - Always use `context.textBig`, `context.textNormal`, `context.textSmall`.
   - Chain style modifiers: `.bold`, `.semiBold`, `.medium`, `.regular`, `.setColor(context.<color>)`, `.underline()`.

8. **Custom Design System Widgets**:
   - Scrolling & Lists: Use `WidgetListView` (`package:core_bloc/core_bloc.dart`).
   - AppBars: Use `LamsuAppbar` (`lib/widget/lamsu_appbar.dart`).
   - Inputs: Use `LamsuInput` (`lib/widget/lamsu_input.dart`).
   - Buttons: Use `LamsuButton` (`lib/widget/lamsu_button.dart`) with `isLoading: viewIsLoading`.
   - Icons: Use `LamsuIcon` (`lib/widget/lamsu_icon.dart`).

9. **Assets**:
   - Always use `MyAssets.<name>` from `lib/res/my_assets.dart`. Never hardcode raw asset path strings.
