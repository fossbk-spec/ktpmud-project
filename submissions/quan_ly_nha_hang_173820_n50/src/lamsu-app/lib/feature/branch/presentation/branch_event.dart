part of 'branch_bloc.dart';

sealed class BranchEvent {
  const BranchEvent();
}

final class LoadBranchesEvent extends BranchEvent {
  final bool isRefresh;
  const LoadBranchesEvent({this.isRefresh = false});
}

final class SearchBranchEvent extends BranchEvent {
  final String query;
  const SearchBranchEvent(this.query);
}

final class FilterBranchStatusEvent extends BranchEvent {
  final String status;
  const FilterBranchStatusEvent(this.status);
}

final class ToggleBranchStatusEvent extends BranchEvent {
  final String branchId;
  final String currentStatus;
  const ToggleBranchStatusEvent({required this.branchId, required this.currentStatus});
}

final class CreateBranchSubmitEvent extends BranchEvent {
  final String branchCode;
  final String name;
  final String address;
  final String? phone;
  final String? openingTime;
  final String? closingTime;
  final String? description;
  final VoidCallback? onSuccess;

  const CreateBranchSubmitEvent({
    required this.branchCode,
    required this.name,
    required this.address,
    this.phone,
    this.openingTime,
    this.closingTime,
    this.description,
    this.onSuccess,
  });
}

final class CreateBranchManagerEvent extends BranchEvent {
  final String branchId;
  final String displayName;
  final String email;
  final String password;
  final String? phone;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const CreateBranchManagerEvent({
    required this.branchId,
    required this.displayName,
    required this.email,
    required this.password,
    this.phone,
    this.onSuccess,
    this.onError,
  });
}

final class UpdateBranchSubmitEvent extends BranchEvent {
  final String branchId;
  final String branchCode;
  final String name;
  final String address;
  final String? phone;
  final String? province;
  final String? ward;
  final String? openingTime;
  final String? closingTime;
  final String? description;
  final String? status;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const UpdateBranchSubmitEvent({
    required this.branchId,
    required this.branchCode,
    required this.name,
    required this.address,
    this.phone,
    this.province,
    this.ward,
    this.openingTime,
    this.closingTime,
    this.description,
    this.status,
    this.onSuccess,
    this.onError,
  });
}

final class RemoveBranchManagerEvent extends BranchEvent {
  final String branchId;
  final String? managerName;
  final VoidCallback? onSuccess;

  const RemoveBranchManagerEvent({
    required this.branchId,
    this.managerName,
    this.onSuccess,
  });
}
