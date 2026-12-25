class DashboardOverviewEntity {
  final bool isChainWide;
  final DashboardBranchEntity? branch;
  final DashboardKpiEntity? kpi;
  final List<BranchPerformanceEntity>? branchPerformance;
  final List<DashboardBranchEntity>? branchesList;
  final PaymentBreakdownEntity? paymentBreakdown;

  const DashboardOverviewEntity({
    this.isChainWide = false,
    this.branch,
    this.kpi,
    this.branchPerformance,
    this.branchesList,
    this.paymentBreakdown,
  });
}

class PaymentBreakdownEntity {
  final num? bankingAmount;
  final int? bankingCount;
  final num? cashAmount;
  final int? cashCount;
  final num? cardAmount;
  final int? cardCount;

  const PaymentBreakdownEntity({
    this.bankingAmount,
    this.bankingCount,
    this.cashAmount,
    this.cashCount,
    this.cardAmount,
    this.cardCount,
  });
}

class BranchPerformanceEntity {
  final String? branchId;
  final String? name;
  final String? branchCode;
  final String? status;
  final String? address;
  final num? todayRevenue;
  final num? servingRevenue;
  final int? completedOrders;
  final int? activeOrdersCount;
  final int? totalTables;
  final int? occupiedTables;
  final int? occupancyRate;
  final int? staffCount;

  const BranchPerformanceEntity({
    this.branchId,
    this.name,
    this.branchCode,
    this.status,
    this.address,
    this.todayRevenue,
    this.servingRevenue,
    this.completedOrders,
    this.activeOrdersCount,
    this.totalTables,
    this.occupiedTables,
    this.occupancyRate,
    this.staffCount,
  });
}

class DashboardBranchEntity {
  final String? branchId;
  final String? name;
  final String? branchCode;
  final String? status;
  final String? address;

  const DashboardBranchEntity({
    this.branchId,
    this.name,
    this.branchCode,
    this.status,
    this.address,
  });
}

class DashboardKpiEntity {
  final num? todayRevenue;
  final num? servingRevenue;
  final num? yesterdayRevenue;
  final double? growthRate;
  final int? completedOrders;
  final num? averageOrderValue;
  final int? servedCustomers;
  final int? activeOrdersCount;
  final int? cookingItemsCount;
  final int? pendingItemsCount;
  final int? readyItemsCount;
  final int? servedItemsCount;
  final int? totalBranches;
  final int? activeBranches;
  final int? totalStaff;
  final int? totalMenuItems;
  final int? totalTables;
  final int? occupiedTables;
  final int? availableTables;
  final int? reservedTables;
  final int? occupancyRate;
  final double? rating;

  const DashboardKpiEntity({
    this.todayRevenue,
    this.servingRevenue,
    this.yesterdayRevenue,
    this.growthRate,
    this.completedOrders,
    this.averageOrderValue,
    this.servedCustomers,
    this.activeOrdersCount,
    this.cookingItemsCount,
    this.pendingItemsCount,
    this.readyItemsCount,
    this.servedItemsCount,
    this.totalBranches,
    this.activeBranches,
    this.totalStaff,
    this.totalMenuItems,
    this.totalTables,
    this.occupiedTables,
    this.availableTables,
    this.reservedTables,
    this.occupancyRate,
    this.rating,
  });
}

class PeakHourEntity {
  final String? timeSlot;
  final String? label;
  final int? orderCount;
  final num? revenue;
  final bool isPeak;

  const PeakHourEntity({
    this.timeSlot,
    this.label,
    this.orderCount,
    this.revenue,
    this.isPeak = false,
  });
}

class BestSellerEntity {
  final String? menuId;
  final String? name;
  final num? price;
  final String? unit;
  final int? quantitySold;
  final num? totalRevenue;

  const BestSellerEntity({
    this.menuId,
    this.name,
    this.price,
    this.unit,
    this.quantitySold,
    this.totalRevenue,
  });
}

class OperationalAlertEntity {
  final String? id;
  final String? type;
  final String? severity;
  final dynamic tableNumber;
  final String? tableId;
  final String? orderId;
  final String? branchName;
  final String? title;
  final String? message;
  final String? createdAt;

  const OperationalAlertEntity({
    this.id,
    this.type,
    this.severity,
    this.tableNumber,
    this.tableId,
    this.orderId,
    this.branchName,
    this.title,
    this.message,
    this.createdAt,
  });
}
