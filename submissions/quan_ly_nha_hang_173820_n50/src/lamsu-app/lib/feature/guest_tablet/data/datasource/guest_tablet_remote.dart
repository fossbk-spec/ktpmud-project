import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/menu/data/model/model_menu_response.dart';
import 'package:lamsu_app/feature/table/data/model/model_table.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class GuestTabletRemote {
  static final instance = GuestTabletRemote();
  final NetworkService _service = NetworkModule.instance;

  /// Lấy thông tin bàn hiện tại của Tablet
  Future<Result<ModelTable>> getMyTable() {
    return _service.get(
      endpoint: '/api/table/my-table',
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy danh sách thực đơn (chỉ các món đang sẵn có)
  Future<Result<ModelMenuResponse>> getMenu({String? category, String? search}) {
    return _service.get(
      endpoint: '/api/menu',
      query: {
        'limit': 100,
        'isAvailable': 'true',
        if (category != null && category.isNotEmpty && category != 'Tất cả') 'category': category,
        if (search != null && search.isNotEmpty) 'search': search,
      },
      fromJson: (json) => ModelMenuResponse.fromJson(json),
      withToken: true,
    );
  }

  /// Lấy danh mục món ăn
  Future<Result<dynamic>> getCategories() {
    return _service.get(
      endpoint: '/api/menu/categories',
      withToken: true,
    );
  }

  /// Lấy đơn hàng đang phục vụ của bàn
  Future<Result<ModelGuestOrder>> getActiveOrder(String tableId) {
    return _service.get(
      endpoint: '/api/orders/table/$tableId',
      fromJson: (json) => ModelGuestOrder.fromJson(json),
      withToken: true,
    );
  }

  /// Gọi món hoặc thêm món vào bàn
  Future<Result<ModelGuestOrder>> createOrAppendOrder({
    required String tableId,
    required List<Map<String, dynamic>> items,
    String? note,
  }) {
    return _service.post(
      endpoint: '/api/orders',
      data: {
        'tableId': tableId,
        'items': items,
        if (note != null && note.isNotEmpty) 'note': note,
      },
      fromJson: (json) => ModelGuestOrder.fromJson(json),
      withToken: true,
    );
  }

  /// Xác nhận thanh toán hóa đơn bàn
  Future<Result<dynamic>> payOrder(String orderId, {String paymentMethod = 'banking'}) {
    return _service.post(
      endpoint: '/api/orders/$orderId/pay',
      data: {
        'paymentMethod': paymentMethod,
      },
      withToken: true,
    );
  }
}
