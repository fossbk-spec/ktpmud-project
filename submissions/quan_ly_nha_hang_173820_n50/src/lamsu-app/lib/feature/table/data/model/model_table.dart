import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/table_entity.dart';

class ModelTable {
  String? status;
  String? message;
  List<TableData>? data;

  ModelTable({this.status, this.message, this.data});

  ModelTable.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] != null) {
      data = <TableData>[];
      if (json['data'] is List) {
        json['data'].forEach((v) {
          data!.add(TableData.fromJson(v));
        });
      } else if (json['data'] is Map<String, dynamic>) {
        data!.add(TableData.fromJson(json['data']));
      }
    }
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> result = <String, dynamic>{};
    result['status'] = status;
    result['message'] = message;
    if (data != null) {
      result['data'] = data!.map((v) => v.toJson()).toList();
    }
    return result;
  }
}

class TableData {
  @entityField
  int? tableNumber;
  @entityField
  int? capacity;
  @entityField
  String? status;
  @entityField
  String? branchId;
  @entityField
  String? branchName;
  @entityField
  String? branchCode;
  @entityField
  String? createdAt;
  @entityField
  String? updatedAt;
  @entityField
  String? tableId;

  // Active Order info if table is occupied
  @entityField
  String? orderId;
  @entityField
  String? orderCode;
  @entityField
  num? orderTotalAmount;
  @entityField
  int? orderItemCount;
  @entityField
  String? orderCreatedAt;

  // Customer session info (đang dùng bữa tại bàn)
  @entityField
  String? customerName;
  @entityField
  String? customerPhone;
  @entityField
  int? customerCount;
  @entityField
  String? customerCheckInTime;
  @entityField
  String? customerNote;

  // Reservation info (đặt bàn trước)
  @entityField
  String? reservationCustomerName;
  @entityField
  String? reservationPhone;
  @entityField
  int? reservationCustomerCount;
  @entityField
  String? reservationTime;
  @entityField
  String? reservationNote;

  // Guest tablet account info
  @entityField
  String? guestUserId;
  @entityField
  String? guestUsername;
  @entityField
  String? guestDisplayName;
  @entityField
  String? guestPassword;

  TableData({
    this.tableNumber,
    this.capacity,
    this.status,
    this.branchId,
    this.branchName,
    this.branchCode,
    this.createdAt,
    this.updatedAt,
    this.tableId,
    this.orderId,
    this.orderCode,
    this.orderTotalAmount,
    this.orderItemCount,
    this.orderCreatedAt,
    this.customerName,
    this.customerPhone,
    this.customerCount,
    this.customerCheckInTime,
    this.customerNote,
    this.reservationCustomerName,
    this.reservationPhone,
    this.reservationCustomerCount,
    this.reservationTime,
    this.reservationNote,
    this.guestUserId,
    this.guestUsername,
    this.guestDisplayName,
    this.guestPassword,
  });

