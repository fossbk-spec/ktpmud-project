part of 'table_bloc.dart';

sealed class TableEvent {
  const TableEvent();
}

final class GetTablesEvent extends TableEvent {
  final String? branchId;
  final bool isLoading;
  const GetTablesEvent({this.branchId, this.isLoading = true});
}

final class RefreshTablesEvent extends TableEvent {
  const RefreshTablesEvent();
}

final class FilterStatusTableEvent extends TableEvent {
  final String status;
  const FilterStatusTableEvent(this.status);
}

final class FilterCapacityTableEvent extends TableEvent {
  final int? capacity;
  const FilterCapacityTableEvent(this.capacity);
}

final class SearchTableEvent extends TableEvent {
  final String query;
  const SearchTableEvent(this.query);
}

final class ToggleViewModeEvent extends TableEvent {
  const ToggleViewModeEvent();
}

final class SelectTableEvent extends TableEvent {
  final TableDataEntity? table;
  const SelectTableEvent(this.table);
}

final class UpdateTableStatusEvent extends TableEvent {
  final String tableId;
  final String newStatus;
  const UpdateTableStatusEvent({
    required this.tableId,
    required this.newStatus,
  });
}

final class CreateTableEvent extends TableEvent {
  final int tableNumber;
  final int capacity;
  final String? status;
  const CreateTableEvent({
    required this.tableNumber,
    required this.capacity,
    this.status,
  });
}

final class CheckInTableEvent extends TableEvent {
  final String tableId;
  final String customerName;
  final String? phone;
  final int customerCount;
  final String? note;

  const CheckInTableEvent({
    required this.tableId,
    required this.customerName,
    this.phone,
    this.customerCount = 2,
    this.note,
  });
}

final class ReserveTableEvent extends TableEvent {
  final String tableId;
  final String customerName;
  final String? phone;
  final int customerCount;
  final String? reservationTime;
  final String? note;

  const ReserveTableEvent({
    required this.tableId,
    required this.customerName,
    this.phone,
    this.customerCount = 2,
    this.reservationTime,
    this.note,
  });
}

final class CancelReservationEvent extends TableEvent {
  final String tableId;
  const CancelReservationEvent(this.tableId);
}

final class CheckOutTableEvent extends TableEvent {
  final String tableId;
  const CheckOutTableEvent(this.tableId);
}

final class DeleteTableEvent extends TableEvent {
  final String tableId;
  const DeleteTableEvent(this.tableId);
}

final class CreateTableGuestAccountEvent extends TableEvent {
  final String tableId;
  final String branchId;
  final String username;
  final String displayName;
  final String password;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const CreateTableGuestAccountEvent({
    required this.tableId,
    required this.branchId,
    required this.username,
    required this.displayName,
    required this.password,
    this.onSuccess,
    this.onError,
  });
}

final class UpdateTableGuestPasswordEvent extends TableEvent {
  final String tableId;
  final String? username;
  final String? password;
  final String? displayName;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const UpdateTableGuestPasswordEvent({
    required this.tableId,
    this.username,
    this.password,
    this.displayName,
    this.onSuccess,
    this.onError,
  });
}
