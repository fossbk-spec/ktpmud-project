import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/home/data/model/model_dashboard.dart';
import 'package:lamsu_app/feature/home/data/model/model_list_branch.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class HomeRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelListBranch>> getBranch(String? status, String? branchId) {
    return _service.get(
      endpoint: '/api/branch/',
      query: {
        'status': status,
        'branchId': branchId,
      },
      fromJson: (json) => ModelListBranch.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy tổng quan kinh doanh hôm nay (KPIs, doanh thu, đơn hàng, bàn)
  Future<Result<ModelDashboardOverview>> getDashboardOverview({String? branchId}) {
    return _service.get(
      endpoint: '/api/dashboard/overview',
      query: {
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
      },
      fromJson: (json) => ModelDashboardOverview.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy phân bổ lưu lượng theo khung giờ
  Future<Result<ModelPeakHours>> getPeakHours({String? branchId}) {
    return _service.get(
      endpoint: '/api/dashboard/peak-hours',
      query: {
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
      },
      fromJson: (json) => ModelPeakHours.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy top 5 món bán chạy nhất hôm nay
  Future<Result<ModelBestSellers>> getBestSellers({String? branchId, int limit = 5}) {
    return _service.get(
      endpoint: '/api/dashboard/best-sellers',
      query: {
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
        'limit': limit,
      },
      fromJson: (json) => ModelBestSellers.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy cảnh báo vận hành ca trực
  Future<Result<ModelOperationalAlerts>> getOperationalAlerts({String? branchId}) {
    return _service.get(
      endpoint: '/api/dashboard/alerts',
      query: {
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
      },
      fromJson: (json) => ModelOperationalAlerts.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy danh sách món cần chế biến cho Bếp KDS (FIFO)
  Future<Result<ModelKitchenOrders>> getKitchenOrders({String? branchId}) {
    return _service.get(
      endpoint: '/api/orders/kitchen',
      query: {
        if (branchId != null && branchId.isNotEmpty && branchId != 'all')
          'branchId': branchId,
      },
      fromJson: (json) => ModelKitchenOrders.fromJson(json),
      withToken: true,
    );
  }

  /// Cập nhật trạng thái món từ màn hình Bếp KDS
  Future<Result<ModelGuestOrder>> updateOrderItemStatus({
    required String orderId,
    required String itemId,
    required String status,
  }) {
    return _service.patch(
      endpoint: '/api/orders/$orderId/items/$itemId/status',
      data: {'status': status},
      fromJson: (json) => ModelGuestOrder.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy báo cáo doanh thu chi tiết (theo hôm nay, 1 tháng cụ thể hoặc từng tháng trong năm)
  Future<Result<ModelRevenueReport>> getRevenueReport({
    String? branchId,
    required String period,
    int? year,
    int? month,
  }) {
    return _service.get(
      endpoint: '/api/dashboard/revenue-report',
      query: {
        if (branchId != null && branchId.isNotEmpty && branchId != 'all')
          'branchId': branchId,
        'period': period,
        if (year != null) 'year': year,
        if (month != null) 'month': month,
      },
      fromJson: (json) => ModelRevenueReport.fromJson(json),
      withToken: true,
    );
  }
}
