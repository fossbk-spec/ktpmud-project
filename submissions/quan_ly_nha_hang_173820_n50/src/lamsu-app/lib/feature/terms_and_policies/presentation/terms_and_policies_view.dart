import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';

class TermsAndPoliciesView extends StatefulWidget {
  const TermsAndPoliciesView({super.key});

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => const TermsAndPoliciesView(),
      );

  @override
  State<TermsAndPoliciesView> createState() => _TermsAndPoliciesViewState();
}

class _TermsAndPoliciesViewState extends State<TermsAndPoliciesView> {
  int _selectedTabIndex = 0; // 0: Điều khoản dịch vụ, 1: Chính sách bảo mật

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const LamsuAppbar(
        title: 'Chính sách & Điều khoản',
        subtitle: 'Quy định sử dụng & Bảo mật dữ liệu',
      ),
      body: SafeArea(
        child: Column(
          children: [
            const SizedBox(height: 12),

            // Segmented Switcher
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(
                  color: context.field,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: context.divider.op(0.6)),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: _buildTabButton(
                        context,
                        title: 'Điều khoản dịch vụ',
                        isSelected: _selectedTabIndex == 0,
                        onTap: () => setState(() => _selectedTabIndex = 0),
                      ),
                    ),
                    Expanded(
                      child: _buildTabButton(
                        context,
                        title: 'Chính sách bảo mật',
                        isSelected: _selectedTabIndex == 1,
                        onTap: () => setState(() => _selectedTabIndex = 1),
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 12),
            Divider(height: 1, thickness: 1, color: context.divider),

            // Content List
            Expanded(
              child: WidgetListView(
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
                children: [
                  _selectedTabIndex == 0
                      ? _buildTermsContent(context)
                      : _buildPrivacyContent(context),
                ],
              ),
            ),

            // Bottom Confirmation Button
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 16),
              child: LamsuButton(
                label: 'Tôi đã hiểu & Đồng ý',
                height: 52,
                onTap: () => Navigator.pop(context),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTabButton(
    BuildContext context, {
    required String title,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 10),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: isSelected ? context.surface : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
          boxShadow: isSelected ? context.boxShadow : null,
        ),
        child: Text(
          title,
          style: (isSelected ? context.textSmall.bold : context.textSmall.medium)
              .setColor(isSelected ? context.primary : context.hint)
              .setSize(13),
        ),
      ),
    );
  }

