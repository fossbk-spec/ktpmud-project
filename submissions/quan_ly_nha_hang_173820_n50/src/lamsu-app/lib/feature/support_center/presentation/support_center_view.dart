import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';

class SupportCenterView extends StatefulWidget {
  const SupportCenterView({super.key});

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => const SupportCenterView(),
      );

  @override
  State<SupportCenterView> createState() => _SupportCenterViewState();
}

class _SupportCenterViewState extends State<SupportCenterView> {
  int? _expandedFaqIndex;

  final List<Map<String, String>> _faqs = const [
    {
      'question': 'Làm thế nào để đổi mật khẩu tài khoản?',
      'answer':
          'Bạn vào Cài đặt > Tài khoản & Bảo mật > Đổi mật khẩu. Nhập mật khẩu hiện tại và mật khẩu mới với tối thiểu 6 ký tự để bảo vệ tài khoản.',
    },
    {
      'question': 'Tôi có thể cập nhật thông tin cá nhân ở đâu?',
      'answer':
          'Chạm vào Thẻ thông tin cá nhân ở đầu trang Cài đặt. Tại đây bạn có thể cập nhật Tên hiển thị, Số điện thoại và gửi yêu cầu lưu thông tin.',
    },
    {
      'question': 'Ứng dụng báo lỗi mất kết nối mạng?',
      'answer':
          'Vui lòng kiểm tra đường truyền Wi-Fi hoặc 4G/5G của thiết bị. Nếu sự cố vẫn tiếp diễn, bạn có thể liên hệ ngay hotline 1900 6868 để được trợ giúp.',
    },
    {
      'question': 'Làm sao để liên hệ quản trị viên chi nhánh?',
      'answer':
          'Bạn có thể gửi yêu cầu hỗ trợ qua email support@lamsu.vn hoặc gọi điện trực tiếp đến tổng đài để nhân viên điều phối kết nối với quản lý của bạn.',
    },
  ];

