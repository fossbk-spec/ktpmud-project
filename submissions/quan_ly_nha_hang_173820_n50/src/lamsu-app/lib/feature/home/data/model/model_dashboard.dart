import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';

class ModelDashboardOverview {
  String? status;
  String? message;
  DashboardOverviewData? data;

  ModelDashboardOverview({this.status, this.message, this.data});

  ModelDashboardOverview.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] != null) {
      data = DashboardOverviewData.fromJson(json['data']);
    }
  }
}

class DashboardOverviewData {
  bool? isChainWide;
  @entityField
  DashboardBranchData? branch;
  @entityField
  DashboardKpiData? kpi;
  List<BranchPerformanceData>? branchPerformance;
  List<DashboardBranchData>? branchesList;
  PaymentBreakdownData? paymentBreakdown;

  DashboardOverviewData({
    this.isChainWide,
    this.branch,
    this.kpi,
    this.branchPerformance,
    this.branchesList,
    this.paymentBreakdown,
  });

  DashboardOverviewData.fromJson(Map<String, dynamic> json) {
    isChainWide = json['isChainWide'] == true;
    if (json['branch'] != null) {
      branch = DashboardBranchData.fromJson(json['branch']);
    }
    if (json['kpi'] != null) {
      kpi = DashboardKpiData.fromJson(json['kpi']);
    }
    if (json['branchPerformance'] is List) {
      branchPerformance = (json['branchPerformance'] as List)
          .map((e) => BranchPerformanceData.fromJson(e))
          .toList();
    }
    if (json['branchesList'] is List) {
      branchesList = (json['branchesList'] as List)
          .map((e) => DashboardBranchData.fromJson(e))
          .toList();
    }
    if (json['paymentBreakdown'] != null) {
      paymentBreakdown = PaymentBreakdownData.fromJson(json['paymentBreakdown']);
    }
  }

  DashboardOverviewEntity toEntity() => DashboardOverviewEntity(
        isChainWide: isChainWide ?? false,
        branch: branch?.toEntity(),
        kpi: kpi?.toEntity(),
        branchPerformance: branchPerformance?.map((e) => e.toEntity()).toList(),
        branchesList: branchesList?.map((e) => e.toEntity()).toList(),
        paymentBreakdown: paymentBreakdown?.toEntity(),
      );
}

class PaymentBreakdownData {
  num? bankingAmount;
  int? bankingCount;
  num? cashAmount;
  int? cashCount;
  num? cardAmount;
  int? cardCount;

  PaymentBreakdownData({
    this.bankingAmount,
    this.bankingCount,
    this.cashAmount,
    this.cashCount,
    this.cardAmount,
    this.cardCount,
  });

  PaymentBreakdownData.fromJson(Map<String, dynamic> json) {
    bankingAmount = json['bankingAmount'];
    bankingCount = json['bankingCount'] is int
        ? json['bankingCount']
        : int.tryParse(json['bankingCount']?.toString() ?? '');
    cashAmount = json['cashAmount'];
    cashCount = json['cashCount'] is int
        ? json['cashCount']
        : int.tryParse(json['cashCount']?.toString() ?? '');
    cardAmount = json['cardAmount'];
    cardCount = json['cardCount'] is int
        ? json['cardCount']
        : int.tryParse(json['cardCount']?.toString() ?? '');
  }

  PaymentBreakdownEntity toEntity() => PaymentBreakdownEntity(
        bankingAmount: bankingAmount,
        bankingCount: bankingCount,
        cashAmount: cashAmount,
        cashCount: cashCount,
        cardAmount: cardAmount,
        cardCount: cardCount,
      );
}

class BranchPerformanceData {
  String? branchId;
  String? name;
  String? branchCode;
  String? status;
  String? address;
  num? todayRevenue;
  num? servingRevenue;
  int? completedOrders;
  int? activeOrdersCount;
  int? totalTables;
  int? occupiedTables;
  int? occupancyRate;
  int? staffCount;

