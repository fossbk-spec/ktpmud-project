class TableEntity {
  final String? status;
  final String? message;
  final List<TableDataEntity>? data;

  const TableEntity({
    this.status,
    this.message,
    this.data,
  });
}

class TableDataEntity {
  final int? tableNumber;
  final int? capacity;
  final String? status;
  final String? branchId;
  final String? branchName;
  final String? branchCode;
  final String? createdAt;
  final String? updatedAt;
  final String? tableId;

  // Active Order info if table is occupied
  final String? orderId;
  final String? orderCode;
  final num? orderTotalAmount;
  final int? orderItemCount;
  final String? orderCreatedAt;

  // Customer session info (đang dùng bữa tại bàn)
  final String? customerName;
  final String? customerPhone;
  final int? customerCount;
  final String? customerCheckInTime;
  final String? customerNote;

  // Reservation info (đặt bàn trước)
  final String? reservationCustomerName;
  final String? reservationPhone;
  final int? reservationCustomerCount;
  final String? reservationTime;
  final String? reservationNote;

  // Guest tablet account info (chỉ trả về cho Admin & Manager)
  final String? guestUserId;
  final String? guestUsername;
  final String? guestDisplayName;
  final String? guestPassword;

  bool get hasGuestAccount =>
      guestUsername != null && guestUsername!.trim().isNotEmpty;

  const TableDataEntity({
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
}
