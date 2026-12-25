import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/feature/change_password/domain/entities/change_password_entity.dart';
import 'package:lamsu_app/feature/change_password/domain/repositories/change_password_repository.dart';
import 'package:lamsu_app/feature/change_password/presentation/change_password_state.dart';

part 'change_password_event.dart';

@injectable
class ChangePasswordBloc
    extends BaseBloc<ChangePasswordEvent, ChangePasswordState> {
  ChangePasswordBloc(this._repository) : super(const ChangePasswordState()) {
    on<ToggleShowOldPasswordEvent>((event, emit) {
      emit(state.copyWith(isShowOldPassword: !state.isShowOldPassword));
    });
    on<ToggleShowNewPasswordEvent>((event, emit) {
      emit(state.copyWith(isShowNewPassword: !state.isShowNewPassword));
    });
    on<ToggleShowConfirmPasswordEvent>((event, emit) {
      emit(state.copyWith(isShowConfirmPassword: !state.isShowConfirmPassword));
    });
    on<SubmitChangePasswordEvent>(_onSubmitChangePassword);
  }

  final ChangePasswordRepository _repository;

  final TextEditingController oldPasswordController = TextEditingController();
  final TextEditingController newPasswordController = TextEditingController();
  final TextEditingController confirmPasswordController = TextEditingController();

  bool _isValidate(Emitter<ChangePasswordState> emit) {
    final oldPassword = oldPasswordController.text;
    final newPassword = newPasswordController.text;
    final confirmPassword = confirmPasswordController.text;

    String? errorOldPassword;
    if (oldPassword.isEmpty) {
      errorOldPassword = "Vui lòng nhập mật khẩu hiện tại";
    }

    String? errorNewPassword;
    if (newPassword.isEmpty) {
      errorNewPassword = "Vui lòng nhập mật khẩu mới";
    } else if (newPassword.length < 6) {
      errorNewPassword = "Mật khẩu mới phải có ít nhất 6 ký tự";
    } else if (oldPassword.isNotEmpty && newPassword == oldPassword) {
      errorNewPassword = "Mật khẩu mới không được trùng mật khẩu cũ";
    }

    String? errorConfirmPassword;
    if (confirmPassword.isEmpty) {
      errorConfirmPassword = "Vui lòng xác nhận mật khẩu mới";
    } else if (newPassword != confirmPassword) {
      errorConfirmPassword = "Mật khẩu xác nhận không khớp";
    }

    emit(state.copyWith(
      errorOldPassword: errorOldPassword,
      errorNewPassword: errorNewPassword,
      errorConfirmPassword: errorConfirmPassword,
    ));

    return errorOldPassword == null &&
        errorNewPassword == null &&
        errorConfirmPassword == null;
  }

  Future<void> _onSubmitChangePassword(
    SubmitChangePasswordEvent event,
    Emitter<ChangePasswordState> emit,
  ) async {
    if (!_isValidate(emit)) return;

    await runNetworkCatching<ChangePasswordEntity>(
      action: () => _repository.changePassword(
        oldPassword: oldPasswordController.text.trim(),
        newPassword: newPasswordController.text.trim(),
      ),
      loadingType: LoadingNetworkType.normal,
      onSuccess: (data) {
        if (!emit.isDone) {
          emit(state.copyWith(isSuccess: true));
        }
        back();
        successSnackBar("Đổi mật khẩu thành công!");
      },
      onFailure: (code, message, res) {
        final serverCode = res is Map ? res['code'] : null;
        final displayMessage = switch (serverCode) {
          5 => "Mật khẩu cũ không chính xác.",
          1 => "Vui lòng cung cấp mật khẩu cũ và mật khẩu mới.",
          _ => "Đổi mật khẩu thất bại.",
        };

        if (serverCode == 5 && !emit.isDone) {
          emit(state.copyWith(errorOldPassword: displayMessage));
        }

        coreDialog(
          title: "Thông báo",
          body: Text(displayMessage),
        );
        viewState.add(ViewStateEventFailure());
      },
    );
  }

  @override
  Future<void> close() async {
    oldPasswordController.dispose();
    newPasswordController.dispose();
    confirmPasswordController.dispose();
    super.close();
  }
}
