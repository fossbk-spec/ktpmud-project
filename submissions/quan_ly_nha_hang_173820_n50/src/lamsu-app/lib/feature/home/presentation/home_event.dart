part of 'home_bloc.dart';

sealed class HomeEvent {
  const HomeEvent();
}

final class GetBranchHomeEvent extends HomeEvent {
  final String? branchId;
  const GetBranchHomeEvent({this.branchId});
}

final class GetDashboardDataEvent extends HomeEvent {
  final String? branchId;
  final bool isRefresh;
  const GetDashboardDataEvent({this.branchId, this.isRefresh = false});
}

final class RefreshDashboardEvent extends HomeEvent {
  const RefreshDashboardEvent();
}

final class SelectBranchDashboardEvent extends HomeEvent {
  final String? branchId;
  const SelectBranchDashboardEvent({this.branchId});
}
