part of 'staff_bloc.dart';

sealed class StaffEvent {
  const StaffEvent();
}

final class InitStaffArgsEvent extends StaffEvent {
  final Object? args;
  const InitStaffArgsEvent(this.args);
}

final class FilterBranchStaffEvent extends StaffEvent {
  final String? branchId;
  final String? branchName;
  const FilterBranchStaffEvent({this.branchId, this.branchName});
}

final class GetStaffListEvent extends StaffEvent {
  final String? position;
  final String? status;
  final String? search;
  final String? branchId;
  final bool isLoading;

  const GetStaffListEvent({
    this.position,
    this.status,
    this.search,
    this.branchId,
    this.isLoading = true});
}

final class GetStaffPositionsEvent extends StaffEvent {
  const GetStaffPositionsEvent();
}

final class RefreshStaffEvent extends StaffEvent {
  const RefreshStaffEvent();
}

final class SearchStaffEvent extends StaffEvent {
  final String query;
  const SearchStaffEvent(this.query);
}

final class FilterPositionStaffEvent extends StaffEvent {
  final String position;
  const FilterPositionStaffEvent(this.position);
}

final class FilterStatusStaffEvent extends StaffEvent {
  final String status;
  const FilterStatusStaffEvent(this.status);
}