  void _copyToClipboard(String text, String label) {
    Clipboard.setData(ClipboardData(text: text));
    successSnackBar('Đã sao chép $label vào bộ nhớ tạm');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const LamsuAppbar(
        title: 'Trung tâm hỗ trợ',
        subtitle: 'Hotline, hướng dẫn & khiếu nại',
      ),
      body: SafeArea(
        child: WidgetListView(
          enablePullWidgetAppBar: true,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          children: [
              // Hero Banner Card
              _buildHeroCard(context),
              const SizedBox(height: 24),

              // Section 1: Contact Channels
              Text(
                'Kênh liên hệ trực tiếp',
                style: context.textNormal.bold.setSize(16),
              ),
              const SizedBox(height: 12),
              _buildContactCard(context),

              const SizedBox(height: 26),

              // Section 2: FAQs
              Row(
                children: [
                  Icon(
                    Icons.help_outline_rounded,
                    size: 20,
                    color: context.primary,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Câu hỏi thường gặp',
                    style: context.textNormal.bold.setSize(16),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ...List.generate(_faqs.length, (index) {
                final faq = _faqs[index];
                final isExpanded = _expandedFaqIndex == index;
                return _buildFaqItem(
                  context,
                  index: index,
                  question: faq['question']!,
                  answer: faq['answer']!,
                  isExpanded: isExpanded,
                );
              }),

              const SizedBox(height: 24),

              // Section 3: Feedback Tip Card
              _buildFeedbackCard(context),
            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }

  Widget _buildHeroCard(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: context.primaryGradient,
        borderRadius: BorderRadius.circular(22),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.white.op(0.2),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    'Hỗ trợ 24/7',
                    style: context.textSmall.bold
                        .setColor(Colors.white)
                        .setSize(11),
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  'Chúng tôi có thể giúp gì cho bạn?',
                  style: context.textNormal.bold
                      .setColor(Colors.white)
                      .setSize(17),
                ),
                const SizedBox(height: 6),
                Text(
                  'Đội ngũ chăm sóc khách hàng Lamsu luôn sẵn sàng đồng hành cùng bạn.',
                  style: context.textSmall
                      .setColor(Colors.white.op(0.9))
                      .setSize(12.5),
                ),
              ],
            ),
          ),
          const SizedBox(width: 14),
          Container(
            width: 52,
            height: 52,
            decoration: BoxDecoration(
              color: Colors.white.op(0.2),
              shape: BoxShape.circle,
            ),
            child: const Center(
              child: LamsuIcon(
                icon: MyAssets.icCall,
                size: 26,
                color: Colors.white,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildContactCard(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: [
          // Hotline
          _buildContactRow(
            context,
            icon: Icons.phone_in_talk_rounded,
            iconColor: context.primary,
            title: 'Hotline miễn phí 24/7',
            value: '1900 6868',
            actionText: 'Sao chép',
            onAction: () => _copyToClipboard('19006868', 'Hotline 1900 6868'),
          ),
          Divider(height: 1, indent: 60, endIndent: 16, color: context.divider),

          // Email
          _buildContactRow(
            context,
            icon: Icons.mail_outline_rounded,
            iconColor: context.secondary,
            title: 'Email tiếp nhận hỗ trợ',
            value: 'support@lamsu.vn',
            actionText: 'Sao chép',
            onAction: () => _copyToClipboard('support@lamsu.vn', 'Email hỗ trợ'),
          ),
          Divider(height: 1, indent: 60, endIndent: 16, color: context.divider),

          // Working hours
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            child: Row(
              children: [
                Container(
                  width: 38,
                  height: 38,
                  decoration: BoxDecoration(
                    color: context.hint.op(0.12),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    Icons.access_time_rounded,
                    size: 20,
                    color: context.hint,
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Thời gian tiếp nhận',
                        style: context.textSmall.setColor(context.hint),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '08:00 - 22:00 (Thứ 2 - Chủ Nhật)',
                        style: context.textNormal.medium.setSize(13.5),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: context.secondary.op(0.12),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    'Đang mở',
                    style: context.textSmall.semiBold
                        .setColor(context.secondary)
                        .setSize(11.5),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildContactRow(
    BuildContext context, {
    required IconData icon,
    required Color iconColor,
    required String title,
    required String value,
    required String actionText,
    required VoidCallback onAction,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: iconColor.op(0.12),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, size: 20, color: iconColor),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: context.textSmall.setColor(context.hint),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: context.textNormal.bold.setSize(14.5),
                ),
              ],
            ),
          ),
          InkWell(
            onTap: onAction,
            borderRadius: BorderRadius.circular(8),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: context.field,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: context.divider),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.copy_rounded, size: 13, color: context.primary),
                  const SizedBox(width: 4),
                  Text(
                    actionText,
                    style: context.textSmall.semiBold
                        .setColor(context.primary)
                        .setSize(11.5),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFaqItem(
    BuildContext context, {
    required int index,
    required String question,
    required String answer,
    required bool isExpanded,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
        border: Border.all(
          color: isExpanded ? context.primary.op(0.4) : context.divider.op(0.5),
        ),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: () {
            setState(() {
              _expandedFaqIndex = isExpanded ? null : index;
            });
          },
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        question,
                        style: context.textNormal.semiBold.setSize(14),
                      ),
                    ),
                    const SizedBox(width: 8),
                    AnimatedRotation(
                      turns: isExpanded ? 0.5 : 0,
                      duration: const Duration(milliseconds: 200),
                      child: Icon(
                        Icons.keyboard_arrow_down_rounded,
                        color: isExpanded ? context.primary : context.hint,
                      ),
                    ),
                  ],
                ),
                AnimatedCrossFade(
                  firstChild: const SizedBox.shrink(),
                  secondChild: Padding(
                    padding: const EdgeInsets.only(top: 12),
                    child: Text(
                      answer,
                      style: context.textSmall
                          .setColor(context.text.op(0.85))
                          .copyWith(height: 1.5)
                          .setSize(13),
                    ),
                  ),
                  crossFadeState: isExpanded
                      ? CrossFadeState.showSecond
                      : CrossFadeState.showFirst,
                  duration: const Duration(milliseconds: 200),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildFeedbackCard(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.field,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: context.divider.op(0.6)),
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: context.primary.op(0.12),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(Icons.rate_review_outlined,
                size: 20, color: context.primary),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Bạn muốn đóng góp ý kiến?',
                  style: context.textNormal.bold.setSize(13.5),
                ),
                const SizedBox(height: 2),
                Text(
                  'Mọi ý kiến đóng góp xin gửi về email feedback@lamsu.vn để giúp Lamsu hoàn thiện hơn.',
                  style: context.textSmall
                      .setColor(context.hint)
                      .setSize(12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
