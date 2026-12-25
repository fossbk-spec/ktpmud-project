import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_native_splash/flutter_native_splash.dart';
import 'package:lamsu_app/feature/login/domain/entities/login_entity.dart';
import 'package:lamsu_app/feature/login/domain/repositories/login_repository.dart';
import 'package:lamsu_app/feature/login/presentation/login_state.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/res/my_k.dart';
import 'package:lamsu_app/router/app_router.dart';

part 'login_event.dart';

@injectable
class LoginBloc extends BaseBloc<LoginEvent, LoginState> {
  LoginBloc(this._repository) : super(const LoginState()) {
    on<ChangeHideShowPasswordLoginEvent>((event, emit) {
      emit(state.copyWith(isShowPassword: !state.isShowPassword));
    });
    on<SubmitLoginEvent>(onLogin);
  }

  final LoginRepository _repository;
  final TextEditingController accountController = TextEditingController();
  final TextEditingController passwordController = TextEditingController();
  
  bool _isValidate(Emitter<LoginState> emit) {
    String? errorUsername = accountController.text.isEmpty
        ? "Vui lòng nhập email/sđt/tên đăng nhập"
        : null;
    String? errorPassword = passwordController.text.isEmpty
        ? "Vui lòng nhập mật khẩu"
        : null;
    emit(state.copyWith(
        errorPassword: errorPassword,
        errorUsername: errorUsername
    ));
    return errorUsername == null && errorPassword == null;
  }

  @override
  void onInitBloc() {
    if (!kIsWeb) {
      FlutterNativeSplash.remove();
    }
    super.onInitBloc();
  }

  void onLogin(
      SubmitLoginEvent event,
      Emitter<LoginState> emit) {
    if(!_isValidate(emit)) return;
    runNetworkCatching<LoginEntity>(
      action: () => _repository.loginAPI(
        // phone: accountController.text,
        email: accountController.text.trim(),
        // username: accountController.text,
        password: passwordController.text
      ),
      onSuccess: (data) async {
        final accessToken = data.accessToken ?? "";
        final refreshToken = data.refreshToken ?? "";
        await Storage.setSecureString(MyK.kTokenStorage, accessToken);
        await Storage.setSecureString(MyK.kRefreshTokenStorage, refreshToken);
        final userRole = data.data?.role ?? "";
        if (userRole.isNotEmpty) {
          await RoleManager.setCurrentRole(userRole);
          await RoleManager.setRoles([userRole]);
        }
        if (userRole.toLowerCase() == 'guest') {
          pushNamedAndRemoveAll(AppRouter.guestTablet);
        } else {
          pushNamedAndRemoveAll(AppRouter.lamsuLayout);
        }
      },
      onFailure: (code, message, res) {
        final displayMessage = switch (res) {
          {'code': 4 || 5} => "Tài khoản mật khẩu không chính xác",
          _ => message,
        };
        coreDialog(
          title: "Thông báo",
          body: Text(displayMessage)
        );
        viewState.add(ViewStateEventFailure());
      },
    );
  }
  
  @override
  Future<void> close() async {
    accountController.dispose();
    passwordController.dispose();
    super.close();
  }
}

