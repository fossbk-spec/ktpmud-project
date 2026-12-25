import 'dart:async';
import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/common/live_sync_bus.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/home/data/model/model_dashboard.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';
import 'package:lamsu_app/feature/home/domain/entities/list_branch_entity.dart';
import 'package:lamsu_app/feature/home/domain/repositories/home_repository.dart';
import 'package:lamsu_app/feature/home/presentation/home_state.dart';
import 'package:lamsu_app/shared/share.g.dart';

part 'home_event.dart';

@injectable
class HomeBloc extends BaseBloc<HomeEvent, HomeState> {
  HomeBloc(this._repository) : super(const HomeState()) {
    on<GetBranchHomeEvent>(_onGetBranch);
    on<GetDashboardDataEvent>(_onGetDashboardData);
    on<RefreshDashboardEvent>(_onRefreshDashboard);
    on<SelectBranchDashboardEvent>(_onSelectBranch);

    final currentUser = publicApi.user;
    if (currentUser?.branchId != null) {
      add(GetBranchHomeEvent(branchId: currentUser!.branchId));
    }
    _userSubscription = publicApi.userStream.listen((user) {
      if (user?.branchId != null) {
        add(GetBranchHomeEvent(branchId: user!.branchId));
        add(GetDashboardDataEvent(branchId: user.branchId));
      }
    });

    // Tự động tải dữ liệu Dashboard kinh doanh hôm nay
    add(const GetDashboardDataEvent());
    _syncSubscription = LiveSyncBus.onDashboardChanged.listen((_) {
      if (!isClosed) {
        add(const RefreshDashboardEvent());
      }
    });
    _startPolling();
  }

  final HomeRepository _repository;
  late StreamSubscription _userSubscription;
  late StreamSubscription<void> _syncSubscription;
  Timer? _pollingTimer;
  bool _isFetchingDashboard = false;

  void _startPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = Timer.periodic(const Duration(seconds: 6), (_) {
      if (!isClosed && !_isFetchingDashboard) {
        final branchId = state.selectedBranchId ?? publicApi.user?.branchId;
        add(GetDashboardDataEvent(branchId: branchId, isRefresh: true));
      }
    });
  }

  Future<Result<ModelKitchenOrders>> fetchKitchenOrders() {
    final branchId = state.selectedBranchId ?? publicApi.user?.branchId;
    return _repository.getKitchenOrders(branchId: branchId);
  }

  Future<Result<ModelGuestOrder>> updateKitchenItemStatus({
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
      add(const RefreshDashboardEvent());
    }
    return res;
  }

  Future<Result<ModelRevenueReport>> fetchRevenueReport({
    String? branchId,
    required String period,
    int? year,
    int? month,
  }) {
    final effectiveBranchId =
        branchId ?? state.selectedBranchId ?? publicApi.user?.branchId;
    return _repository.getRevenueReport(
      branchId: effectiveBranchId,
      period: period,
      year: year,
      month: month,
    );
  }

  Future<void> _onSelectBranch(
    SelectBranchDashboardEvent event,
    Emitter<HomeState> emit,
  ) async {
    emit(state.copyWith(selectedBranchId: event.branchId));
    add(GetDashboardDataEvent(branchId: event.branchId));
  }

  Future<void> _onGetBranch(
    GetBranchHomeEvent event,
    Emitter<HomeState> emit,
  ) async {
    final branchId = event.branchId ?? state.selectedBranchId ?? publicApi.user?.branchId;

    await runNetworkCatching<ListBranchEntity>(
      action: () => _repository.getBranchAPI(branchId: branchId),
      loadingType: LoadingNetworkType.none,
      onSuccess: (data) {
        emit(state.copyWith(
          branch: data,
        ));
      },
    );
  }

  Future<void> _onGetDashboardData(
    GetDashboardDataEvent event,
    Emitter<HomeState> emit,
  ) async {
    if (_isFetchingDashboard && event.isRefresh) return;
    _isFetchingDashboard = true;

    final branchId = event.branchId ?? state.selectedBranchId ?? publicApi.user?.branchId;
    if (!event.isRefresh) {
      emit(state.copyWith(isLoading: true));
    }

    try {
      // 1. Lấy tổng quan KPIs hôm nay
      await runNetworkCatching<DashboardOverviewEntity>(
        action: () => _repository.getDashboardOverview(branchId: branchId),
        loadingType: LoadingNetworkType.none,
        onSuccess: (overviewData) {
          emit(state.copyWith(overview: overviewData));
        },
      );

      // 2. Lấy phân bổ giờ cao điểm
      await runNetworkCatching<List<PeakHourEntity>>(
        action: () => _repository.getPeakHours(branchId: branchId),
        loadingType: LoadingNetworkType.none,
        onSuccess: (peakHoursData) {
          emit(state.copyWith(peakHours: peakHoursData));
        },
      );

      // 3. Lấy món bán chạy nhất
      await runNetworkCatching<List<BestSellerEntity>>(
        action: () => _repository.getBestSellers(branchId: branchId),
        loadingType: LoadingNetworkType.none,
        onSuccess: (bestSellersData) {
          emit(state.copyWith(bestSellers: bestSellersData));
        },
      );

      // 4. Lấy cảnh báo vận hành ca trực
      await runNetworkCatching<List<OperationalAlertEntity>>(
        action: () => _repository.getOperationalAlerts(branchId: branchId),
        loadingType: LoadingNetworkType.none,
        onSuccess: (alertsData) {
          emit(state.copyWith(alerts: alertsData));
        },
      );
    } finally {
      _isFetchingDashboard = false;
      emit(state.copyWith(isLoading: false));
    }
  }

  Future<void> _onRefreshDashboard(
    RefreshDashboardEvent event,
    Emitter<HomeState> emit,
  ) async {
    final branchId = state.selectedBranchId ?? publicApi.user?.branchId;
    add(GetBranchHomeEvent(branchId: branchId));
    add(GetDashboardDataEvent(branchId: branchId, isRefresh: true));
  }

  @override
  Future<void> close() {
    _pollingTimer?.cancel();
    _syncSubscription.cancel();
    _userSubscription.cancel();
    return super.close();
  }
}
