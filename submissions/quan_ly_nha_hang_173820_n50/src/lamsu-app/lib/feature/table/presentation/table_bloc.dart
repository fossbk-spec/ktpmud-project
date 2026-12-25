import 'dart:async';
import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/live_sync_bus.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/table/domain/entities/table_entity.dart';
import 'package:lamsu_app/feature/table/domain/repositories/table_repository.dart';
import 'package:lamsu_app/feature/table/presentation/table_state.dart';

part 'table_event.dart';

@injectable
class TableBloc extends BaseBloc<TableEvent, TableState> {
  TableBloc(this._repository) : super(const TableState()) {
    on<GetTablesEvent>(_onGetTables);
    on<RefreshTablesEvent>(_onRefreshTables);
    on<FilterStatusTableEvent>(_onFilterStatus);
    on<FilterCapacityTableEvent>(_onFilterCapacity);
    on<SearchTableEvent>(_onSearchTable);
    on<ToggleViewModeEvent>(_onToggleViewMode);
    on<SelectTableEvent>(_onSelectTable);
    on<UpdateTableStatusEvent>(_onUpdateTableStatus);
    on<CreateTableEvent>(_onCreateTable);
    on<CheckInTableEvent>(_onCheckInTable);
    on<ReserveTableEvent>(_onReserveTable);
    on<CancelReservationEvent>(_onCancelReservation);
    on<CheckOutTableEvent>(_onCheckOutTable);
    on<DeleteTableEvent>(_onDeleteTable);
    on<CreateTableGuestAccountEvent>(_onCreateTableGuestAccount);
    on<UpdateTableGuestPasswordEvent>(_onUpdateTableGuestPassword);

    add(const GetTablesEvent());
    _syncSubscription = LiveSyncBus.onTablesChanged.listen((_) {
      if (!isClosed) {
        add(const GetTablesEvent(isLoading: false));
      }
    });
    _startPolling();
  }

  final TableRepository _repository;
  final TextEditingController searchController = TextEditingController();
  Timer? _searchDebounce;
  Timer? _pollingTimer;
  late StreamSubscription<void> _syncSubscription;
  bool _isFetchingTables = false;

