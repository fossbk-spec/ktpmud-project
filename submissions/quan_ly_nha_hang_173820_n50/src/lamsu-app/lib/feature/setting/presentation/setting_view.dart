import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/setting/presentation/setting_bloc.dart';
import 'package:lamsu_app/feature/setting/presentation/setting_state.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';

@RegisterLayout(AppRouter.setting)
class SettingView extends BaseView {
  const SettingView({super.key, super.args});

  @override
  State<SettingView> createState() => _SettingViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<SettingBloc>(),
        child: SettingView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _SettingViewState
    extends BaseViewState<SettingView, SettingBloc, SettingState> {

  @override
  Widget buildSuccessView() {
    return Scaffold(
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) => WidgetListView(
            padding: EdgeInsets.symmetric(horizontal: 20),
            children: [
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: constraints.maxHeight),
                child: IntrinsicHeight(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SizedBox(height: 30),
                      Text('Hey there,', style: context.textBig),
                      const SizedBox(height: 4),
                      Text('Settings & Profile', style: context.textBig.bold),
                      const SizedBox(height: 25),

                      // 1. Thẻ thông tin cá nhân (Profile Card)
                      _buildProfileCard(),
                      const SizedBox(height: 25),

                      // 2. Nhóm tài khoản (Account Section)
                      _buildSectionTitle('Tài khoản'),
                      _buildSectionCard(
                        children: [
                          _buildSettingTile(
                            icon: MyAssets.icProfile,
                            title: 'Thông tin cá nhân',
                            subtitle: 'Cập nhật tên, email và số điện thoại',
                            onTap: () async {
                              final updated = await pushNamed(
                                AppRouter.information,
                                arguments: state.user,
                              );
                              if (updated == true) {
                                emitEvent(GetUserSettingEvent());
                              }
                            },
                          ),
                          _buildDivider,
                          _buildSettingTile(
                            icon: MyAssets.icLock,
                            title: 'Đổi mật khẩu',
                            subtitle: 'Quản lý bảo mật & mật khẩu đăng nhập',
                            onTap: () => pushNamed(AppRouter.changePassword),
                          ),
                          _buildDivider,
                          _buildSettingTile(
                            icon: MyAssets.icBadge,
                            title: 'Vai trò & Quyền hạn',
                            subtitle: state.user?.role ?? "Không có thông tin",
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),

                      // 3. Nhóm cài đặt ứng dụng (Preferences Section)
                      _buildSectionTitle('Cài đặt ứng dụng'),
                      _buildSectionCard(
                        children: [
                          _buildSettingTile(
                            icon: Icons.notifications_none_rounded,
                            title: 'Thông báo',
                            subtitle: 'Nhận thông báo tin tức & cập nhật',
                            trailing: Switch.adaptive(
                              value: true,
                              activeThumbColor: context.primary,
                              activeTrackColor:
                              context.primary.op(0.5),
                              onChanged: (_) {},
                            ),
                          ),
                          _buildDivider,
                          _buildSettingTile(
                            icon: Icons.dark_mode_outlined,
                            title: 'Chế độ tối (Dark Theme)',
                            subtitle: 'Thay đổi giao diện',
                            trailing: Switch.adaptive(
                              value: context.isDark,
                              activeThumbColor: context.primary,
                              activeTrackColor:
                              context.primary.op(0.5),
                              onChanged: (_) {},
                            ),
                          ),
                          _buildDivider,
                          _buildSettingTile(
                            icon: Icons.language_rounded,
                            title: 'Ngôn ngữ',
                            trailing: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  'Tiếng Việt',
                                  style: context.textSmall
                                      .setColor(context.hint)
                                      .semiBold,
                                ),
                                const SizedBox(width: 4),
                                Icon(
                                  Icons.chevron_right_rounded,
                                  size: 20,
                                  color: context.hint,
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),

                      // 4. Nhóm hỗ trợ & thông tin (Support Section)
                      _buildSectionTitle('Hỗ trợ & Thông tin'),
                      _buildSectionCard(
                        children: [
                          _buildSettingTile(
                            icon: MyAssets.icCall,
                            title: 'Trung tâm hỗ trợ',
                            subtitle: 'Hotline, hướng dẫn & khiếu nại',
                            onTap: () => pushNamed(AppRouter.supportCenter),
                          ),
                          _buildDivider,
                          _buildSettingTile(
                            icon: Icons.security_outlined,
                            title: 'Chính sách & Điều khoản',
                            subtitle: 'Quy định sử dụng và bảo mật dữ liệu',
                            onTap: () => pushNamed(AppRouter.termsAndPolicies),
                          ),
                          _buildDivider,
                          _buildSettingTile(
                            icon: Icons.info_outline_rounded,
                            title: 'Phiên bản ứng dụng',
                            subtitle: 'Lamsu App v1.0.0 (Build 1)',
                            onTap: () => pushNamed(AppRouter.appVersion),
                          ),
                        ],
                      ),
                      const SizedBox(height: 30),
                      LamsuButton(
                        icon: MyAssets.icLogoutBold,
                        label: "Đăng xuất",
                        onTap: () {
                          coreDialog(
                              title: "Thông báo",
                              body: Text("Đăng xuất tài khoản?"),
                              actions: [
                                ButtonAction(title: "Hủy", onTap: back),
                                ButtonAction(title: "Đăng xuất", onTap: ()=> pushNamedAndRemoveAll(AppRouter.login)),
                              ]
                          );
                        },
                      ),
                      const SizedBox(height: 30),
                    ],
                  ),
                ),
              )
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildProfileCard() {
    return GestureDetector(
      onTap: ()=> emitEvent(GetUserSettingEvent()),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(18),
          boxShadow: context.boxShadow,
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(2.5),
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: context.primaryGradient,
              ),
              child: WidgetAvatar(
                name: state.user?.displayName,
                radius: 28,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    state.user?.displayName ?? "Không có thông tin",
                    style: context.textNormal.bold.setSize(16),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    state.user?.email ?? "Không có thông tin",
                    style: context.textSmall.setColor(context.hint),
                  ),
                  const SizedBox(height: 6),
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(
                      color: context.primary.op(0.12),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        LamsuIcon(
                          icon: MyAssets.icBadge,
                          size: 13,
                          color: context.primary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          state.user?.role ?? "__",
                          style: context.textSmall.bold
                              .setColor(context.primary)
                              .setSize(11),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: context.field,
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.edit_outlined,
                size: 18,
                color: context.primary,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 8),
      child: Text(
        title,
        style: context.textSmall.semiBold.setColor(context.hint),
      ),
    );
  }

  Widget _buildSectionCard({required List<Widget> children}) {
    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
      ),
      child: Column(children: children),
    );
  }

  Widget _buildSettingTile({
    required Object icon,
    required String title,
    String? subtitle,
    Widget? trailing,
    VoidCallback? onTap,
    Color? iconColor,
    Color? iconBackgroundColor,
  }) {
    final effectiveIconColor = iconColor ?? context.primary;
    final effectiveBgColor =
        iconBackgroundColor ?? context.primary.op(0.12);

    return InkWell(
      onTap: onTap ?? () {},
      borderRadius: BorderRadius.circular(16),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: effectiveBgColor,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Center(
                child: LamsuIcon(
                  icon: icon,
                  size: 20,
                  color: effectiveIconColor,
                ),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    title,
                    style: context.textNormal.medium,
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      subtitle,
                      style: context.textSmall.setColor(context.hint),
                    ),
                  ],
                ],
              ),
            ),
            trailing ??
                Icon(
                  Icons.chevron_right_rounded,
                  size: 20,
                  color: context.hint,
                ),
          ],
        ),
      ),
    );
  }

  Widget get _buildDivider {
    return Divider(
      height: 1,
      thickness: 1,
      indent: 70,
      endIndent: 16,
      color: context.divider,
    );
  }
}

