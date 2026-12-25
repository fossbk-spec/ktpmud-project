import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/enum.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/information/presentation/information_bloc.dart';
import 'package:lamsu_app/feature/information/presentation/information_state.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';

class InformationView extends BaseView {
  const InformationView({super.key, super.args});

  @override
  State<InformationView> createState() => _InformationViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<InformationBloc>(),
        child: InformationView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _InformationViewState
    extends BaseViewState<InformationView, InformationBloc, InformationState> {
  @override
  bool get enableListenBuilderLoading => false;

  @override
  bool get enableListenBuilderError => false;

  @override
  void onInitArgs(Object? args) {
    if (args is UserEntity) {
      emitEvent(InitInformationEvent(initialUser: args));
    }
  }

  @override
  Widget buildSuccessView() {
    return Scaffold(
      appBar: LamsuAppbar(
        title: 'Hey there,',
        subtitle: "Update Information",
      ),
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) => WidgetListView(
            enablePullWidgetAppBar: true,
            padding: EdgeInsets.symmetric(horizontal: 20),
            children: [
              ConstrainedBox(
                constraints: BoxConstraints(minHeight: constraints.maxHeight),
                child: IntrinsicHeight(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SizedBox(height: 20),
                      _buildProfileCard(),
                      const SizedBox(height: 25),
                      LamsuInput(
                        controller: bloc.displayNameController,
                        errorText: state.errorDisplayName,
                        hintText: 'Nhập tên hiển thị...',
                        title: 'Tên hiển thị',
                        prefixIcon: MyAssets.icProfile,
                      ),
                      const SizedBox(height: 15),
                      LamsuInput(
                        controller: bloc.phoneController,
                        errorText: state.errorNumberPhone,
                        hintText: 'Nhập số điện thoại...',
                        title: 'Số điện thoại',
                        prefixIcon: MyAssets.icCall,
                        keyboardType: TextInputType.phone,
                      ),
                      const SizedBox(height: 15),
                      if(role.viewRoleChangeInformation) _buildRoleSection(),
                      const SizedBox(height: 15),
                      _buildStatusSection(),

                      const Spacer(),
                      const SizedBox(height: 30),

                      // 7. Submit Button
                      LamsuButton(
                        label: 'Cập nhật thông tin',
                        icon: MyAssets.icLoginBold,
                        isLoading: viewIsLoading,
                        onTap: () => emitEvent(
                          const SubmitUpdateInformationEvent(),
                        ),
                      ),
                      const SizedBox(height: 30),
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

  /// Profile Summary Card with Avatar and Email
  Widget _buildProfileCard() {
    final displayName = state.user?.displayName?.isNotEmpty == true
        ? state.user!.displayName!
        : 'Người dùng';
    final email = state.user?.email?.isNotEmpty == true
        ? state.user!.email!
        : (state.user?.idUser != null ? 'ID: ${state.user!.idUser}' : 'Chưa có email');

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        children: [
          Container(
            width: 52,
            height: 52,
            decoration: BoxDecoration(
              gradient: context.primaryGradient,
              borderRadius: BorderRadius.circular(16),
            ),
            child: const Center(
              child: LamsuIcon(
                icon: MyAssets.icProfile,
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
                Text(displayName, style: context.textNormal.bold),
                const SizedBox(height: 4),
                Text(
                  email,
                  style: context.textSmall.setColor(context.hint),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: state.status == 'active'
                  ? context.secondary.withValues(alpha: 0.15)
                  : context.error.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 6,
                  height: 6,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: state.status == 'active'
                        ? context.secondary
                        : context.error,
                  ),
                ),
                const SizedBox(width: 6),
                Text(
                  state.status == 'active' ? 'Active' : 'Inactive',
                  style: context.textSmall.semiBold.setColor(
                    state.status == 'active'
                        ? context.secondary
                        : context.error,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// Role Selection Section
  Widget _buildRoleSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Vai trò (Role)',
          style: TextStyle(
            fontWeight: FontWeight.w600,
            color: Theme.of(context).textTheme.bodySmall?.color,
          ),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            _buildRoleChip(Role.admin.value, 'Admin', MyAssets.icBadge),
            _buildRoleChip(Role.manager.value, 'Manager', MyAssets.icBadge),
            _buildRoleChip(Role.staff.value, 'Staff', MyAssets.icProfile),
            _buildRoleChip(Role.guest.value, 'Guest', MyAssets.icProfile),
          ],
        ),
      ],
    );
  }

  Widget _buildRoleChip(String value, String label, Object icon) {
    final isSelected = state.role.toLowerCase() == value.toLowerCase();

    return GestureDetector(
      onTap: () => emitEvent(ChangeRoleInformationEvent(value)),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        decoration: BoxDecoration(
          color: isSelected ? context.primary : context.field,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected
                ? context.primary
                : context.divider.withValues(alpha: 0.3),
            width: 1,
          ),
          boxShadow: isSelected ? context.boxShadow : null,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            LamsuIcon(
              icon: icon,
              size: 16,
              color: isSelected ? Colors.white : context.icon,
            ),
            const SizedBox(width: 8),
            Text(
              label,
              style: isSelected
                  ? context.textNormal.bold.setColor(Colors.white)
                  : context.textNormal.medium.setColor(context.text),
            ),
          ],
        ),
      ),
    );
  }

  /// Status Selection Section
  Widget _buildStatusSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Trạng thái (Status)',
          style: TextStyle(
            fontWeight: FontWeight.w600,
            color: Theme.of(context).textTheme.bodySmall?.color,
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: _buildStatusCard(
                value: 'active',
                label: 'Hoạt động (Active)',
                isActive: true,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildStatusCard(
                value: 'inactive',
                label: 'Tạm khóa (Inactive)',
                isActive: false,
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildStatusCard({
    required String value,
    required String label,
    required bool isActive,
  }) {
    final isSelected = state.status.toLowerCase() == value.toLowerCase();
    final accentColor = isActive ? context.secondary : context.error;

    return GestureDetector(
      onTap: () => emitEvent(ChangeStatusInformationEvent(value)),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        decoration: BoxDecoration(
          color: isSelected
              ? accentColor.withValues(alpha: 0.12)
              : context.field,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: isSelected
                ? accentColor
                : context.divider.withValues(alpha: 0.3),
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 10,
              height: 10,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: accentColor,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                label,
                style: isSelected
                    ? context.textSmall.bold.setColor(accentColor)
                    : context.textSmall.medium.setColor(context.text),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ),
            if (isSelected)
              Icon(
                Icons.check_circle_rounded,
                size: 16,
                color: accentColor,
              ),
          ],
        ),
      ),
    );
  }
}