  void _startPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = Timer.periodic(const Duration(seconds: 5), (_) {
      if (!isClosed && !_isFetchingTables) {
        add(const GetTablesEvent(isLoading: false));
      }
    });
  }

  Future<Result<ModelGuestOrder>> fetchTableOrder(String tableId) {
    return _repository.getActiveOrderByTable(tableId);
  }

  Future<Result<ModelGuestOrder>> updateOrderItemStatus({
    required String orderId,
    required String itemId,
    required String status,
  }) async {
    final res = await _repository.updateOrderItemStatus(
      orderId: orderId,
      itemId: itemId,
      status: status,
    );
    if (res is Success && !isClosed) {
      add(const GetTablesEvent(isLoading: false));
      LiveSyncBus.notifyDashboard();
    }
    return res;
  }

  Future<Result<dynamic>> payTableOrder({
    required String orderId,
    required String paymentMethod,
  }) async {
    final res = await _repository.payOrder(
      orderId: orderId,
      paymentMethod: paymentMethod,
    );
    if (res is Success && !isClosed) {
      add(const GetTablesEvent(isLoading: false));
      LiveSyncBus.notifyDashboard();
    }
    return res;
  }

  List<TableDataEntity> _filterList({
    required List<TableDataEntity> allTables,
    required String status,
    required int? capacity,
    required String search,
  }) {
    return allTables.where((table) {
      // 1. Status filter
      if (status != 'all' && (table.status?.toLowerCase() != status.toLowerCase())) {
        return false;
      }

      // 2. Capacity filter
      if (capacity != null && table.capacity != capacity) {
        return false;
      }

      // 3. Search query (tableNumber, branchName, customerName, or phone)
      if (search.trim().isNotEmpty) {
        final query = search.trim().toLowerCase();
        final tableNumStr = table.tableNumber?.toString() ?? '';
        final branchStr = table.branchName?.toLowerCase() ?? '';
        final custName = table.customerName?.toLowerCase() ?? '';
        final resName = table.reservationCustomerName?.toLowerCase() ?? '';
        final phone = table.customerPhone?.toLowerCase() ?? table.reservationPhone?.toLowerCase() ?? '';

        final matchesNum = tableNumStr.contains(query) || 'bàn $tableNumStr'.contains(query);
        final matchesBranch = branchStr.contains(query);
        final matchesCust = custName.contains(query) || resName.contains(query);
        final matchesPhone = phone.contains(query);

        if (!matchesNum && !matchesBranch && !matchesCust && !matchesPhone) {
          return false;
        }
      }

      return true;
    }).toList();
  }

  Future<void> _onGetTables(
    GetTablesEvent event,
    Emitter<TableState> emit,
  ) async {
    if (_isFetchingTables && !event.isLoading) return;
    _isFetchingTables = true;
    emit(state.copyWith(isLoading: event.isLoading));

    try {
      await runNetworkCatching<TableEntity>(
        action: () => _repository.getTables(branchId: event.branchId),
        loadingType: LoadingNetworkType.none,
        onSuccess: (response) {
          final tables = response.data ?? [];
          final filtered = _filterList(
            allTables: tables,
            status: state.selectedStatus,
            capacity: state.selectedCapacity,
            search: state.searchKeyword,
          );
          emit(state.copyWith(
            tableResponse: response,
            tables: tables,
            filteredTables: filtered,
            isLoading: false,
          ));
        },
        onFailure: (code, message, res) {
          emit(state.copyWith(isLoading: false));
        },
      );
    } finally {
      _isFetchingTables = false;
    }
  }

  Future<void> _onRefreshTables(
    RefreshTablesEvent event,
    Emitter<TableState> emit,
  ) async {
    add(const GetTablesEvent(isLoading: false));
  }

  void _onFilterStatus(
    FilterStatusTableEvent event,
    Emitter<TableState> emit,
  ) {
    final newStatus = event.status;
    final filtered = _filterList(
      allTables: state.tables,
      status: newStatus,
      capacity: state.selectedCapacity,
      search: state.searchKeyword,
    );
    emit(state.copyWith(
      selectedStatus: newStatus,
      filteredTables: filtered,
    ));
  }

  void _onFilterCapacity(
    FilterCapacityTableEvent event,
    Emitter<TableState> emit,
  ) {
    final newCapacity = event.capacity;
    final filtered = _filterList(
      allTables: state.tables,
      status: state.selectedStatus,
      capacity: newCapacity,
      search: state.searchKeyword,
    );
    emit(state.copyWith(
      selectedCapacity: newCapacity,
      filteredTables: filtered,
    ));
  }

  void _onSearchTable(
    SearchTableEvent event,
    Emitter<TableState> emit,
  ) {
    _searchDebounce?.cancel();
    final query = event.query;
    emit(state.copyWith(searchKeyword: query));

    _searchDebounce = Timer(const Duration(milliseconds: 200), () {
      final filtered = _filterList(
        allTables: state.tables,
        status: state.selectedStatus,
        capacity: state.selectedCapacity,
        search: query,
      );
      emit(state.copyWith(filteredTables: filtered));
    });
  }

  void _onToggleViewMode(
    ToggleViewModeEvent event,
    Emitter<TableState> emit,
  ) {
    emit(state.copyWith(isGridView: !state.isGridView));
  }

  void _onSelectTable(
    SelectTableEvent event,
    Emitter<TableState> emit,
  ) {
    emit(state.copyWith(selectedTable: event.table));
  }

  Future<void> _onUpdateTableStatus(
    UpdateTableStatusEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.updateTable(
        id: event.tableId,
        status: event.newStatus,
      ),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Cập nhật trạng thái bàn thành công');
        add(const GetTablesEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  Future<void> _onCreateTable(
    CreateTableEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.createTable(
        tableNumber: event.tableNumber,
        capacity: event.capacity,
        status: event.status ?? 'available',
      ),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Thêm bàn ${event.tableNumber} thành công');
        add(const GetTablesEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  /// Đón khách / Xếp bàn phục vụ ngay (Check-in)
  Future<void> _onCheckInTable(
    CheckInTableEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.checkInTable(
        id: event.tableId,
        customerName: event.customerName,
        phone: event.phone,
        customerCount: event.customerCount,
        note: event.note,
      ),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Đã xếp bàn thành công cho khách ${event.customerName}');
        add(const GetTablesEvent(isLoading: false));
        LiveSyncBus.notifyDashboard();
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  /// Đặt bàn trước cho khách (Reservation)
  Future<void> _onReserveTable(
    ReserveTableEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.reserveTable(
        id: event.tableId,
        customerName: event.customerName,
        phone: event.phone,
        customerCount: event.customerCount,
        reservationTime: event.reservationTime,
        note: event.note,
      ),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Đặt trước bàn thành công cho ${event.customerName}');
        add(const GetTablesEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  /// Hủy đặt bàn trước
  Future<void> _onCancelReservation(
    CancelReservationEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.cancelReservation(event.tableId),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Đã hủy đặt bàn thành công');
        add(const GetTablesEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  /// Giải phóng bàn (Check-out)
  Future<void> _onCheckOutTable(
    CheckOutTableEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.checkOutTable(event.tableId),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Đã giải phóng bàn thành công');
        add(const GetTablesEvent(isLoading: false));
        LiveSyncBus.notifyDashboard();
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  Future<void> _onDeleteTable(
    DeleteTableEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<TableEntity>(
      action: () => _repository.deleteTable(event.tableId),
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (res) {
        successSnackBar('Xóa bàn thành công');
        add(const GetTablesEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  Future<void> _onCreateTableGuestAccount(
    CreateTableGuestAccountEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<dynamic>(
      action: () => _repository.createTableGuestAccount(
        tableId: event.tableId,
        branchId: event.branchId,
        username: event.username,
        displayName: event.displayName,
        password: event.password,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        successSnackBar(
          'Tạo tài khoản máy bàn "${event.username}" thành công!',
        );
        add(const GetTablesEvent(isLoading: false));
        event.onSuccess?.call();
      },
      onFailure: (code, message, res) {
        final serverMsg = (res is Map && res['message'] != null)
            ? res['message'].toString()
            : message;
        event.onError?.call(serverMsg);
      },
    );
  }

  Future<void> _onUpdateTableGuestPassword(
    UpdateTableGuestPasswordEvent event,
    Emitter<TableState> emit,
  ) async {
    await runNetworkCatching<dynamic>(
      action: () => _repository.updateTableGuestAccount(
        tableId: event.tableId,
        username: event.username,
        password: event.password,
        displayName: event.displayName,
      ),
      loadingType: LoadingNetworkType.none,
      onSuccess: (_) {
        successSnackBar('Cập nhật tài khoản máy bàn thành công!');
        add(const GetTablesEvent(isLoading: false));
        event.onSuccess?.call();
      },
      onFailure: (code, message, res) {
        final serverMsg = (res is Map && res['message'] != null)
            ? res['message'].toString()
            : message;
        event.onError?.call(serverMsg);
      },
    );
  }

  @override
  Future<void> close() {
    _pollingTimer?.cancel();
    _syncSubscription.cancel();
    _searchDebounce?.cancel();
    searchController.dispose();
    return super.close();
  }
}
