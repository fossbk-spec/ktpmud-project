import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/change_password/presentation/change_password_bloc.dart';
import 'package:lamsu_app/feature/change_password/presentation/change_password_state.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';

class ChangePasswordView extends BaseView {
  const ChangePasswordView({super.key, super.args});

  @override
  State<ChangePasswordView> createState() => _ChangePasswordViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<ChangePasswordBloc>(),
        child: ChangePasswordView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _ChangePasswordViewState extends BaseViewState<ChangePasswordView,
    ChangePasswordBloc, ChangePasswordState> {
  @override
  bool get enableListenBuilderLoading => false;

  @override
  bool get enableListenBuilderError => false;

  @override
  Widget buildSuccessView() {
    return Scaffold(
      appBar: const LamsuAppbar(
        title: 'Change Password',
        subtitle: 'Security,',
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
                      const SizedBox(height: 20),

                      // 1. Security Tip Card
                      _buildSecurityCard(),
                      const SizedBox(height: 25),

                      // 3. Current Password Input
                      LamsuInput(
                        controller: bloc.oldPasswordController,
                        errorText: state.errorOldPassword,
                        hintText: 'Nhập mật khẩu hiện tại',
                        title: 'Mật khẩu hiện tại',
                        prefixIcon: MyAssets.icLock,
                        obscureText: !state.isShowOldPassword,
                        suffixIcon: IconButton(
                          onPressed: () => emitEvent(
                            const ToggleShowOldPasswordEvent(),
                          ),
                          icon: LamsuIcon(
                            icon: state.isShowOldPassword
                                ? MyAssets.icHide
                                : MyAssets.icShow,
                          ),
                        ),
                      ),
                      const SizedBox(height: 15),

                      // 4. New Password Input
                      LamsuInput(
                        controller: bloc.newPasswordController,
                        errorText: state.errorNewPassword,
                        hintText: 'Nhập mật khẩu mới (tối thiểu 6 ký tự)',
                        title: 'Mật khẩu mới',
                        prefixIcon: MyAssets.icLock,
                        obscureText: !state.isShowNewPassword,
                        suffixIcon: IconButton(
                          onPressed: () => emitEvent(
                            const ToggleShowNewPasswordEvent(),
                          ),
                          icon: LamsuIcon(
                            icon: state.isShowNewPassword
                                ? MyAssets.icHide
                                : MyAssets.icShow,
                          ),
                        ),
                      ),
                      const SizedBox(height: 15),

                      // 5. Confirm New Password Input
                      LamsuInput(
                        controller: bloc.confirmPasswordController,
                        errorText: state.errorConfirmPassword,
                        hintText: 'Xác nhận lại mật khẩu mới',
                        title: 'Xác nhận mật khẩu mới',
                        prefixIcon: MyAssets.icLock,
                        obscureText: !state.isShowConfirmPassword,
                        suffixIcon: IconButton(
                          onPressed: () => emitEvent(
                            const ToggleShowConfirmPasswordEvent(),
                          ),
                          icon: LamsuIcon(
                            icon: state.isShowConfirmPassword
                                ? MyAssets.icHide
                                : MyAssets.icShow,
                          ),
                        ),
                      ),

                      const Spacer(),
                      const SizedBox(height: 30),

                      // 6. Action Submit Button
                      LamsuButton(
                        label: 'Cập nhật mật khẩu',
                        icon: MyAssets.icLock,
                        isLoading: viewIsLoading,
                        onTap: () => emitEvent(
                          const SubmitChangePasswordEvent(),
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

  /// Security Guidance Card
  Widget _buildSecurityCard() {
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
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              gradient: context.primaryGradient,
              borderRadius: BorderRadius.circular(14),
            ),
            child: const Center(
              child: LamsuIcon(
                icon: MyAssets.icLock,
                size: 24,
                color: Colors.white,
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Bảo mật tài khoản', style: context.textNormal.bold),
                const SizedBox(height: 4),
                Text(
                  'Mật khẩu mới phải có ít nhất 6 ký tự và khác mật khẩu hiện tại.',
                  style: context.textSmall.setColor(context.hint),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
