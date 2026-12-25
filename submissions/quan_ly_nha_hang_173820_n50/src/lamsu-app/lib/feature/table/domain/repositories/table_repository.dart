import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/table/domain/entities/table_entity.dart';

abstract interface class TableRepository {
  Future<Result<TableEntity>> getTables({String? branchId});
  Future<Result<TableEntity>> createTable({
    required int tableNumber,
    required int capacity,
    String? status,
    String? branchId,
  });
  Future<Result<TableEntity>> updateTable({
    required String id,
    int? tableNumber,
    int? capacity,
    String? status,
  });
  Future<Result<TableEntity>> checkInTable({
    required String id,
    required String customerName,
    String? phone,
    int? customerCount,
    String? note,
  });
  Future<Result<TableEntity>> reserveTable({
    required String id,
    String? customerName,
    String? phone,
    int? customerCount,
    String? reservationTime,
    String? note,
  });
  Future<Result<TableEntity>> cancelReservation(String id);
  Future<Result<TableEntity>> checkOutTable(String id);
  Future<Result<TableEntity>> deleteTable(String id);
  Future<Result<dynamic>> createTableGuestAccount({
    required String tableId,
    required String branchId,
    required String username,
    required String displayName,
    required String password,
  });
  Future<Result<ModelGuestOrder>> getActiveOrderByTable(String tableId);
  Future<Result<ModelGuestOrder>> updateOrderItemStatus({
    required String orderId,
    required String itemId,
    required String status,
  });
  Future<Result<dynamic>> payOrder({
    required String orderId,
    required String paymentMethod,
    num discountAmount = 0,
    String? note,
  });
  Future<Result<dynamic>> updateTableGuestAccount({
    required String tableId,
    String? username,
    String? password,
    String? displayName,
  });
}
