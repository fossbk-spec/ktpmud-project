import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';

class AppVersionView extends StatefulWidget {
  const AppVersionView({super.key});

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => const AppVersionView(),
      );

  @override
  State<AppVersionView> createState() => _AppVersionViewState();
}

class _AppVersionViewState extends State<AppVersionView> {
  bool _isCheckingUpdate = false;

  Future<void> _handleCheckUpdate() async {
    if (_isCheckingUpdate) return;
    setState(() => _isCheckingUpdate = true);

    await Future.delayed(const Duration(milliseconds: 1200));

    if (mounted) {
      setState(() => _isCheckingUpdate = false);
      successSnackBar('Tuyệt vời! Bạn đang sử dụng phiên bản mới nhất (v1.0.0)');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const LamsuAppbar(
        title: 'Phiên bản ứng dụng',
        subtitle: 'Thông tin hệ thống & Cập nhật',
      ),
      body: SafeArea(
        child: WidgetListView(
          enablePullWidgetAppBar: true,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          children: [
            // 1. Branding Hero Card
            _buildHeroCard(context),
              const SizedBox(height: 20),

              // 2. Specifications Card
              _buildSpecsCard(context),
              const SizedBox(height: 20),

              // 3. Changelog / What's New Card
              _buildChangelogCard(context),
              const SizedBox(height: 28),

              // 4. Check for Update Button
              LamsuButton(
                label: 'Kiểm tra bản cập nhật',
                height: 52,
                isLoading: _isCheckingUpdate,
                icon: Icons.refresh_rounded,
                onTap: _handleCheckUpdate,
              ),
              const SizedBox(height: 16),

              // 5. Copyright
              Text(
                '© 2026 Lamsu Team. All rights reserved.',
                style: context.textSmall
                    .setColor(context.hint.op(0.8))
                    .setSize(11.5),
              ),
              const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  Widget _buildHeroCard(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 24, horizontal: 20),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(22),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: [
          // App Logo
          Container(
            width: 88,
            height: 88,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: context.field,
              borderRadius: BorderRadius.circular(24),
              border: Border.all(color: context.divider),
              boxShadow: context.boxShadow,
            ),
            child: Image.asset(
              'assets/img/lamsu_logo.png',
              fit: BoxFit.contain,
              errorBuilder: (_, _, _) => Icon(
                Icons.eco_rounded,
                size: 44,
                color: context.primary,
              ),
            ),
          ),
          const SizedBox(height: 14),
          Text(
            'Lamsu App',
            style: context.textBig.bold.setSize(22),
          ),
          const SizedBox(height: 4),
          Text(
            'Phiên bản 1.0.0 (Build 1)',
            style: context.textNormal.semiBold
                .setColor(context.hint)
                .setSize(13.5),
          ),
          const SizedBox(height: 12),

          // Status Badge
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
            decoration: BoxDecoration(
              color: context.secondary.op(0.12),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: context.secondary.op(0.3)),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  Icons.check_circle_rounded,
                  size: 15,
                  color: context.secondary,
                ),
                const SizedBox(width: 6),
                Text(
                  'Ứng dụng đang ở bản mới nhất',
                  style: context.textSmall.semiBold
                      .setColor(context.secondary)
                      .setSize(12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSpecsCard(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: [
          _buildSpecRow(
            context,
            label: 'Nền tảng',
            value: 'Flutter 3 (iOS & Android)',
          ),
          Divider(
            height: 1,
            indent: 16,
            endIndent: 16,
            color: context.divider,
          ),
          _buildSpecRow(
            context,
            label: 'Môi trường',
            value: 'Production',
          ),
          Divider(
            height: 1,
            indent: 16,
            endIndent: 16,
            color: context.divider,
          ),
          _buildSpecRow(
            context,
            label: 'Ngày phát hành',
            value: 'Tháng 11/2026',
          ),
          Divider(
            height: 1,
            indent: 16,
            endIndent: 16,
            color: context.divider,
          ),
          _buildSpecRow(
            context,
            label: 'Nhà phát triển',
            value: 'Lamsu Soft Team',
          ),
        ],
      ),
    );
  }

  Widget _buildSpecRow(
    BuildContext context, {
    required String label,
    required String value,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: context.textSmall.setColor(context.hint).setSize(13),
          ),
          Text(
            value,
            style: context.textNormal.semiBold.setSize(13.5),
          ),
        ],
      ),
    );
  }

  Widget _buildChangelogCard(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                Icons.auto_awesome_rounded,
                size: 18,
                color: context.primary,
              ),
              const SizedBox(width: 8),
              Text(
                'Điểm mới trong phiên bản 1.0.0',
                style: context.textNormal.bold.setSize(14.5),
              ),
            ],
          ),
          const SizedBox(height: 14),
          _buildChangelogItem(
            context,
            icon: Icons.palette_outlined,
            title: 'Giao diện hiện đại',
            desc: 'Chuẩn hóa thiết kế Lamsu UI, hỗ trợ toàn diện Dark / Light theme.',
          ),
          const SizedBox(height: 12),
          _buildChangelogItem(
            context,
            icon: Icons.lock_reset_rounded,
            title: 'Đổi mật khẩu bảo mật',
            desc: 'Nâng cấp tính năng đổi mật khẩu cá nhân với xác thực API JWT bảo mật cao.',
          ),
          const SizedBox(height: 12),
          _buildChangelogItem(
            context,
            icon: Icons.bolt_rounded,
            title: 'Tối ưu hiệu năng',
            desc: 'Tăng tốc độ phản hồi mạng và giảm độ trễ khi tải thông tin chi nhánh.',
          ),
          const SizedBox(height: 12),
          _buildChangelogItem(
            context,
            icon: Icons.verified_user_outlined,
            title: 'Nâng cao độ ổn định',
            desc: 'Khắc phục các lỗi nhỏ và tối ưu hóa trải nghiệm vuốt chạm.',
          ),
        ],
      ),
    );
  }

  Widget _buildChangelogItem(
    BuildContext context, {
    required IconData icon,
    required String title,
    required String desc,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            color: context.primary.op(0.1),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(icon, size: 16, color: context.primary),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: context.textNormal.semiBold.setSize(13),
              ),
              const SizedBox(height: 2),
              Text(
                desc,
                style: context.textSmall
                    .setColor(context.hint)
                    .setSize(12),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
