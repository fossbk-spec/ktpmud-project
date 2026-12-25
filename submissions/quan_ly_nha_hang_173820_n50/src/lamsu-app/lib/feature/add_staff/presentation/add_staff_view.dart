import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/add_staff/presentation/add_staff_bloc.dart';
import 'package:lamsu_app/feature/add_staff/presentation/add_staff_state.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';

@RegisterLayout(AppRouter.addStaff)
class AddStaffView extends BaseView {
  const AddStaffView({super.key, super.args});

  @override
  State<AddStaffView> createState() => _AddStaffViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<AddStaffBloc>(),
        child: AddStaffView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _AddStaffViewState extends BaseViewState<AddStaffView, AddStaffBloc, AddStaffState> {
  @override
  void onInitArgs(Object? args) {
    if (args != null) {
      emitEvent(InitAddStaffEvent(args));
    }
  }

  @override
  Widget buildSuccessView() {
    return Scaffold(
      backgroundColor: context.background,
      appBar: LamsuAppbar(
        title: state.isEditMode ? 'Cập nhật nhân sự' : 'Thêm nhân sự mới',
        subtitle: state.isEditMode
            ? 'Chỉnh sửa thông tin & quyền hạn'
            : 'Thông tin nhân sự & phân quyền',
        automaticallyImplyLeading: true,
      ),
      body: SafeArea(
        top: false,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
          children: [
            // Header card với Avatar preview
            _buildAvatarHeaderCard(),
            const SizedBox(height: 16),

            // Phần 1: Thông tin cơ bản
            _buildSectionContainer(
              title: 'Thông tin cơ bản',
              icon: Icons.person_outline_rounded,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  LamsuInput(
                    title: 'Họ và tên *',
                    hintText: 'Nhập họ và tên đầy đủ (VD: Nguyễn Văn A)',
                    prefixIcon: Icons.badge_outlined,
                    controller: bloc.fullNameController,
                    errorText: state.errorFullName,
                  ),
                  const SizedBox(height: 14),
                  LamsuInput(
                    title: 'Số điện thoại *',
                    hintText: 'Nhập số điện thoại (VD: 0987654321)',
                    prefixIcon: Icons.phone_outlined,
                    keyboardType: TextInputType.phone,
                    controller: bloc.phoneController,
                    errorText: state.errorNumberPhone,
                  ),
                  const SizedBox(height: 14),
                  LamsuInput(
                    title: 'Email',
                    hintText: 'Nhập email liên hệ (VD: staff@lamsu.vn)',
                    prefixIcon: Icons.email_outlined,
                    keyboardType: TextInputType.emailAddress,
                    controller: bloc.emailController,
                    errorText: state.errorEmail,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Phần 2: Công việc & Chức vụ
            _buildSectionContainer(
              title: 'Công việc & Chức vụ',
              icon: Icons.work_outline_rounded,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Chức vụ *',
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: Theme.of(context).textTheme.bodySmall?.color,
                    ),
                  ),
                  const SizedBox(height: 8),
                  _buildPositionSelector(),
                  const SizedBox(height: 16),
                  Text(
                    'Trạng thái làm việc *',
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: Theme.of(context).textTheme.bodySmall?.color,
                    ),
                  ),
                  const SizedBox(height: 8),
                  _buildStatusSelector(),
                  const SizedBox(height: 14),
                  LamsuInput(
                    title: 'Lương cơ bản (VNĐ/tháng)',
                    hintText: 'Nhập mức lương (VD: 7000000)',
                    prefixIcon: Icons.attach_money_rounded,
                    keyboardType: TextInputType.number,
                    controller: bloc.salaryController,
                    errorText: state.errorSalary,
                  ),
                  const SizedBox(height: 14),
                  _buildDatePickerTile(
                    label: 'Ngày vào làm',
                    date: state.hireDate,
                    icon: Icons.calendar_today_rounded,
                    onTap: () => _pickHireDate(),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Phần 3: Thông tin định danh & Bổ sung
            _buildSectionContainer(
              title: 'Định danh & Bổ sung',
              icon: Icons.contact_emergency_outlined,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  LamsuInput(
                    title: 'Số CCCD / CMND',
                    hintText: 'Nhập 9 hoặc 12 số CCCD',
                    prefixIcon: Icons.credit_card_outlined,
                    keyboardType: TextInputType.number,
                    controller: bloc.cccdController,
                    errorText: state.errorCccd,
                  ),
                  const SizedBox(height: 14),
                  _buildDatePickerTile(
                    label: 'Ngày sinh',
                    date: state.dateOfBirth,
                    icon: Icons.cake_outlined,
                    placeholder: 'Chưa cập nhật ngày sinh',
                    onTap: () => _pickDob(),
                  ),
                  const SizedBox(height: 14),
                  LamsuInput(
                    title: 'Địa chỉ thường trú / tạm trú',
                    hintText: 'Nhập địa chỉ cư trú của nhân viên',
                    prefixIcon: Icons.location_on_outlined,
                    controller: bloc.addressController,
                  ),
                  const SizedBox(height: 14),
                  LamsuInput(
                    title: 'Ghi chú thêm',
                    hintText: 'Kinh nghiệm làm việc, kỹ năng, lưu ý...',
                    prefixIcon: Icons.notes_rounded,
                    maxLines: 3,
                    controller: bloc.notesController,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 28),

            // Nút Lưu thay đổi / Thêm nhân sự
            LamsuButton(
              label: state.isEditMode ? 'Lưu thay đổi' : 'Thêm nhân sự',
              icon: state.isEditMode
                  ? Icons.check_circle_outline_rounded
                  : Icons.person_add_alt_1_rounded,
              isLoading: state.isSubmitting,
              onTap: () => emitEvent(const SubmitAddStaffEvent()),
            ),
            const SizedBox(height: 12),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // WIDGET BUILDERS
  // ===========================================================================

  Widget _buildAvatarHeaderCard() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        children: [
          Container(
            width: 54,
            height: 54,
            decoration: BoxDecoration(
              gradient: context.primaryGradient,
              shape: BoxShape.circle,
              boxShadow: context.boxShadow,
            ),
            child: Center(
              child: Icon(
                state.isEditMode
                    ? Icons.badge_outlined
                    : Icons.person_add_alt_1_rounded,
                size: 26,
                color: Colors.white,
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  state.isEditMode ? 'Cập nhật hồ sơ nhân sự' : 'Tạo hồ sơ nhân viên',
                  style: context.textNormal.bold.setSize(15),
                ),
                const SizedBox(height: 3),
                Text(
                  state.isEditMode
                      ? 'Chỉnh sửa thông tin cá nhân, chức vụ và mức lương của nhân sự'
                      : 'Điền thông tin bên dưới để thêm nhân sự vào chi nhánh và phân quyền vị trí',
                  style: context.textSmall.setColor(context.hint).setSize(12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionContainer({
    required String title,
    required IconData icon,
    required Widget child,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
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
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: context.primary.op(0.12),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(icon, size: 16, color: context.primary),
              ),
              const SizedBox(width: 10),
              Text(
                title,
                style: context.textNormal.bold.setSize(14.5),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Divider(
            height: 1,
            thickness: 1,
            color: context.divider.withValues(alpha: 0.35),
          ),
          const SizedBox(height: 14),
          child,
        ],
      ),
    );
  }

  Widget _buildPositionSelector() {
    final List<Map<String, dynamic>> positionList = [];

    if (state.positions.isNotEmpty) {
      for (final p in state.positions) {
        positionList.add({
          'id': p.id ?? '',
          'name': p.name ?? p.id ?? '',
          'icon': _getPositionIcon(p.id),
          'color': _getPositionColor(p.id),
        });
      }
    } else {
      positionList.addAll([
        {
          'id': 'waiter',
          'name': 'Phục vụ',
          'icon': Icons.room_service_rounded,
          'color': const Color(0xFF3B82F6),
        },
        {
          'id': 'cashier',
          'name': 'Thu ngân',
          'icon': Icons.point_of_sale_rounded,
          'color': const Color(0xFF10B981),
        },
        {
          'id': 'chef',
          'name': 'Bếp',
          'icon': Icons.soup_kitchen_rounded,
          'color': const Color(0xFFF97316),
        },
      ]);
    }

    return Row(
      children: positionList.map((item) {
        final id = item['id'] as String;
        final name = item['name'] as String;
        final icon = item['icon'] as IconData;
        final color = item['color'] as Color;
        final isSelected = state.selectedPosition.toLowerCase() == id.toLowerCase();

        return Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: InkWell(
              onTap: () => emitEvent(ChangePositionEvent(id)),
              borderRadius: BorderRadius.circular(12),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
                decoration: BoxDecoration(
                  color: isSelected ? color.withValues(alpha: 0.12) : context.field,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isSelected ? color : Colors.transparent,
                    width: 1.5,
                  ),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      icon,
                      size: 20,
                      color: isSelected ? color : context.hint,
                    ),
                    const SizedBox(height: 5),
                    Text(
                      name,
                      style: (isSelected
                              ? context.textSmall.bold.setColor(color)
                              : context.textSmall.setColor(context.text))
                          .setSize(12),
                      textAlign: TextAlign.center,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildStatusSelector() {
    final isWorking = state.selectedStatus == 'active';

    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: context.field,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Expanded(
            child: InkWell(
              onTap: () => emitEvent(const ChangeStatusEvent('active')),
              borderRadius: BorderRadius.circular(10),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 150),
                padding: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: isWorking ? const Color(0xFF10B981) : Colors.transparent,
                  borderRadius: BorderRadius.circular(10),
                  boxShadow: isWorking ? context.boxShadow : null,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.check_circle_rounded,
                      size: 15,
                      color: isWorking ? Colors.white : context.hint,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      'Đang làm việc',
                      style: (isWorking
                              ? context.textSmall.bold.setColor(Colors.white)
                              : context.textSmall.setColor(context.hint))
                          .setSize(12.5),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(width: 4),
          Expanded(
            child: InkWell(
              onTap: () => emitEvent(const ChangeStatusEvent('inactive')),
              borderRadius: BorderRadius.circular(10),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 150),
                padding: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: !isWorking ? const Color(0xFFF59E0B) : Colors.transparent,
                  borderRadius: BorderRadius.circular(10),
                  boxShadow: !isWorking ? context.boxShadow : null,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.pause_circle_rounded,
                      size: 15,
                      color: !isWorking ? Colors.white : context.hint,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      'Tạm nghỉ',
                      style: (!isWorking
                              ? context.textSmall.bold.setColor(Colors.white)
                              : context.textSmall.setColor(context.hint))
                          .setSize(12.5),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDatePickerTile({
    required String label,
    required DateTime? date,
    required IconData icon,
    String? placeholder,
    required VoidCallback onTap,
  }) {
    final hasValue = date != null;
    final dateString = hasValue
        ? '${date.day.toString().padLeft(2, '0')}/${date.month.toString().padLeft(2, '0')}/${date.year}'
        : (placeholder ?? 'Chọn ngày');

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(
            fontWeight: FontWeight.w600,
            color: Theme.of(context).textTheme.bodySmall?.color,
          ),
        ),
        const SizedBox(height: 6),
        InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
            decoration: BoxDecoration(
              color: context.field,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: context.divider.withValues(alpha: 0.3),
                width: 0.8,
              ),
            ),
            child: Row(
              children: [
                Icon(icon, size: 18, color: context.hint),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    dateString,
                    style: (hasValue
                            ? context.textNormal.medium
                            : context.textNormal.setColor(context.hint))
                        .setSize(13.5),
                  ),
                ),
                Icon(
                  Icons.arrow_forward_ios_rounded,
                  size: 13,
                  color: context.hint,
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  // ===========================================================================
  // DATE PICKERS
  // ===========================================================================

  Future<void> _pickHireDate() async {
    final initialDate = state.hireDate ?? DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: initialDate,
      firstDate: DateTime(2000),
      lastDate: DateTime(2100),
      confirmText: 'CHỌN',
      cancelText: 'HỦY',
    );
    if (picked != null) {
      emitEvent(ChangeHireDateEvent(picked));
    }
  }

  Future<void> _pickDob() async {
    final initialDate = state.dateOfBirth ?? DateTime(2000, 1, 1);
    final picked = await showDatePicker(
      context: context,
      initialDate: initialDate,
      firstDate: DateTime(1950),
      lastDate: DateTime.now(),
      confirmText: 'CHỌN',
      cancelText: 'HỦY',
    );
    if (picked != null) {
      emitEvent(ChangeDobEvent(picked));
    }
  }

  IconData _getPositionIcon(String? position) {
    switch (position?.toLowerCase()) {
      case 'chef':
        return Icons.soup_kitchen_rounded;
      case 'waiter':
        return Icons.room_service_rounded;
      case 'cashier':
        return Icons.point_of_sale_rounded;
      case 'bartender':
        return Icons.local_bar_rounded;
      default:
        return Icons.badge_outlined;
    }
  }

  Color _getPositionColor(String? position) {
    switch (position?.toLowerCase()) {
      case 'chef':
        return const Color(0xFFF97316);
      case 'waiter':
        return const Color(0xFF3B82F6);
      case 'cashier':
        return const Color(0xFF10B981);
      case 'bartender':
        return const Color(0xFF8B5CF6);
      default:
        return context.primary;
    }
  }
}

