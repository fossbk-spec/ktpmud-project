import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/enum.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/feature/register/domain/repositories/register_repository.dart';
import 'package:lamsu_app/feature/register/presentation/register_state.dart';
import 'package:lamsu_app/res/my_k.dart';
import 'package:lamsu_app/router/app_router.dart';

part 'register_event.dart';

@injectable
class RegisterBloc extends BaseBloc<RegisterEvent, RegisterState> {
  RegisterBloc(this._repository) : super(const RegisterState()) {
    on<ChangeHideShowPasswordRegisterEvent>((event, emit) {
      emit(state.copyWith(isShowPassword: !state.isShowPassword));
    });
    on<ChangeHideShowConfirmPasswordRegisterEvent>((event, emit) {
      emit(state.copyWith(isShowConfirmPassword: !state.isShowConfirmPassword));
    });
    on<SubmitRegisterEvent>(onRegister);
  }

  final TextEditingController usernameController = TextEditingController();
  final TextEditingController displayNameController = TextEditingController();
  final TextEditingController emailController = TextEditingController();
  final TextEditingController phoneController = TextEditingController();
  final TextEditingController passwordController = TextEditingController();
  final TextEditingController confirmPasswordController = TextEditingController();
  final RegisterRepository _repository;

  bool _isValidate(Emitter<RegisterState> emit) {
    String? errorUsername = usernameController.text.trim().isEmpty
        ? "Vui lòng nhập tên đăng nhập"
        : null;
    String? errorDisplayName = displayNameController.text.trim().isEmpty
        ? "Vui lòng nhập tên hiển thị"
        : null;
    String? errorNumberPhone = phoneController.text.trim().isEmpty
        ? "Vui lòng nhập số điện thoại"
        : null;
    String? errorPassword = passwordController.text.isEmpty
        ? "Vui lòng nhập mật khẩu"
        : null;
    String? errorConfirmPassword;
    if (confirmPasswordController.text.isEmpty) {
      errorConfirmPassword = "Vui lòng nhập lại mật khẩu";
    } else if (passwordController.text != confirmPasswordController.text) {
      errorConfirmPassword = "Mật khẩu xác nhận không khớp";
    }

    emit(state.copyWith(
      errorUsername: errorUsername,
      errorDisplayName: errorDisplayName,
      errorNumberPhone: errorNumberPhone,
      errorPassword: errorPassword,
      errorConfirmPassword: errorConfirmPassword,
    ));

    return errorUsername == null &&
        errorDisplayName == null &&
        errorNumberPhone == null &&
        errorPassword == null &&
        errorConfirmPassword == null;
  }

  void onRegister(
      SubmitRegisterEvent event,
      Emitter<RegisterState> emit) {
    if(!_isValidate(emit)) return;
    runNetworkCatching(
      action: () => _repository.registerAPI(
        email: emailController.text.trim(),
        phone: phoneController.text.trim(),
        password: passwordController.text,
        username: usernameController.text.trim(),
        displayName: displayNameController.text.trim(),
        role: Role.admin.value,
      ),
      loadingType: LoadingNetworkType.normal,
      onSuccess: (data) async {
        final accessToken = data.accessToken ?? "";
        final refreshToken = data.refreshToken ?? "";
        final userRole = data.data?.role ?? Role.admin.value;
        if (accessToken.isNotEmpty) {
          await Storage.setSecureString(MyK.kTokenStorage, accessToken);
          await Storage.setSecureString(MyK.kRefreshTokenStorage, refreshToken);
          await RoleManager.setCurrentRole(userRole);
          await RoleManager.setRoles([userRole]);
          pushNamedAndRemoveAll(AppRouter.lamsuLayout);
        } else {
          await coreDialog(
            title: "Thông báo",
            body: const Text("Đăng ký tài khoản thành công. Vui lòng đăng nhập."),
          );
          pushNamedAndRemoveAll(AppRouter.login);
        }
      },
      onFailure: (code, message, res) {
        final errorCode = res is Map ? res['code'] : null;
        final displayMessage = switch (errorCode) {
          1 => "Vui lòng nhập tài khoản email",
          3 => "Email hoặc tên đăng nhập này đã được sử dụng",
          _ => message,
        };
        coreDialog(title: "Thông báo", body: Text(displayMessage));
        viewState.add(ViewStateEventFailure());
      },
    );
  }

  @override
  Future<void> close() async {
    usernameController.dispose();
    displayNameController.dispose();
    emailController.dispose();
    phoneController.dispose();
    passwordController.dispose();
    confirmPasswordController.dispose();
    super.close();
  }
}