  BranchPerformanceData({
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

  BranchPerformanceData.fromJson(Map<String, dynamic> json) {
    branchId = (json['branchId'] ?? json['_id'])?.toString();
    name = json['name']?.toString();
    branchCode = json['branchCode']?.toString();
    status = json['status']?.toString();
    address = json['address']?.toString();
    todayRevenue = json['todayRevenue'];
    servingRevenue = json['servingRevenue'];
    completedOrders = json['completedOrders'] is int
        ? json['completedOrders']
        : int.tryParse(json['completedOrders']?.toString() ?? '');
    activeOrdersCount = json['activeOrdersCount'] is int
        ? json['activeOrdersCount']
        : int.tryParse(json['activeOrdersCount']?.toString() ?? '');
    totalTables = json['totalTables'] is int
        ? json['totalTables']
        : int.tryParse(json['totalTables']?.toString() ?? '');
    occupiedTables = json['occupiedTables'] is int
        ? json['occupiedTables']
        : int.tryParse(json['occupiedTables']?.toString() ?? '');
    occupancyRate = json['occupancyRate'] is int
        ? json['occupancyRate']
        : int.tryParse(json['occupancyRate']?.toString() ?? '');
    staffCount = json['staffCount'] is int
        ? json['staffCount']
        : int.tryParse(json['staffCount']?.toString() ?? '');
  }

  BranchPerformanceEntity toEntity() => BranchPerformanceEntity(
        branchId: branchId,
        name: name,
        branchCode: branchCode,
        status: status,
        address: address,
        todayRevenue: todayRevenue,
        servingRevenue: servingRevenue,
        completedOrders: completedOrders,
        activeOrdersCount: activeOrdersCount,
        totalTables: totalTables,
        occupiedTables: occupiedTables,
        occupancyRate: occupancyRate,
        staffCount: staffCount,
      );
}

class DashboardBranchData {
  String? branchId;
  String? name;
  String? branchCode;
  String? status;
  String? address;

  DashboardBranchData({this.branchId, this.name, this.branchCode, this.status, this.address});

  DashboardBranchData.fromJson(Map<String, dynamic> json) {
    branchId = (json['branchId'] ?? json['_id'])?.toString();
    name = json['name']?.toString();
    branchCode = json['branchCode']?.toString();
    status = json['status']?.toString();
    address = json['address']?.toString();
  }

  DashboardBranchEntity toEntity() => DashboardBranchEntity(
        branchId: branchId,
        name: name,
        branchCode: branchCode,
        status: status,
        address: address,
      );
}

class DashboardKpiData {
  num? todayRevenue;
  num? servingRevenue;
  num? yesterdayRevenue;
  double? growthRate;
  int? completedOrders;
  num? averageOrderValue;
  int? servedCustomers;
  int? activeOrdersCount;
  int? cookingItemsCount;
  int? pendingItemsCount;
  int? readyItemsCount;
  int? servedItemsCount;
  int? totalBranches;
  int? activeBranches;
  int? totalStaff;
  int? totalMenuItems;
  int? totalTables;
  int? occupiedTables;
  int? availableTables;
  int? reservedTables;
  int? occupancyRate;
  double? rating;

  DashboardKpiData({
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

  DashboardKpiData.fromJson(Map<String, dynamic> json) {
    todayRevenue = json['todayRevenue'];
    servingRevenue = json['servingRevenue'];
    yesterdayRevenue = json['yesterdayRevenue'];
    growthRate = json['growthRate'] is num ? (json['growthRate'] as num).toDouble() : null;
    completedOrders = json['completedOrders'] is int
        ? json['completedOrders']
        : int.tryParse(json['completedOrders']?.toString() ?? '');
    averageOrderValue = json['averageOrderValue'];
    servedCustomers = json['servedCustomers'] is int
        ? json['servedCustomers']
        : int.tryParse(json['servedCustomers']?.toString() ?? '');
    activeOrdersCount = json['activeOrdersCount'] is int
        ? json['activeOrdersCount']
        : int.tryParse(json['activeOrdersCount']?.toString() ?? '');
    cookingItemsCount = json['cookingItemsCount'] is int
        ? json['cookingItemsCount']
        : int.tryParse(json['cookingItemsCount']?.toString() ?? '');
    pendingItemsCount = json['pendingItemsCount'] is int
        ? json['pendingItemsCount']
        : int.tryParse(json['pendingItemsCount']?.toString() ?? '');
    readyItemsCount = json['readyItemsCount'] is int
        ? json['readyItemsCount']
        : int.tryParse(json['readyItemsCount']?.toString() ?? '');
    servedItemsCount = json['servedItemsCount'] is int
        ? json['servedItemsCount']
        : int.tryParse(json['servedItemsCount']?.toString() ?? '');
    totalBranches = json['totalBranches'] is int
        ? json['totalBranches']
        : int.tryParse(json['totalBranches']?.toString() ?? '');
    activeBranches = json['activeBranches'] is int
        ? json['activeBranches']
        : int.tryParse(json['activeBranches']?.toString() ?? '');
    totalStaff = json['totalStaff'] is int
        ? json['totalStaff']
        : int.tryParse(json['totalStaff']?.toString() ?? '');
    totalMenuItems = json['totalMenuItems'] is int
        ? json['totalMenuItems']
        : int.tryParse(json['totalMenuItems']?.toString() ?? '');
    totalTables = json['totalTables'] is int
        ? json['totalTables']
        : int.tryParse(json['totalTables']?.toString() ?? '');
    occupiedTables = json['occupiedTables'] is int
        ? json['occupiedTables']
        : int.tryParse(json['occupiedTables']?.toString() ?? '');
    availableTables = json['availableTables'] is int
        ? json['availableTables']
        : int.tryParse(json['availableTables']?.toString() ?? '');
    reservedTables = json['reservedTables'] is int
        ? json['reservedTables']
        : int.tryParse(json['reservedTables']?.toString() ?? '');
    occupancyRate = json['occupancyRate'] is int
        ? json['occupancyRate']
        : int.tryParse(json['occupancyRate']?.toString() ?? '');
    rating = json['rating'] is num ? (json['rating'] as num).toDouble() : 5.0;
  }

  DashboardKpiEntity toEntity() => DashboardKpiEntity(
        todayRevenue: todayRevenue,
        servingRevenue: servingRevenue,
        yesterdayRevenue: yesterdayRevenue,
        growthRate: growthRate,
        completedOrders: completedOrders,
        averageOrderValue: averageOrderValue,
        servedCustomers: servedCustomers,
        activeOrdersCount: activeOrdersCount,
        cookingItemsCount: cookingItemsCount,
        pendingItemsCount: pendingItemsCount,
        readyItemsCount: readyItemsCount,
        servedItemsCount: servedItemsCount,
        totalBranches: totalBranches,
        activeBranches: activeBranches,
        totalStaff: totalStaff,
        totalMenuItems: totalMenuItems,
        totalTables: totalTables,
        occupiedTables: occupiedTables,
        availableTables: availableTables,
        reservedTables: reservedTables,
        occupancyRate: occupancyRate,
        rating: rating,
      );
}

class ModelPeakHours {
  String? status;
  String? message;
  List<PeakHourData>? data;

  ModelPeakHours({this.status, this.message, this.data});

  ModelPeakHours.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] is List) {
      data = (json['data'] as List).map((e) => PeakHourData.fromJson(e)).toList();
    }
  }

  List<PeakHourEntity> toEntityList() => data?.map((e) => e.toEntity()).toList() ?? [];
}

class PeakHourData {
  String? timeSlot;
  String? label;
  int? orderCount;
  num? revenue;
  bool? isPeak;

