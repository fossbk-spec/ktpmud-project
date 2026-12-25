import 'dart:async';
import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';
import 'package:lamsu_app/feature/staff/domain/repositories/staff_repository.dart';
import 'package:lamsu_app/feature/staff/presentation/staff_state.dart';

part 'staff_event.dart';

@injectable
class StaffBloc extends BaseBloc<StaffEvent, StaffState> {
  StaffBloc(this._repository) : super(const StaffState()) {
    on<InitStaffArgsEvent>(_onInitArgs);
    on<FilterBranchStaffEvent>(_onFilterBranch);
    on<GetStaffListEvent>(_onGetStaffList);
    on<GetStaffPositionsEvent>(_onGetStaffPositions);
    on<RefreshStaffEvent>(_onRefreshStaff);
    on<SearchStaffEvent>(_onSearchStaff);
    on<FilterPositionStaffEvent>(_onFilterPosition);
    on<FilterStatusStaffEvent>(_onFilterStatus);

    add(const GetStaffListEvent());
    add(const GetStaffPositionsEvent());
  }

  final StaffRepository _repository;
  final TextEditingController searchController = TextEditingController();
  Timer? _searchDebounce;

  Future<void> _fetchStaffList({
    required Emitter<StaffState> emit,
    String? position,
    String? status,
    String? search,
    String? branchId,
    bool isLoading = true
  }) async {
    final targetPosition = position ?? state.selectedPosition;
    final targetStatus = status ?? state.selectedStatus;
    final targetSearch = search ?? state.searchKeyword;
    final targetBranchId = branchId ?? state.selectedBranchId;

    emit(state.copyWith(
      selectedPosition: targetPosition,
      selectedStatus: targetStatus,
      searchKeyword: targetSearch,
      selectedBranchId: targetBranchId,
    ));

    await runNetworkCatching<StaffEntity>(
      action: () => _repository.getStaffList(
        branchId: (targetBranchId == null || targetBranchId.isEmpty || targetBranchId == 'all')
            ? null
            : targetBranchId,
        position: targetPosition == 'all' ? null : targetPosition,
        status: targetStatus == 'all' ? null : targetStatus,
        search: targetSearch.trim().isEmpty ? null : targetSearch.trim(),
      ),
      loadingType: isLoading
          ? LoadingNetworkType.normal : LoadingNetworkType.none,
      onSuccess: (data) {
        final staffList = data.data ?? [];
        emit(state.copyWith(
          staffResponse: data,
          staffs: staffList,
          filteredStaffs: staffList,
        ));
      },
      onFailure: (code, message, res) {
        // emit(state.copyWith(isLoading: false));
      },
    );
  }

  Future<void> _onInitArgs(
    InitStaffArgsEvent event,
    Emitter<StaffState> emit,
  ) async {
    final args = event.args;
    if (args == null) return;

    String? branchId;
    String? branchName;

    if (args is BranchItemEntity) {
      branchId = args.idBranch;
      branchName = args.name;
    } else if (args is Map) {
      branchId = args['branchId']?.toString() ?? args['idBranch']?.toString();
      branchName = args['branchName']?.toString() ?? args['name']?.toString();
    } else if (args is String) {
      branchId = args;
    }

    if (branchId != null && branchId.isNotEmpty) {
      if (state.selectedBranchId == branchId && state.selectedBranchName == branchName) {
        return;
      }
      emit(state.copyWith(
        selectedBranchId: branchId,
        selectedBranchName: branchName,
      ));
      await _fetchStaffList(
        emit: emit,
        branchId: branchId,
        isLoading: true,
      );
    }
  }

  Future<void> _onFilterBranch(
    FilterBranchStaffEvent event,
    Emitter<StaffState> emit,
  ) async {
    emit(state.copyWith(
      selectedBranchId: event.branchId,
      selectedBranchName: event.branchName,
    ));
    await _fetchStaffList(
      emit: emit,
      branchId: event.branchId,
      isLoading: true,
    );
  }

  Future<void> _onGetStaffList(
    GetStaffListEvent event,
    Emitter<StaffState> emit,
  ) async {
    await _fetchStaffList(
      emit: emit,
      position: event.position,
      status: event.status,
      search: event.search,
      branchId: event.branchId,
      isLoading: event.isLoading
    );
  }

  Future<void> _onGetStaffPositions(
    GetStaffPositionsEvent event,
    Emitter<StaffState> emit,
  ) async {
    await runNetworkCatching<List<StaffPositionEntity>>(
      action: () => _repository.getStaffPositions(),
      loadingType: LoadingNetworkType.none,
      onSuccess: (positions) {
        emit(state.copyWith(positions: positions));
      },
    );
  }

  Future<void> _onRefreshStaff(
    RefreshStaffEvent event,
    Emitter<StaffState> emit,
  ) async {
    add(const GetStaffPositionsEvent());
    await _fetchStaffList(
      emit: emit,
      branchId: state.selectedBranchId,
      isLoading: false
    );
  }

  void _onSearchStaff(
    SearchStaffEvent event,
    Emitter<StaffState> emit,
  ) {
    _searchDebounce?.cancel();
    final query = event.query;
    emit(state.copyWith(searchKeyword: query));
    _searchDebounce = Timer(const Duration(milliseconds: 350), () {
      add(GetStaffListEvent(
        search: query,
        branchId: state.selectedBranchId,
        isLoading: false,
      ));
    });
  }

  Future<void> _onFilterPosition(
    FilterPositionStaffEvent event,
    Emitter<StaffState> emit,
  ) async {
    await _fetchStaffList(
      emit: emit,
      position: event.position,
      isLoading: false
    );
  }

  Future<void> _onFilterStatus(
    FilterStatusStaffEvent event,
    Emitter<StaffState> emit,
  ) async {
    await _fetchStaffList(
      emit: emit,
      status: event.status,
      isLoading: false
    );
  }

  @override
  Future<void> close() {
    _searchDebounce?.cancel();
    searchController.dispose();
    return super.close();
  }
}
