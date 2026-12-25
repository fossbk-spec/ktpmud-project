import 'dart:async';

/// Bus đồng bộ tức thời giữa màn hình Bàn ăn, Đơn hàng và Dashboard Doanh thu
class LiveSyncBus {
  LiveSyncBus._();

  static final StreamController<void> _dashboardController =
      StreamController<void>.broadcast();
  static final StreamController<void> _tablesController =
      StreamController<void>.broadcast();

  static Stream<void> get onDashboardChanged => _dashboardController.stream;
  static Stream<void> get onTablesChanged => _tablesController.stream;

  static void notifyDashboard() {
    if (!_dashboardController.isClosed) {
      _dashboardController.add(null);
    }
  }

  static void notifyTables() {
    if (!_tablesController.isClosed) {
      _tablesController.add(null);
    }
  }

  static void notifyAll() {
    notifyDashboard();
    notifyTables();
  }
}