  PeakHourData({this.timeSlot, this.label, this.orderCount, this.revenue, this.isPeak});

  PeakHourData.fromJson(Map<String, dynamic> json) {
    timeSlot = json['timeSlot']?.toString();
    label = json['label']?.toString();
    orderCount = json['orderCount'] is int
        ? json['orderCount']
        : int.tryParse(json['orderCount']?.toString() ?? '');
    revenue = json['revenue'];
    isPeak = json['isPeak'] == true;
  }

  PeakHourEntity toEntity() => PeakHourEntity(
        timeSlot: timeSlot,
        label: label,
        orderCount: orderCount,
        revenue: revenue,
        isPeak: isPeak ?? false,
      );
}

class ModelBestSellers {
  String? status;
  String? message;
  List<BestSellerData>? data;

  ModelBestSellers({this.status, this.message, this.data});

  ModelBestSellers.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] is List) {
      data = (json['data'] as List).map((e) => BestSellerData.fromJson(e)).toList();
    }
  }

  List<BestSellerEntity> toEntityList() => data?.map((e) => e.toEntity()).toList() ?? [];
}

class BestSellerData {
  String? menuId;
  String? name;
  num? price;
  String? unit;
  int? quantitySold;
  num? totalRevenue;

  BestSellerData({
    this.menuId,
    this.name,
    this.price,
    this.unit,
    this.quantitySold,
    this.totalRevenue,
  });

