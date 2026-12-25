part of 'change_password_bloc.dart';

sealed class ChangePasswordEvent {
  const ChangePasswordEvent();
}

class ToggleShowOldPasswordEvent extends ChangePasswordEvent {
  const ToggleShowOldPasswordEvent();
}

class ToggleShowNewPasswordEvent extends ChangePasswordEvent {
  const ToggleShowNewPasswordEvent();
}

class ToggleShowConfirmPasswordEvent extends ChangePasswordEvent {
  const ToggleShowConfirmPasswordEvent();
}

class SubmitChangePasswordEvent extends ChangePasswordEvent {
  const SubmitChangePasswordEvent();
}
