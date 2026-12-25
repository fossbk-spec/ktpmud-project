import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/home/data/datasource/home_remote.dart';
import 'package:lamsu_app/feature/home/data/model/model_dashboard.dart';
import 'package:lamsu_app/feature/home/data/model/model_list_branch.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';
import 'package:lamsu_app/feature/home/domain/entities/list_branch_entity.dart';
import 'package:lamsu_app/feature/home/domain/repositories/home_repository.dart';

@LazySingleton(as: HomeRepository)
class HomeRepositoryImpl implements HomeRepository {
  final HomeRemote _remote;

  const HomeRepositoryImpl(this._remote);

  @override
  Future<Result<ListBranchEntity>> getBranchAPI({String? status, String? branchId}) async {
    final result = await _remote.getBranch(status, branchId);
    return result.toEntity().map((list) => list.firstOrNull ?? const ListBranchEntity());
  }

  @override
  Future<Result<DashboardOverviewEntity>> getDashboardOverview({String? branchId}) {
    return _remote.getDashboardOverview(branchId: branchId).toEntity();
  }

  @override
  Future<Result<List<PeakHourEntity>>> getPeakHours({String? branchId}) {
    return _remote.getPeakHours(branchId: branchId).toEntity();
  }

  @override
  Future<Result<List<BestSellerEntity>>> getBestSellers({String? branchId, int limit = 5}) {
    return _remote.getBestSellers(branchId: branchId, limit: limit).toEntity();
  }

  @override
  Future<Result<List<OperationalAlertEntity>>> getOperationalAlerts({String? branchId}) {
    return _remote.getOperationalAlerts(branchId: branchId).toEntity();
  }

  @override
  Future<Result<ModelKitchenOrders>> getKitchenOrders({String? branchId}) {
    return _remote.getKitchenOrders(branchId: branchId);
  }

  @override
  Future<Result<ModelGuestOrder>> updateOrderItemStatus({
    required String orderId,
    required String itemId,
    required String status,
  }) {
    return _remote.updateOrderItemStatus(
      orderId: orderId,
      itemId: itemId,
      status: status,
    );
  }

  @override
  Future<Result<ModelRevenueReport>> getRevenueReport({
    String? branchId,
    required String period,
    int? year,
    int? month,
  }) {
    return _remote.getRevenueReport(
      branchId: branchId,
      period: period,
      year: year,
      month: month,
    );
  }
}
