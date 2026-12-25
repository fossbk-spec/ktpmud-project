import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/table/data/model/model_table.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class TableRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelTable>> getTables({String? branchId}) {
    return _service.get(
      endpoint: '/api/table',
      query: {
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
      },
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelTable>> createTable({
    required int tableNumber,
    required int capacity,
    String? status,
    String? branchId,
  }) {
    return _service.post(
      endpoint: '/api/table',
      data: {
        'tableNumber': tableNumber,
        'capacity': capacity,
        if (status != null && status.isNotEmpty) 'status': status,
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
      },
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelTable>> updateTable({
    required String id,
    int? tableNumber,
    int? capacity,
    String? status,
  }) {
    return _service.put(
      endpoint: '/api/table/$id',
      data: {
        if (tableNumber != null && tableNumber > 0) 'tableNumber': tableNumber,
        if (capacity != null && capacity > 0) 'capacity': capacity,
        if (status != null && status.isNotEmpty) 'status': status,
      },
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  /// Đón khách / Xếp bàn phục vụ ngay (Check-in)
  Future<Result<ModelTable>> checkInTable({
    required String id,
    required String customerName,
    String? phone,
    int? customerCount,
    String? note,
  }) {
    return _service.post(
      endpoint: '/api/table/$id/checkin',
      data: {
        'customerName': customerName,
        if (phone != null && phone.isNotEmpty) 'phone': phone,
        if (customerCount != null && customerCount > 0) 'customerCount': customerCount,
        if (note != null && note.isNotEmpty) 'note': note,
      },
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  /// Đặt bàn trước cho khách (Reservation)
  Future<Result<ModelTable>> reserveTable({
    required String id,
    String? customerName,
    String? phone,
    int? customerCount,
    String? reservationTime,
    String? note,
  }) {
    return _service.post(
      endpoint: '/api/table/$id/reserve',
      data: {
        if (customerName != null && customerName.isNotEmpty) 'customerName': customerName,
        if (phone != null && phone.isNotEmpty) 'phone': phone,
        if (customerCount != null && customerCount > 0) 'customerCount': customerCount,
        if (reservationTime != null && reservationTime.isNotEmpty) 'reservationTime': reservationTime,
        if (note != null && note.isNotEmpty) 'note': note,
      },
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  /// Hủy đặt bàn trước
  Future<Result<ModelTable>> cancelReservation(String id) {
    return _service.post(
      endpoint: '/api/table/$id/cancel-reservation',
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  /// Giải phóng bàn (Check-out)
  Future<Result<ModelTable>> checkOutTable(String id) {
    return _service.post(
      endpoint: '/api/table/$id/checkout',
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelTable>> deleteTable(String id) {
    return _service.delete(
      endpoint: '/api/table/$id',
      fromJson: (json) => ModelTable.fromJson(json),
      withToken: true,
    );
  }

  /// Cấp tài khoản Guest (máy tính bảng / web tại bàn)
  Future<Result<dynamic>> createTableGuestAccount({
    required String tableId,
    required String branchId,
    required String username,
    required String displayName,
    required String password,
  }) {
    return _service.post(
      endpoint: '/api/auth/register',
      data: {
        'role': 'guest',
        'tableId': tableId,
        'branchId': branchId,
        'username': username,
        'displayName': displayName,
        'password': password,
      },
      withToken: true,
    );
  }

  /// Lấy đơn hàng đang phục vụ của một bàn (chi tiết từng món khách gọi)
  Future<Result<ModelGuestOrder>> getActiveOrderByTable(String tableId) {
    return _service.get(
      endpoint: '/api/orders/table/$tableId',
      fromJson: (json) => ModelGuestOrder.fromJson(json),
      withToken: true,
    );
  }

  /// Cập nhật trạng thái từng món trong đơn (pending -> cooking -> ready -> served / cancelled)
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

  /// Thanh toán hóa đơn của bàn (chốt doanh thu & tự giải phóng bàn)
  Future<Result<dynamic>> payOrder({
    required String orderId,
    required String paymentMethod,
    num discountAmount = 0,
    String? note,
  }) {
    return _service.post(
      endpoint: '/api/orders/$orderId/pay',
      data: {
        'paymentMethod': paymentMethod,
        if (discountAmount > 0) 'discountAmount': discountAmount,
        if (note != null && note.isNotEmpty) 'note': note,
      },
      withToken: true,
    );
  }

  /// Cập nhật tên đăng nhập, tên hiển thị hoặc mật khẩu tài khoản máy bàn (Guest)
  Future<Result<dynamic>> updateTableGuestAccount({
    required String tableId,
    String? username,
    String? password,
    String? displayName,
  }) {
    return _service.put(
      endpoint: '/api/table/$tableId/guest-account',
      data: {
        if (username != null && username.isNotEmpty) 'username': username,
        if (password != null && password.isNotEmpty) 'password': password,
        if (displayName != null && displayName.isNotEmpty)
          'displayName': displayName,
      },
      withToken: true,
    );
  }
}
