part of 'login_bloc.dart';

sealed class LoginEvent {
  const LoginEvent();
}

final class ChangeHideShowPasswordLoginEvent extends LoginEvent {}

final class SubmitLoginEvent extends LoginEvent {}
