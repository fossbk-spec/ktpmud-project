part of 'register_bloc.dart';

sealed class RegisterEvent {
  const RegisterEvent();
}

final class ChangeHideShowPasswordRegisterEvent extends RegisterEvent {}

final class ChangeHideShowConfirmPasswordRegisterEvent extends RegisterEvent {}

final class SubmitRegisterEvent extends RegisterEvent {}
