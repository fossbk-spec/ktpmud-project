import 'package:flutter/material.dart';

class ModelGuestOrder {
  final String? status;
  final String? message;
  final GuestOrderData? data;

  ModelGuestOrder({this.status, this.message, this.data});

  factory ModelGuestOrder.fromJson(Map<String, dynamic> json) {
    return ModelGuestOrder(
      status: json['status']?.toString(),
      message: json['message']?.toString(),
      data: json['data'] != null && json['data'] is Map<String, dynamic>
          ? GuestOrderData.fromJson(json['data'])
          : null,
    );
  }
}

class GuestOrderData {
  final String? idOrder;
  final String? orderCode;
  final String? tableId;
  final String? branchId;
  final String? status;
  final num? totalAmount;
  final num? discountAmount;
  final num? finalAmount;
  final String? note;
  final String? createdAt;
  final List<GuestOrderItem> items;

  GuestOrderData({
    this.idOrder,
    this.orderCode,
    this.tableId,
    this.branchId,
    this.status,
    this.totalAmount,
    this.discountAmount,
    this.finalAmount,
    this.note,
    this.createdAt,
    this.items = const [],
  });

  factory GuestOrderData.fromJson(Map<String, dynamic> json) {
    final rawItems = json['items'] as List<dynamic>?;
    final List<GuestOrderItem> parsedItems = [];
    if (rawItems != null) {
      for (final it in rawItems) {
        if (it is Map<String, dynamic>) {
          parsedItems.add(GuestOrderItem.fromJson(it));
        }
      }
    }

    return GuestOrderData(
      idOrder: (json['idOrder'] ?? json['_id'])?.toString(),
      orderCode: json['orderCode']?.toString(),
      tableId: (json['tableId'] is Map ? json['tableId']['_id'] : json['tableId'])?.toString(),
      branchId: (json['branchId'] is Map ? json['branchId']['_id'] : json['branchId'])?.toString(),
      status: json['status']?.toString(),
      totalAmount: json['totalAmount'] as num?,
      discountAmount: json['discountAmount'] as num?,
      finalAmount: json['finalAmount'] as num?,
      note: json['note']?.toString(),
      createdAt: json['createdAt']?.toString(),
      items: parsedItems,
    );
  }
}

class GuestOrderItem {
  final String? id;
  final String? menuId;
  final String? name;
  final num? price;
  final String? unit;
  final int quantity;
  final String? note;
  final String? status; // pending, cooking, ready, served, cancelled
  final String? createdAt;

  GuestOrderItem({
    this.id,
    this.menuId,
    this.name,
    this.price,
    this.unit,
    this.quantity = 1,
    this.note,
    this.status,
    this.createdAt,
  });

  factory GuestOrderItem.fromJson(Map<String, dynamic> json) {
    return GuestOrderItem(
      id: (json['id'] ?? json['_id'])?.toString(),
      menuId: (json['menuId'] is Map ? json['menuId']['_id'] : json['menuId'])?.toString(),
      name: json['name']?.toString(),
      price: json['price'] as num?,
      unit: json['unit']?.toString() ?? 'phần',
      quantity: (json['quantity'] as num?)?.toInt() ?? 1,
      note: json['note']?.toString(),
      status: json['status']?.toString() ?? 'pending',
      createdAt: json['createdAt']?.toString(),
    );
  }

  String get statusDisplay {
    switch (status) {
      case 'pending':
        return 'Chờ bếp nhận';
      case 'cooking':
        return 'Đang chế biến';
      case 'ready':
        return 'Sẵn sàng lên món';
      case 'served':
        return 'Đã lên bàn';
      case 'cancelled':
        return 'Đã hủy';
      default:
        return 'Đang xử lý';
    }
  }

  Color get statusColor {
    switch (status) {
      case 'pending':
        return const Color(0xFFF59E0B);
      case 'cooking':
        return const Color(0xFF3B82F6);
      case 'ready':
      case 'served':
        return const Color(0xFF10B981);
      case 'cancelled':
        return const Color(0xFFEF4444);
      default:
        return const Color(0xFF9E9E9E);
    }
  }
}

class ModelKitchenOrders {
  final String? status;
  final String? message;
  final List<KitchenOrderData> data;

  ModelKitchenOrders({
    this.status,
    this.message,
    this.data = const [],
  });

  factory ModelKitchenOrders.fromJson(Map<String, dynamic> json) {
    final raw = json['data'] as List<dynamic>?;
    final List<KitchenOrderData> list = [];
    if (raw != null) {
      for (final item in raw) {
        if (item is Map<String, dynamic>) {
          list.add(KitchenOrderData.fromJson(item));
        }
      }
    }
    return ModelKitchenOrders(
      status: json['status']?.toString(),
      message: json['message']?.toString(),
      data: list,
    );
  }
}

class KitchenOrderData {
  final String? idOrder;
  final String? orderCode;
  final int? tableNumber;
  final String? tableId;
  final String? branchName;
  final String? createdAt;
  final String? note;
  final List<GuestOrderItem> items;

  KitchenOrderData({
    this.idOrder,
    this.orderCode,
    this.tableNumber,
    this.tableId,
    this.branchName,
    this.createdAt,
    this.note,
    this.items = const [],
  });

  factory KitchenOrderData.fromJson(Map<String, dynamic> json) {
    final rawItems = json['items'] as List<dynamic>?;
    final List<GuestOrderItem> parsedItems = [];
    if (rawItems != null) {
      for (final it in rawItems) {
        if (it is Map<String, dynamic>) {
          parsedItems.add(GuestOrderItem.fromJson(it));
        }
      }
    }
    return KitchenOrderData(
      idOrder: (json['idOrder'] ?? json['_id'])?.toString(),
      orderCode: json['orderCode']?.toString(),
      tableNumber: json['tableNumber'] is num
          ? (json['tableNumber'] as num).toInt()
          : int.tryParse(json['tableNumber']?.toString() ?? ''),
      tableId: json['tableId']?.toString(),
      branchName: json['branchName']?.toString(),
      createdAt: json['createdAt']?.toString(),
      note: json['note']?.toString(),
      items: parsedItems,
    );
  }
}
