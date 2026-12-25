part of 'add_staff_bloc.dart';

sealed class AddStaffEvent {
  const AddStaffEvent();
}

final class InitAddStaffEvent extends AddStaffEvent {
  final Object? args;
  const InitAddStaffEvent([this.args]);
}

final class ChangePositionEvent extends AddStaffEvent {
  final String position;
  const ChangePositionEvent(this.position);
}

final class ChangeStatusEvent extends AddStaffEvent {
  final String status;
  const ChangeStatusEvent(this.status);
}

final class ChangeHireDateEvent extends AddStaffEvent {
  final DateTime date;
  const ChangeHireDateEvent(this.date);
}

final class ChangeDobEvent extends AddStaffEvent {
  final DateTime? date;
  const ChangeDobEvent(this.date);
}

final class SubmitAddStaffEvent extends AddStaffEvent {
  const SubmitAddStaffEvent();
}
