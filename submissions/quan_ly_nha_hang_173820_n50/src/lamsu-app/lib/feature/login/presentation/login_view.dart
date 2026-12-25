import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/login/presentation/login_bloc.dart';
import 'package:lamsu_app/feature/login/presentation/login_state.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/res/my_color.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';

class LoginView extends BaseView {
  const LoginView({super.key, super.args});

  @override
  State<LoginView> createState() => _LoginViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<LoginBloc>(),
        child: LoginView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _LoginViewState extends BaseViewState<LoginView, LoginBloc, LoginState> {

  @override
  bool get enableListenBuilderLoading => false;

  @override
  bool get enableListenBuilderError => false;

  @override
  Widget buildSuccessView() {
    return Scaffold(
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
                      Text('Welcome Back', style: context.textBig.bold),
                      const SizedBox(height: 30),
                      LamsuInput(
                        controller: bloc.accountController,
                        errorText: state.errorUsername,
                        hintText: 'Email',
                        prefixIcon: MyAssets.icProfile,
                        keyboardType: TextInputType.emailAddress,
                      ),
                      const SizedBox(height: 15),
                      LamsuInput(
                        controller: bloc.passwordController,
                        errorText: state.errorPassword,
                        hintText: 'Password',
                        prefixIcon: MyAssets.icLock,
                        obscureText: !state.isShowPassword,
                        suffixIcon: IconButton(
                          onPressed: () => emitEvent(ChangeHideShowPasswordLoginEvent()),
                          icon: LamsuIcon(icon: state.isShowPassword
                              ? MyAssets.icHide
                              : MyAssets.icShow)
                        ),
                      ),
                      const SizedBox(height: 15),
                      GestureDetector(
                        onTap: () {},
                        child: Text(
                          'Forgot your password?',
                          style: context.textSmall.setColor(MyColor.hint).underline(),
                        ),
                      ),
                      const Spacer(),
                      LamsuButton(
                        label: 'Login',
                        icon: MyAssets.icLoginBold,
                        isLoading: viewIsLoading,
                        onTap: () => emitEvent(SubmitLoginEvent()),
                      ),
                      const SizedBox(height: 30),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            "Don't have an account yet? ",
                            style: context.textNormal,
                          ),
                          GestureDetector(
                            onTap: () => pushNamed(AppRouter.register),
                            child: ShaderMask(
                              shaderCallback: (rect) => context
                                  .secondaryGradient
                                  .createShader(rect),
                              child: Text(
                                'Register',
                                style: context.textNormal.bold.setColor(Colors.white),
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