  Widget _buildTermsContent(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildInfoBanner(
          context,
          icon: Icons.gavel_rounded,
          title: 'Quy định sử dụng dịch vụ',
          subtitle: 'Cập nhật lần cuối: Tháng 11/2026 • Áp dụng cho tất cả tài khoản',
        ),
        const SizedBox(height: 16),
        _buildSectionBlock(
          context,
          index: '1',
          title: 'Chấp thuận các điều khoản',
          body:
              'Bằng việc tải, cài đặt hoặc sử dụng ứng dụng Lamsu, bạn thừa nhận rằng đã đọc kỹ, hiểu rõ và đồng ý chịu sự ràng buộc bởi các Điều khoản dịch vụ này. Trường hợp không đồng ý với bất kỳ nội dung nào, vui lòng ngưng sử dụng ứng dụng.',
        ),
        _buildSectionBlock(
          context,
          index: '2',
          title: 'Tài khoản & Trách nhiệm bảo mật',
          body:
              'Mỗi người dùng được cấp một tài khoản tương ứng với vai trò nhiệm vụ được phân công. Bạn có trách nhiệm bảo mật thông tin đăng nhập và mật khẩu cá nhân. Mọi hành vi thực hiện qua tài khoản của bạn sẽ được xem là do bạn thực hiện và chịu trách nhiệm hoàn toàn.',
        ),
        _buildSectionBlock(
          context,
          index: '3',
          title: 'Quy tắc sử dụng & Hành vi nghiêm cấm',
          body:
              'Người dùng cam kết:\n• Không chia sẻ tài khoản cho người ngoài tổ chức hoặc bên thứ ba trái phép.\n• Không can thiệp, dịch ngược mã nguồn hay tìm cách phá hoại hệ thống Lamsu.\n• Sử dụng dữ liệu đúng thẩm quyền và tuân thủ quy định nội bộ của doanh nghiệp.',
        ),
        _buildSectionBlock(
          context,
          index: '4',
          title: 'Giới hạn trách nhiệm & Gián đoạn dịch vụ',
          body:
              'Hệ thống Lamsu nỗ lực duy trì vận hành ổn định 24/7. Tuy nhiên, chúng tôi có quyền tạm ngừng dịch vụ trong thời gian ngắn để bảo trì hệ thống, nâng cấp tính năng hoặc xử lý các sự cố bất khả kháng từ nhà cung cấp mạng.',
        ),
        _buildSectionBlock(
          context,
          index: '5',
          title: 'Sửa đổi điều khoản',
          body:
              'Ban quản trị có quyền cập nhật các điều khoản này theo quy định pháp luật và yêu cầu vận hành. Những thay đổi sẽ được công bố trực tiếp trên ứng dụng.',
        ),
      ],
    );
  }

  Widget _buildPrivacyContent(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildInfoBanner(
          context,
          icon: Icons.shield_rounded,
          title: 'Cam kết bảo mật dữ liệu',
          subtitle: 'Bảo vệ thông tin cá nhân và dữ liệu tác nghiệp của bạn',
        ),
        const SizedBox(height: 16),
        _buildSectionBlock(
          context,
          index: '1',
          title: 'Thu thập thông tin cá nhân',
          body:
              'Chúng tôi thu thập các thông tin cần thiết phục vụ quản lý nhân sự và phân quyền, bao gồm: Họ tên, Số điện thoại, Địa chỉ Email, Chi nhánh công tác và Lịch sử tác nghiệp trên hệ thống.',
        ),
        _buildSectionBlock(
          context,
          index: '2',
          title: 'Mục đích sử dụng dữ liệu',
          body:
              'Dữ liệu của bạn được sử dụng vào các mục đích sau:\n• Xác thực danh tính và phân quyền truy cập chức năng.\n• Gửi thông báo quan trọng về hệ thống, ca làm việc hoặc chi nhánh.\n• Nâng cấp trải nghiệm, hỗ trợ giải đáp sự cố và đảm bảo an toàn tài khoản.',
        ),
        _buildSectionBlock(
          context,
          index: '3',
          title: 'Tiêu chuẩn bảo mật & Mã hóa',
          body:
              'Toàn bộ mật khẩu của người dùng được mã hóa một chiều an toàn (hashing). Dữ liệu truyền tải giữa ứng dụng và máy chủ được mã hóa qua giao thức HTTPS/TLS đạt chuẩn bảo mật cao cấp.',
        ),
        _buildSectionBlock(
          context,
          index: '4',
          title: 'Chia sẻ dữ liệu với bên thứ ba',
          body:
              'Lamsu cam kết không bán, trao đổi hoặc tiết lộ thông tin cá nhân của người dùng cho bất kỳ bên thứ ba nào, trừ trường hợp có yêu cầu bằng văn bản từ cơ quan chức năng có thẩm quyền theo quy định của pháp luật.',
        ),
        _buildSectionBlock(
          context,
          index: '5',
          title: 'Quyền của người dùng đối với dữ liệu',
          body:
              'Bạn có toàn quyền kiểm tra, chỉnh sửa thông tin cá nhân của mình tại phần Cài đặt của ứng dụng, hoặc liên hệ bộ phận hỗ trợ kỹ thuật để yêu cầu đóng tài khoản khi không còn nhu cầu sử dụng.',
        ),
      ],
    );
  }

  Widget _buildInfoBanner(
    BuildContext context, {
    required IconData icon,
    required String title,
    required String subtitle,
  }) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: context.primary.op(0.08),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: context.primary.op(0.2)),
      ),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: context.primary.op(0.15),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, size: 20, color: context.primary),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: context.textNormal.bold.setSize(14),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: context.textSmall
                      .setColor(context.hint)
                      .setSize(11.5),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionBlock(
    BuildContext context, {
    required String index,
    required String title,
    required String body,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
        border: Border.all(color: context.divider.op(0.5)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 24,
                height: 24,
                decoration: BoxDecoration(
                  color: context.primary.op(0.15),
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: Text(
                    index,
                    style: context.textSmall.bold
                        .setColor(context.primary)
                        .setSize(12),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  title,
                  style: context.textNormal.bold.setSize(14),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            body,
            style: context.textSmall
                .setColor(context.text.op(0.85))
                .copyWith(height: 1.5)
                .setSize(13),
          ),
        ],
      ),
    );
  }
}