  TableData.fromJson(Map<String, dynamic> json) {
    tableNumber = json['tableNumber'] is int
        ? json['tableNumber']
        : int.tryParse(json['tableNumber']?.toString() ?? '');
    capacity = json['capacity'] is int
        ? json['capacity']
        : int.tryParse(json['capacity']?.toString() ?? '');
    status = json['status'];
    if (json['branchId'] is Map) {
      branchId = json['branchId']['idBranch'] ?? json['branchId']['_id']?.toString();
      branchName = json['branchId']['name']?.toString();
      branchCode = json['branchId']['branchCode']?.toString();
    } else {
      branchId = json['branchId']?.toString();
    }
    createdAt = json['createdAt']?.toString();
    updatedAt = json['updatedAt']?.toString();
    tableId = (json['tableId'] ?? json['idTable'] ?? json['_id'])?.toString();

    // Parse active order if table is occupied
    if (json['activeOrder'] is Map) {
      final ord = json['activeOrder'] as Map<String, dynamic>;
      orderId = (ord['idOrder'] ?? ord['_id'])?.toString();
      orderCode = ord['orderCode']?.toString();
      orderTotalAmount = ord['finalAmount'] ?? ord['totalAmount'];
      orderItemCount = ord['itemCount'] is int
          ? ord['itemCount']
          : int.tryParse(ord['itemCount']?.toString() ?? '');
      orderCreatedAt = ord['createdAt']?.toString();
    }

    // Parse current customer if check-in
    if (json['currentCustomer'] is Map) {
      final cust = json['currentCustomer'] as Map<String, dynamic>;
      customerName = cust['customerName']?.toString();
      customerPhone = cust['phone']?.toString();
      customerCount = cust['customerCount'] is int
          ? cust['customerCount']
          : int.tryParse(cust['customerCount']?.toString() ?? '');
      customerCheckInTime = cust['checkInTime']?.toString();
      customerNote = cust['note']?.toString();
    }

    // Parse reservation if reserved
    if (json['reservation'] is Map) {
      final res = json['reservation'] as Map<String, dynamic>;
      reservationCustomerName = res['customerName']?.toString();
      reservationPhone = res['phone']?.toString();
      reservationCustomerCount = res['customerCount'] is int
          ? res['customerCount']
          : int.tryParse(res['customerCount']?.toString() ?? '');
      reservationTime = res['reservationTime']?.toString();
      reservationNote = res['note']?.toString();
    }

    // Parse guest tablet account info (for Manager / Admin)
    if (json['guestAccount'] is Map) {
      final guest = json['guestAccount'] as Map<String, dynamic>;
      guestUserId = (guest['idUser'] ?? guest['_id'])?.toString();
      guestUsername = guest['username']?.toString();
      guestDisplayName = guest['displayName']?.toString();
      guestPassword = guest['password']?.toString();
    }
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> result = <String, dynamic>{};
    result['tableNumber'] = tableNumber;
    result['capacity'] = capacity;
    result['status'] = status;
    result['branchId'] = branchId;
    result['branchName'] = branchName;
    result['branchCode'] = branchCode;
    result['createdAt'] = createdAt;
    result['updatedAt'] = updatedAt;
    result['tableId'] = tableId;
    result['orderId'] = orderId;
    result['orderCode'] = orderCode;
    result['orderTotalAmount'] = orderTotalAmount;
    result['orderItemCount'] = orderItemCount;
    result['orderCreatedAt'] = orderCreatedAt;
    if (customerName != null) {
      result['currentCustomer'] = {
        'customerName': customerName,
        'phone': customerPhone,
        'customerCount': customerCount,
        'checkInTime': customerCheckInTime,
        'note': customerNote,
      };
    }
    if (reservationCustomerName != null) {
      result['reservation'] = {
        'customerName': reservationCustomerName,
        'phone': reservationPhone,
        'customerCount': reservationCustomerCount,
        'reservationTime': reservationTime,
        'note': reservationNote,
      };
    }
    return result;
  }
}

extension TableDataEntityExtension on TableData {
  TableDataEntity toEntity() {
    return TableDataEntity(
      tableNumber: tableNumber,
      capacity: capacity,
      status: status,
      branchId: branchId,
      branchName: branchName,
      branchCode: branchCode,
      createdAt: createdAt,
      updatedAt: updatedAt,
      tableId: tableId,
      orderId: orderId,
      orderCode: orderCode,
      orderTotalAmount: orderTotalAmount,
      orderItemCount: orderItemCount,
      orderCreatedAt: orderCreatedAt,
      customerName: customerName,
      customerPhone: customerPhone,
      customerCount: customerCount,
      customerCheckInTime: customerCheckInTime,
      customerNote: customerNote,
      reservationCustomerName: reservationCustomerName,
      reservationPhone: reservationPhone,
      reservationCustomerCount: reservationCustomerCount,
      reservationTime: reservationTime,
      reservationNote: reservationNote,
      guestUserId: guestUserId,
      guestUsername: guestUsername,
      guestDisplayName: guestDisplayName,
      guestPassword: guestPassword,
    );
  }
}

extension ResultTableDataEntityExtension on Result<TableData> {
  Result<TableDataEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultTableDataEntityExtension on Future<Result<TableData>> {
  Future<Result<TableDataEntity>> toEntity() async => (await this).toEntity();
}

extension ListTableDataEntityExtension on List<TableData> {
  List<TableDataEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListTableDataEntityExtension on Result<List<TableData>> {
  Result<List<TableDataEntity>> toEntity() =>
      map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListTableDataEntityExtension on Future<Result<List<TableData>>> {
  Future<Result<List<TableDataEntity>>> toEntity() async => (await this).toEntity();
}

extension ModelTableEntityExtension on ModelTable {
  TableEntity toEntity() => TableEntity(
        status: status,
        message: message,
        data: data?.toEntity(),
      );
}

extension ResultModelTableEntityExtension on Result<ModelTable> {
  Result<TableEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelTableEntityExtension on Future<Result<ModelTable>> {
  Future<Result<TableEntity>> toEntity() async => (await this).toEntity();
}
