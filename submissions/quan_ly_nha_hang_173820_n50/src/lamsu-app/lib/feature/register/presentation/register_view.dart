import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/register/presentation/register_bloc.dart';
import 'package:lamsu_app/feature/register/presentation/register_state.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';

class RegisterView extends BaseView {
  const RegisterView({super.key, super.args});

  @override
  State<RegisterView> createState() => _RegisterViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<RegisterBloc>(),
        child: RegisterView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _RegisterViewState
    extends BaseViewState<RegisterView, RegisterBloc, RegisterState> {
  @override
  bool get enableListenBuilderLoading => false;

  @override
  bool get enableListenBuilderError => false;

  @override
  Widget buildSuccessView() {
    return Scaffold(
      backgroundColor: context.background,
      resizeToAvoidBottomInset: false,
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) => SingleChildScrollView(
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: constraints.maxHeight),
              child: IntrinsicHeight(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 30),
                  child: Column(
                    children: [
                      const SizedBox(height: 30),
                      Text('Hey there,', style: context.textBig),
                      const SizedBox(height: 4),
                      Text('Create Admin Account', style: context.textBig.bold),
                      const SizedBox(height: 30),
                      LamsuInput(
                        controller: bloc.usernameController,
                        errorText: state.errorUsername,
                        hintText: 'Username',
                        prefixIcon: MyAssets.icProfile,
                      ),
                      const SizedBox(height: 15),

                      LamsuInput(
                        controller: bloc.displayNameController,
                        errorText: state.errorDisplayName,
                        hintText: 'Display Name',
                        prefixIcon: MyAssets.icBadge,
                      ),
                      const SizedBox(height: 15),

                      // 3. Email
                      LamsuInput(
                        controller: bloc.emailController,
                        errorText: state.errorEmail,
                        hintText: 'Email',
                        prefixIcon: MyAssets.icMessage,
                        keyboardType: TextInputType.emailAddress,
                      ),
                      const SizedBox(height: 15),

                      // 4. Phone Number
                      LamsuInput(
                        controller: bloc.phoneController,
                        errorText: state.errorNumberPhone,
                        hintText: 'Phone Number',
                        prefixIcon: MyAssets.icCall,
                        keyboardType: TextInputType.phone,
                      ),
                      const SizedBox(height: 15),

                      // 5. Password
                      LamsuInput(
                        controller: bloc.passwordController,
                        errorText: state.errorPassword,
                        hintText: 'Password',
                        prefixIcon: MyAssets.icLock,
                        obscureText: !state.isShowPassword,
                        suffixIcon: IconButton(
                          onPressed: () => emitEvent(
                            ChangeHideShowPasswordRegisterEvent(),
                          ),
                          icon: LamsuIcon(
                            icon: state.isShowPassword
                                ? MyAssets.icHide
                                : MyAssets.icShow,
                          ),
                        ),
                      ),
                      const SizedBox(height: 15),

                      // 6. Confirm Password
                      LamsuInput(
                        controller: bloc.confirmPasswordController,
                        errorText: state.errorConfirmPassword,
                        hintText: 'Confirm Password',
                        prefixIcon: MyAssets.icLock,
                        obscureText: !state.isShowConfirmPassword,
                        suffixIcon: IconButton(
                          onPressed: () => emitEvent(
                            ChangeHideShowConfirmPasswordRegisterEvent(),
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

                      // Nút Đăng ký
                      LamsuButton(
                        label: 'Register',
                        icon: MyAssets.icLoginBold,
                        isLoading: viewIsLoading,
                        onTap: () => emitEvent(SubmitRegisterEvent()),
                      ),
                      const SizedBox(height: 30),

                      // Chuyển về màn hình đăng nhập
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            "Already have an account? ",
                            style: context.textNormal,
                          ),
                          GestureDetector(
                            onTap: () => back(),
                            child: ShaderMask(
                              shaderCallback: (rect) => context
                                  .secondaryGradient
                                  .createShader(rect),
                              child: Text(
                                'Login',
                                style: context.textNormal.bold.setColor(
                                  Colors.white,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 30),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