  BestSellerData.fromJson(Map<String, dynamic> json) {
    menuId = (json['menuId'] ?? json['_id'])?.toString();
    name = json['name']?.toString();
    price = json['price'];
    unit = json['unit']?.toString();
    quantitySold = json['quantitySold'] is int
        ? json['quantitySold']
        : int.tryParse(json['quantitySold']?.toString() ?? '');
    totalRevenue = json['totalRevenue'];
  }

  BestSellerEntity toEntity() => BestSellerEntity(
        menuId: menuId,
        name: name,
        price: price,
        unit: unit,
        quantitySold: quantitySold,
        totalRevenue: totalRevenue,
      );
}

class ModelOperationalAlerts {
  String? status;
  String? message;
  List<OperationalAlertData>? data;

  ModelOperationalAlerts({this.status, this.message, this.data});

  ModelOperationalAlerts.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] is List) {
      data = (json['data'] as List).map((e) => OperationalAlertData.fromJson(e)).toList();
    }
  }

  List<OperationalAlertEntity> toEntityList() => data?.map((e) => e.toEntity()).toList() ?? [];
}

class OperationalAlertData {
  String? id;
  String? type;
  String? severity;
  dynamic tableNumber;
  String? tableId;
  String? orderId;
  String? branchName;
  String? title;
  String? message;
  String? createdAt;

