part of 'information_bloc.dart';

sealed class InformationEvent {
  const InformationEvent();
}

class InitInformationEvent extends InformationEvent {
  final UserEntity? initialUser;
  const InitInformationEvent({this.initialUser});
}

class ChangeRoleInformationEvent extends InformationEvent {
  final String role;
  const ChangeRoleInformationEvent(this.role);
}

class ChangeStatusInformationEvent extends InformationEvent {
  final String status;
  const ChangeStatusInformationEvent(this.status);
}

class SubmitUpdateInformationEvent extends InformationEvent {
  const SubmitUpdateInformationEvent();
}
