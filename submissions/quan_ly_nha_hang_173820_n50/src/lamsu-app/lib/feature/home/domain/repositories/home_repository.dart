import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/home/data/model/model_dashboard.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';
import 'package:lamsu_app/feature/home/domain/entities/list_branch_entity.dart';

abstract interface class HomeRepository {
  Future<Result<ListBranchEntity>> getBranchAPI({String? status, String? branchId});
  Future<Result<DashboardOverviewEntity>> getDashboardOverview({String? branchId});
  Future<Result<List<PeakHourEntity>>> getPeakHours({String? branchId});
  Future<Result<List<BestSellerEntity>>> getBestSellers({String? branchId, int limit = 5});
  Future<Result<List<OperationalAlertEntity>>> getOperationalAlerts({String? branchId});
  Future<Result<ModelKitchenOrders>> getKitchenOrders({String? branchId});
  Future<Result<ModelGuestOrder>> updateOrderItemStatus({
    required String orderId,
    required String itemId,
    required String status,
  });
  Future<Result<ModelRevenueReport>> getRevenueReport({
    String? branchId,
    required String period,
    int? year,
    int? month,
  });
}