  OperationalAlertData({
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

  OperationalAlertData.fromJson(Map<String, dynamic> json) {
    id = (json['id'] ?? json['_id'])?.toString();
    type = json['type']?.toString();
    severity = json['severity']?.toString();
    tableNumber = json['tableNumber'];
    tableId = json['tableId']?.toString();
    orderId = json['orderId']?.toString();
    branchName = json['branchName']?.toString();
    title = json['title']?.toString();
    message = json['message']?.toString();
    createdAt = json['createdAt']?.toString();
  }

  OperationalAlertEntity toEntity() => OperationalAlertEntity(
        id: id,
        type: type,
        severity: severity,
        tableNumber: tableNumber,
        tableId: tableId,
        orderId: orderId,
        branchName: branchName,
        title: title,
        message: message,
        createdAt: createdAt,
      );
}

extension ModelDashboardOverviewExtension on ModelDashboardOverview {
  DashboardOverviewEntity toEntity() => data?.toEntity() ?? const DashboardOverviewEntity();
}

extension FutureResultDashboardOverviewExtension on Future<Result<ModelDashboardOverview>> {
  Future<Result<DashboardOverviewEntity>> toEntity() async =>
      (await this).map((model) => model.toEntity());
}

extension FutureResultPeakHoursExtension on Future<Result<ModelPeakHours>> {
  Future<Result<List<PeakHourEntity>>> toEntity() async =>
      (await this).map((model) => model.toEntityList());
}

extension FutureResultBestSellersExtension on Future<Result<ModelBestSellers>> {
  Future<Result<List<BestSellerEntity>>> toEntity() async =>
      (await this).map((model) => model.toEntityList());
}

extension FutureResultOperationalAlertsExtension on Future<Result<ModelOperationalAlerts>> {
  Future<Result<List<OperationalAlertEntity>>> toEntity() async =>
      (await this).map((model) => model.toEntityList());
}

class ModelRevenueReport {
  final String? status;
  final String? message;
  final RevenueReportData? data;

  ModelRevenueReport({this.status, this.message, this.data});

  factory ModelRevenueReport.fromJson(Map<String, dynamic> json) {
    return ModelRevenueReport(
      status: json['status']?.toString(),
      message: json['message']?.toString(),
      data: json['data'] is Map<String, dynamic>
          ? RevenueReportData.fromJson(json['data'])
          : null,
    );
  }
}

class RevenueReportData {
  final String period;
  final int year;
  final int month;
  final num totalRevenue;
  final num previousRevenue;
  final double growthRate;
  final num servingRevenue;
  final int completedOrders;
  final int activeOrdersCount;
  final num averageOrderValue;
  final PaymentBreakdownData? paymentBreakdown;
  final List<MonthlyRevenueItem> monthlyBreakdown;
  final List<DailyRevenueItem> dailyBreakdown;
  final RevenuePeakPoint? peakMonth;
  final RevenuePeakPoint? peakDay;
  final List<RevenueTopItem> topItems;
  final List<BranchRevenueComparisonItem> branchComparison;

  const RevenueReportData({
    this.period = 'month',
    this.year = 2026,
    this.month = 1,
    this.totalRevenue = 0,
    this.previousRevenue = 0,
    this.growthRate = 0,
    this.servingRevenue = 0,
    this.completedOrders = 0,
    this.activeOrdersCount = 0,
    this.averageOrderValue = 0,
    this.paymentBreakdown,
    this.monthlyBreakdown = const [],
    this.dailyBreakdown = const [],
    this.peakMonth,
    this.peakDay,
    this.topItems = const [],
    this.branchComparison = const [],
  });

  factory RevenueReportData.fromJson(Map<String, dynamic> json) {
    int parseInt(dynamic v, [int def = 0]) =>
        v is num ? v.toInt() : (int.tryParse(v?.toString() ?? '') ?? def);
    num parseNum(dynamic v) =>
        v is num ? v : (num.tryParse(v?.toString() ?? '') ?? 0);

    return RevenueReportData(
      period: json['period']?.toString() ?? 'month',
      year: parseInt(json['year'], DateTime.now().year),
      month: parseInt(json['month'], DateTime.now().month),
      totalRevenue: parseNum(json['totalRevenue']),
      previousRevenue: parseNum(json['previousRevenue']),
      growthRate: json['growthRate'] is num
          ? (json['growthRate'] as num).toDouble()
          : (double.tryParse(json['growthRate']?.toString() ?? '') ?? 0.0),
      servingRevenue: parseNum(json['servingRevenue']),
      completedOrders: parseInt(json['completedOrders']),
      activeOrdersCount: parseInt(json['activeOrdersCount']),
      averageOrderValue: parseNum(json['averageOrderValue']),
      paymentBreakdown: json['paymentBreakdown'] is Map<String, dynamic>
          ? PaymentBreakdownData.fromJson(json['paymentBreakdown'])
          : null,
      monthlyBreakdown: json['monthlyBreakdown'] is List
          ? (json['monthlyBreakdown'] as List)
              .whereType<Map<String, dynamic>>()
              .map(MonthlyRevenueItem.fromJson)
              .toList()
          : const [],
      dailyBreakdown: json['dailyBreakdown'] is List
          ? (json['dailyBreakdown'] as List)
              .whereType<Map<String, dynamic>>()
              .map(DailyRevenueItem.fromJson)
              .toList()
          : const [],
      peakMonth: json['peakMonth'] is Map<String, dynamic>
          ? RevenuePeakPoint.fromJson(json['peakMonth'])
          : null,
      peakDay: json['peakDay'] is Map<String, dynamic>
          ? RevenuePeakPoint.fromJson(json['peakDay'])
          : null,
      topItems: json['topItems'] is List
          ? (json['topItems'] as List)
              .whereType<Map<String, dynamic>>()
              .map(RevenueTopItem.fromJson)
              .toList()
          : const [],
      branchComparison: json['branchComparison'] is List
          ? (json['branchComparison'] as List)
              .whereType<Map<String, dynamic>>()
              .map(BranchRevenueComparisonItem.fromJson)
              .toList()
          : const [],
    );
  }
}

class MonthlyRevenueItem {
  final int month;
  final String label;
  final String fullLabel;
  final num revenue;
  final int orderCount;
  final num averageOrderValue;
  final double sharePercent;

  const MonthlyRevenueItem({
    required this.month,
    required this.label,
    required this.fullLabel,
    required this.revenue,
    required this.orderCount,
    required this.averageOrderValue,
    required this.sharePercent,
  });

  factory MonthlyRevenueItem.fromJson(Map<String, dynamic> json) {
    final m = json['month'] is num
        ? (json['month'] as num).toInt()
        : (int.tryParse(json['month']?.toString() ?? '') ?? 1);
    return MonthlyRevenueItem(
      month: m,
      label: json['label']?.toString() ?? 'T$m',
      fullLabel: json['fullLabel']?.toString() ?? 'Tháng $m',
      revenue: json['revenue'] is num
          ? json['revenue'] as num
          : (num.tryParse(json['revenue']?.toString() ?? '') ?? 0),
      orderCount: json['orderCount'] is num
          ? (json['orderCount'] as num).toInt()
          : (int.tryParse(json['orderCount']?.toString() ?? '') ?? 0),
      averageOrderValue: json['averageOrderValue'] is num
          ? json['averageOrderValue'] as num
          : (num.tryParse(json['averageOrderValue']?.toString() ?? '') ?? 0),
      sharePercent: json['sharePercent'] is num
          ? (json['sharePercent'] as num).toDouble()
          : (double.tryParse(json['sharePercent']?.toString() ?? '') ?? 0.0),
    );
  }
}

class DailyRevenueItem {
  final int day;
  final String label;
  final num revenue;
  final int orderCount;

  const DailyRevenueItem({
    required this.day,
    required this.label,
    required this.revenue,
    required this.orderCount,
  });

  factory DailyRevenueItem.fromJson(Map<String, dynamic> json) {
    final d = json['day'] is num
        ? (json['day'] as num).toInt()
        : (int.tryParse(json['day']?.toString() ?? '') ?? 1);
    return DailyRevenueItem(
      day: d,
      label: json['label']?.toString() ?? '$d',
      revenue: json['revenue'] is num
          ? json['revenue'] as num
          : (num.tryParse(json['revenue']?.toString() ?? '') ?? 0),
      orderCount: json['orderCount'] is num
          ? (json['orderCount'] as num).toInt()
          : (int.tryParse(json['orderCount']?.toString() ?? '') ?? 0),
    );
  }
}

class RevenuePeakPoint {
  final String label;
  final num revenue;
  final int orderCount;

  const RevenuePeakPoint({
    required this.label,
    required this.revenue,
    required this.orderCount,
  });

  factory RevenuePeakPoint.fromJson(Map<String, dynamic> json) {
    return RevenuePeakPoint(
      label: json['label']?.toString() ?? '',
      revenue: json['revenue'] is num
          ? json['revenue'] as num
          : (num.tryParse(json['revenue']?.toString() ?? '') ?? 0),
      orderCount: json['orderCount'] is num
          ? (json['orderCount'] as num).toInt()
          : (int.tryParse(json['orderCount']?.toString() ?? '') ?? 0),
    );
  }
}

class RevenueTopItem {
  final String name;
  final int quantitySold;
  final num totalRevenue;

  const RevenueTopItem({
    required this.name,
    required this.quantitySold,
    required this.totalRevenue,
  });

  factory RevenueTopItem.fromJson(Map<String, dynamic> json) {
    return RevenueTopItem(
      name: json['name']?.toString() ?? 'Món ăn',
      quantitySold: json['quantitySold'] is num
          ? (json['quantitySold'] as num).toInt()
          : (int.tryParse(json['quantitySold']?.toString() ?? '') ?? 0),
      totalRevenue: json['totalRevenue'] is num
          ? json['totalRevenue'] as num
          : (num.tryParse(json['totalRevenue']?.toString() ?? '') ?? 0),
    );
  }
}

class BranchRevenueComparisonItem {
  final String branchId;
  final String branchCode;
  final String name;
  final num revenue;
  final int orderCount;
  final num averageOrderValue;
  final double sharePercent;

  const BranchRevenueComparisonItem({
    required this.branchId,
    required this.branchCode,
    required this.name,
    required this.revenue,
    required this.orderCount,
    required this.averageOrderValue,
    required this.sharePercent,
  });

  factory BranchRevenueComparisonItem.fromJson(Map<String, dynamic> json) {
    return BranchRevenueComparisonItem(
      branchId: (json['branchId'] ?? json['_id'])?.toString() ?? '',
      branchCode: json['branchCode']?.toString() ?? '',
      name: json['name']?.toString() ?? 'Chi nhánh',
      revenue: json['revenue'] is num
          ? json['revenue'] as num
          : (num.tryParse(json['revenue']?.toString() ?? '') ?? 0),
      orderCount: json['orderCount'] is num
          ? (json['orderCount'] as num).toInt()
          : (int.tryParse(json['orderCount']?.toString() ?? '') ?? 0),
      averageOrderValue: json['averageOrderValue'] is num
          ? json['averageOrderValue'] as num
          : (num.tryParse(json['averageOrderValue']?.toString() ?? '') ?? 0),
      sharePercent: json['sharePercent'] is num
          ? (json['sharePercent'] as num).toDouble()
          : (double.tryParse(json['sharePercent']?.toString() ?? '') ?? 0.0),
    );
  }
}
