import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/table/data/datasource/table_remote.dart';
import 'package:lamsu_app/feature/table/data/model/model_table.dart';
import 'package:lamsu_app/feature/table/domain/entities/table_entity.dart';
import 'package:lamsu_app/feature/table/domain/repositories/table_repository.dart';

@LazySingleton(as: TableRepository)
class TableRepositoryImpl implements TableRepository {
  final TableRemote _remote;

  const TableRepositoryImpl(this._remote);

  @override
  Future<Result<TableEntity>> getTables({String? branchId}) {
    return _remote.getTables(branchId: branchId).toEntity();
  }

  @override
  Future<Result<TableEntity>> createTable({
    required int tableNumber,
    required int capacity,
    String? status,
    String? branchId,
  }) {
    return _remote
        .createTable(
          tableNumber: tableNumber,
          capacity: capacity,
          status: status,
          branchId: branchId,
        )
        .toEntity();
  }

  @override
  Future<Result<TableEntity>> updateTable({
    required String id,
    int? tableNumber,
    int? capacity,
    String? status,
  }) {
    return _remote
        .updateTable(
          id: id,
          tableNumber: tableNumber,
          capacity: capacity,
          status: status,
        )
        .toEntity();
  }

  @override
  Future<Result<TableEntity>> checkInTable({
    required String id,
    required String customerName,
    String? phone,
    int? customerCount,
    String? note,
  }) {
    return _remote
        .checkInTable(
          id: id,
          customerName: customerName,
          phone: phone,
          customerCount: customerCount,
          note: note,
        )
        .toEntity();
  }

  @override
  Future<Result<TableEntity>> reserveTable({
    required String id,
    String? customerName,
    String? phone,
    int? customerCount,
    String? reservationTime,
    String? note,
  }) {
    return _remote
        .reserveTable(
          id: id,
          customerName: customerName,
          phone: phone,
          customerCount: customerCount,
          reservationTime: reservationTime,
          note: note,
        )
        .toEntity();
  }

  @override
  Future<Result<TableEntity>> cancelReservation(String id) {
    return _remote.cancelReservation(id).toEntity();
  }

  @override
  Future<Result<TableEntity>> checkOutTable(String id) {
    return _remote.checkOutTable(id).toEntity();
  }

  @override
  Future<Result<TableEntity>> deleteTable(String id) {
    return _remote.deleteTable(id).toEntity();
  }

  @override
  Future<Result<dynamic>> createTableGuestAccount({
    required String tableId,
    required String branchId,
    required String username,
    required String displayName,
    required String password,
  }) {
    return _remote.createTableGuestAccount(
      tableId: tableId,
      branchId: branchId,
      username: username,
      displayName: displayName,
      password: password,
    );
  }

  @override
  Future<Result<ModelGuestOrder>> getActiveOrderByTable(String tableId) {
    return _remote.getActiveOrderByTable(tableId);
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
  Future<Result<dynamic>> payOrder({
    required String orderId,
    required String paymentMethod,
    num discountAmount = 0,
    String? note,
  }) {
    return _remote.payOrder(
      orderId: orderId,
      paymentMethod: paymentMethod,
      discountAmount: discountAmount,
      note: note,
    );
  }

  @override
  Future<Result<dynamic>> updateTableGuestAccount({
    required String tableId,
    String? username,
    String? password,
    String? displayName,
  }) {
    return _remote.updateTableGuestAccount(
      tableId: tableId,
      username: username,
      password: password,
      displayName: displayName,
    );
  }
}
