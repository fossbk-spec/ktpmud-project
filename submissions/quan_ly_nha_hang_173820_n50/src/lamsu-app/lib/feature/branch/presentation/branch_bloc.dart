import 'dart:async';
import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/live_sync_bus.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';
import 'package:lamsu_app/feature/branch/domain/repositories/branch_repository.dart';
import 'package:lamsu_app/feature/branch/presentation/branch_state.dart';

part 'branch_event.dart';

@injectable
class BranchBloc extends BaseBloc<BranchEvent, BranchState> {
  BranchBloc(this._repository) : super(const BranchState()) {
    on<LoadBranchesEvent>(_onLoadBranches);
    on<SearchBranchEvent>(_onSearchBranch);
    on<FilterBranchStatusEvent>(_onFilterStatus);
    on<ToggleBranchStatusEvent>(_onToggleStatus);
    on<CreateBranchSubmitEvent>(_onCreateBranch);
    on<CreateBranchManagerEvent>(_onCreateBranchManager);
    on<UpdateBranchSubmitEvent>(_onUpdateBranch);
    on<RemoveBranchManagerEvent>(_onRemoveBranchManager);

    add(const LoadBranchesEvent());
  }

  final BranchRepository _repository;
  final TextEditingController searchController = TextEditingController();

  Future<void> _onLoadBranches(
    LoadBranchesEvent event,
    Emitter<BranchState> emit,
  ) async {
    if (!event.isRefresh) {
      emit(state.copyWith(isLoading: true));
    }

    await runNetworkCatching<List<BranchItemEntity>>(
      action: () => _repository.getBranches(
        status: state.statusFilter,
        search: state.searchQuery,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (data) {
        emit(state.copyWith(branches: data, isLoading: false));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isLoading: false));
      },
    );
  }

  Future<void> _onSearchBranch(
    SearchBranchEvent event,
    Emitter<BranchState> emit,
  ) async {
    emit(state.copyWith(searchQuery: event.query));
    add(const LoadBranchesEvent(isRefresh: true));
  }

  Future<void> _onFilterStatus(
    FilterBranchStatusEvent event,
    Emitter<BranchState> emit,
  ) async {
    emit(state.copyWith(statusFilter: event.status));
    add(const LoadBranchesEvent(isRefresh: true));
  }

  Future<void> _onToggleStatus(
    ToggleBranchStatusEvent event,
    Emitter<BranchState> emit,
  ) async {
    final nextStatus = event.currentStatus.toLowerCase() == 'active' ? 'inactive' : 'active';
    emit(state.copyWith(isActionLoading: true));

    await runNetworkCatching<dynamic>(
      action: () => _repository.updateBranchStatus(
        branchId: event.branchId,
        status: nextStatus,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        successSnackBar(nextStatus == 'active'
            ? 'Đã mở cửa hoạt động chi nhánh'
            : 'Đã tạm đóng chi nhánh');
        add(const LoadBranchesEvent(isRefresh: true));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        errorSnackBar(message);
      },
    );
  }

  Future<void> _onCreateBranch(
    CreateBranchSubmitEvent event,
    Emitter<BranchState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));

    await runNetworkCatching<dynamic>(
      action: () => _repository.createBranch(
        branchCode: event.branchCode,
        name: event.name,
        address: event.address,
        phone: event.phone,
        openingTime: event.openingTime,
        closingTime: event.closingTime,
        description: event.description,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        successSnackBar('Tạo chi nhánh mới thành công!');
        event.onSuccess?.call();
        add(const LoadBranchesEvent(isRefresh: true));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        errorSnackBar(message);
      },
    );
  }

  Future<void> _onCreateBranchManager(
    CreateBranchManagerEvent event,
    Emitter<BranchState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));

    await runNetworkCatching<dynamic>(
      action: () => _repository.createBranchManager(
        branchId: event.branchId,
        displayName: event.displayName,
        email: event.email,
        password: event.password,
        phone: event.phone,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        successSnackBar('Tạo tài khoản quản lý "${event.displayName}" thành công!');
        event.onSuccess?.call();
        add(const LoadBranchesEvent(isRefresh: true));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        event.onError?.call(message);
      },
    );
  }

  Future<void> _onUpdateBranch(
    UpdateBranchSubmitEvent event,
    Emitter<BranchState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));

    final body = <String, dynamic>{
      'branchCode': event.branchCode,
      'name': event.name,
      'address': event.address,
      'phone': event.phone ?? '',
      'province': event.province ?? '',
      'ward': event.ward ?? '',
      'openingTime': event.openingTime ?? '08:00',
      'closingTime': event.closingTime ?? '23:00',
      'description': event.description ?? '',
      if (event.status != null && event.status!.isNotEmpty)
        'status': event.status,
    };

    await runNetworkCatching<dynamic>(
      action: () => _repository.updateBranch(
        branchId: event.branchId,
        body: body,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        successSnackBar('Cập nhật chi nhánh "${event.name}" thành công!');
        event.onSuccess?.call();
        add(const LoadBranchesEvent(isRefresh: true));
        LiveSyncBus.notifyDashboard();
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        event.onError?.call(message);
      },
    );
  }

  Future<void> _onRemoveBranchManager(
    RemoveBranchManagerEvent event,
    Emitter<BranchState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));

    await runNetworkCatching<dynamic>(
      action: () => _repository.removeBranchManager(event.branchId),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        final label = event.managerName != null && event.managerName!.isNotEmpty
            ? ' "${event.managerName}"'
            : '';
        successSnackBar('Đã gỡ tài khoản quản lý$label khỏi chi nhánh');
        event.onSuccess?.call();
        add(const LoadBranchesEvent(isRefresh: true));
        LiveSyncBus.notifyDashboard();
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        final serverMsg = (res is Map && res['message'] != null)
            ? res['message'].toString()
            : (code == 404
                ? 'Server chưa có API gỡ quản lý (404). Vui lòng khởi động lại lamsu-server (npm start).'
                : message);
        coreDialog(
          title: 'Không thể gỡ quản lý',
          body: Text(serverMsg),
        );
      },
    );
  }

  @override
  Future<void> close() {
    searchController.dispose();
    return super.close();
  }
}
