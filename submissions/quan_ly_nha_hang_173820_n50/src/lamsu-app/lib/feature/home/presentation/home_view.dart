import 'dart:async';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';
import 'package:lamsu_app/feature/home/presentation/home_bloc.dart';
import 'package:lamsu_app/feature/home/presentation/home_state.dart';
import 'package:lamsu_app/feature/home/presentation/revenue_report_view.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/shared/share.g.dart';

@RegisterLayout(AppRouter.home)
class HomeView extends BaseView {
  const HomeView({super.key, super.args});

  @override
  State<HomeView> createState() => _HomeViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<HomeBloc>(),
        child: HomeView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _HomeViewState extends BaseViewState<HomeView, HomeBloc, HomeState> {
  @override
  bool get enableListenBuilderError => false;

  @override
  bool get enableListenBuilderLoading => false;

  @override
  Widget buildSuccessView() {
    final isAdmin = role.isAdmin;

    return Scaffold(
      backgroundColor: context.background,
      body: SafeArea(
        child: WidgetListView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          onRefresh: () async => emitEvent(const RefreshDashboardEvent()),
          children: isAdmin ? _buildAdminDashboard(context) : _buildManagerDashboard(context),
        ),
      ),
    );
  }

  // ===========================================================================
  // A. ADMIN DASHBOARD (Toàn chuỗi & Phân quyền quản trị cấp cao)
  // ===========================================================================
  List<Widget> _buildAdminDashboard(BuildContext context) {
    return [
      // 1. Admin Header
      _buildAdminHeader(context),
      const SizedBox(height: 16),

      // 2. Branch Filter Switcher (Toàn hệ thống / Từng chi nhánh)
      _buildBranchSelector(context),
      const SizedBox(height: 20),

      // 3. Chain Revenue Hero Card
      _buildSectionTitle(
        state.overview?.isChainWide == true
            ? 'Doanh thu toàn hệ thống'
            : 'Doanh thu chi nhánh',
        subtitle: 'Cập nhật trực tiếp thời gian thực',
      ),
      const SizedBox(height: 12),
      _buildRevenueHeroCard(context, isChainWide: state.overview?.isChainWide ?? true),
      const SizedBox(height: 16),

      // 4. Admin Resource & Management KPIs (Chi nhánh, Nhân sự, Thực đơn, Công suất)
      _buildAdminKpiGrid(context),
      const SizedBox(height: 26),

      // 5. Branch Performance Comparison (So sánh hiệu quả từng chi nhánh)
      if (state.overview?.branchPerformance != null &&
          state.overview!.branchPerformance!.isNotEmpty) ...[
        _buildSectionTitle(
          'Hiệu quả từng chi nhánh',
          subtitle: 'So sánh doanh thu, công suất bàn và quy mô cơ sở',
        ),
        const SizedBox(height: 12),
        _buildBranchPerformanceList(context),
        const SizedBox(height: 26),
      ],

      // 6. Admin Quick Actions (Chi nhánh, Nhân sự tổng, Thực đơn, Báo cáo)
      _buildSectionTitle('Quản trị chuỗi nhà hàng', subtitle: 'Phím tắt tác vụ quản lý cấp cao'),
      const SizedBox(height: 12),
      _buildAdminQuickActionsGrid(context),
      const SizedBox(height: 26),

      // 7. Peak Hours Traffic
      _buildSectionTitle(
        'Lưu lượng theo khung giờ',
        subtitle: state.overview?.isChainWide == true
            ? 'Mật độ thực khách toàn hệ thống hôm nay'
            : 'Mật độ thực khách tại cơ sở',
      ),
      const SizedBox(height: 12),
      _buildPeakHoursCard(context),
      const SizedBox(height: 26),

      // 8. Chain Best Sellers
      _buildSectionTitle(
        'Món bán chạy toàn chuỗi',
        subtitle: 'Xếp hạng các món ăn được thực khách ưa chuộng nhất',
      ),
      const SizedBox(height: 12),
      _buildBestSellersCard(context),
      const SizedBox(height: 26),

      // 9. Operational Alerts (System-wide)
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          _buildSectionTitle(
            'Cảnh báo vận hành hệ thống',
            subtitle: 'Các vấn đề phát sinh từ các chi nhánh',
          ),
          Builder(
            builder: (context) {
              final alertCount = state.alerts?.length ?? 0;
              final hasAlerts = alertCount > 0;
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: hasAlerts ? context.error.op(0.12) : const Color(0xFF10B981).op(0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  hasAlerts ? '$alertCount vấn đề' : 'Ổn định',
                  style: context.textSmall.bold
                      .setColor(hasAlerts ? context.error : const Color(0xFF10B981))
                      .setSize(11.5),
                ),
              );
            },
          ),
        ],
      ),
      const SizedBox(height: 12),
      _buildAlertsCard(context),
      const SizedBox(height: 30),
    ];
  }

  // ===========================================================================
  // B. MANAGER DASHBOARD (Ca trực tại cơ sở)
  // ===========================================================================
  List<Widget> _buildManagerDashboard(BuildContext context) {
    return [
      // 1. Manager Header
      _buildManagerHeader(context),
      const SizedBox(height: 16),

      // 2. Branch Status Card (Chi nhánh ca trực)
      if (role.viewBranchStatusCard) ...[
        _buildBranchCard,
        const SizedBox(height: 24),
      ],

      // 3. Daily Business Overview
      _buildSectionTitle('Tổng quan hôm nay', subtitle: 'Cập nhật tức thời theo ca trực'),
      const SizedBox(height: 12),
      _buildRevenueHeroCard(context, isChainWide: false),
      const SizedBox(height: 12),
      _buildMiniKpiGrid(context),
      const SizedBox(height: 26),

      // 4. Manager Quick Actions (Sơ đồ bàn, Nhân viên, Bếp KDS, Báo cáo ca)
      _buildSectionTitle('Thao tác quản lý', subtitle: 'Phím tắt nghiệp vụ ca trực'),
      const SizedBox(height: 12),
      _buildManagerQuickActionsGrid(context),
      const SizedBox(height: 26),

      // 5. Peak Hours Trend
      _buildSectionTitle('Lưu lượng theo khung giờ', subtitle: 'Dự báo giờ cao điểm hôm nay'),
      const SizedBox(height: 12),
      _buildPeakHoursCard(context),
      const SizedBox(height: 26),

      // 6. Actionable Alerts
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          _buildSectionTitle('Cảnh báo vận hành', subtitle: 'Cần quản lý xử lý ngay'),
          Builder(
            builder: (context) {
              final alertCount = state.alerts?.length ?? 0;
              final hasAlerts = alertCount > 0;
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: hasAlerts ? context.error.op(0.12) : const Color(0xFF10B981).op(0.12),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  hasAlerts ? '$alertCount vấn đề' : 'Ổn định',
                  style: context.textSmall.bold
                      .setColor(hasAlerts ? context.error : const Color(0xFF10B981))
                      .setSize(11.5),
                ),
              );
            },
          ),
        ],
      ),
      const SizedBox(height: 12),
      _buildAlertsCard(context),
      const SizedBox(height: 26),

      // 7. Best Sellers Today
      _buildSectionTitle('Món bán chạy hôm nay', subtitle: 'Top món có lượng bán cao nhất'),
      const SizedBox(height: 12),
      _buildBestSellersCard(context),
      const SizedBox(height: 30),
    ];
  }

  // ===========================================================================
  // 1. HEADERS (Admin vs Manager)
  // ===========================================================================
  Widget _buildAdminHeader(BuildContext context) {
    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(2.5),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            gradient: const LinearGradient(
              colors: [Color(0xFFF59E0B), Color(0xFFD97706), Color(0xFFB45309)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFFF59E0B).op(0.35),
                blurRadius: 10,
                offset: const Offset(0, 3),
              ),
            ],
          ),
          child: PublicBuilder(
            listenable: publicApi.userListenable,
            builder: (context, user) => WidgetAvatar(
              name: user?.displayName ?? 'Admin',
              radius: 23,
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2.5),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [Color(0xFFF59E0B), Color(0xFFD97706)],
                      ),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      '👑 QUẢN TRỊ VIÊN',
                      style: context.textSmall.bold
                          .setColor(Colors.white)
                          .setSize(10),
                    ),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    'Toàn quyền hệ thống',
                    style: context.textSmall.setColor(context.hint).setSize(11),
                  ),
                ],
              ),
              const SizedBox(height: 3),
              PublicBuilder(
                listenable: publicApi.userListenable,
                builder: (context, user) => Text(
                  user?.displayName ?? "Ban Quản Trị Chuỗi",
                  style: context.textNormal.bold.setSize(16.5),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
        ),
        _buildNotificationButton(context),
      ],
    );
  }

  Widget _buildManagerHeader(BuildContext context) {
    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(2.5),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            gradient: context.primaryGradient,
          ),
          child: PublicBuilder(
            listenable: publicApi.userListenable,
            builder: (context, user) => WidgetAvatar(
              name: user?.displayName ?? 'Quản lý',
              radius: 22,
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Xin chào, Quản lý!',
                style: context.textSmall.setColor(context.hint),
              ),
              const SizedBox(height: 2),
              PublicBuilder(
                listenable: publicApi.userListenable,
                builder: (context, user) => Text(
                  user?.displayName ?? "Quản lý ca trực",
                  style: context.textNormal.bold.setSize(16),
                ),
              ),
            ],
          ),
        ),
        _buildNotificationButton(context),
      ],
    );
  }

  Widget _buildNotificationButton(BuildContext context) {
    final alertCount = state.alerts?.length ?? 0;
    return InkWell(
      onTap: () {
        if (alertCount > 0) {
          _showAlertsModal(context);
        } else {
          successSnackBar('Hệ thống hoạt động ổn định và an toàn');
        }
      },
      borderRadius: BorderRadius.circular(14),
      child: Container(
        width: 44,
        height: 44,
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(14),
          boxShadow: context.boxShadow,
        ),
        child: Stack(
          alignment: Alignment.center,
          children: [
            Icon(
              Icons.notifications_none_rounded,
              size: 24,
              color: context.text,
            ),
            if (alertCount > 0)
              Positioned(
                top: 10,
                right: 11,
                child: Container(
                  width: 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: context.error,
                    shape: BoxShape.circle,
                    border: Border.all(color: context.surface, width: 1.5),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 2. BRANCH FILTER SELECTOR (Admin Switcher)
  // ===========================================================================
  Widget _buildBranchSelector(BuildContext context) {
    final branches = state.overview?.branchesList ?? [];
    final selectedId = state.selectedBranchId;
    final isAllSelected = selectedId == null || selectedId == 'all';

    return SizedBox(
      height: 40,
      child: ListView(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        children: [
          _buildFilterChip(
            context,
            label: 'Toàn hệ thống',
            icon: Icons.hub_rounded,
            isSelected: isAllSelected,
            onTap: () => emitEvent(const SelectBranchDashboardEvent(branchId: 'all')),
          ),
          const SizedBox(width: 8),
          ...branches.map((b) {
            final isSelected = selectedId == b.branchId;
            return Padding(
              padding: const EdgeInsets.only(right: 8),
              child: _buildFilterChip(
                context,
                label: b.name ?? b.branchCode ?? 'Chi nhánh',
                icon: Icons.storefront_rounded,
                isSelected: isSelected,
                onTap: () => emitEvent(SelectBranchDashboardEvent(branchId: b.branchId)),
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _buildFilterChip(
    BuildContext context, {
    required String label,
    required IconData icon,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? context.primary : context.surface,
          borderRadius: BorderRadius.circular(20),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: context.primary.op(0.35),
                    blurRadius: 8,
                    offset: const Offset(0, 3),
                  ),
                ]
              : context.boxShadow,
          border: Border.all(
            color: isSelected ? context.primary : context.divider.op(0.5),
            width: 1,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              size: 16,
              color: isSelected ? Colors.white : context.hint,
            ),
            const SizedBox(width: 6),
            Text(
              label,
              style: context.textSmall.semiBold
                  .setColor(isSelected ? Colors.white : context.text)
                  .setSize(12.5),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 3. BRANCH STATUS CARD (Manager only)
  // ===========================================================================
  Widget get _buildBranchCard {
    final branchName = state.overview?.branch?.name ?? state.branch?.name ?? (publicApi.user?.branchId != null ? 'Chi nhánh cơ sở' : 'Toàn hệ thống');
    final branchStatus = state.overview?.branch?.status ?? state.branch?.status ?? 'active';
    final isActive = branchStatus == 'active';

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: context.primary.op(0.12),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(
              Icons.storefront_rounded,
              size: 20,
              color: context.primary,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Chi nhánh đang quản lý',
                  style: context.textSmall.setColor(context.hint).setSize(11.5),
                ),
                const SizedBox(height: 2),
                Text(
                  branchName,
                  style: context.textNormal.bold.setSize(14),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
            decoration: BoxDecoration(
              color: (isActive ? const Color(0xFF10B981) : context.hint).op(0.12),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 6,
                  height: 6,
                  decoration: BoxDecoration(
                    color: isActive ? const Color(0xFF10B981) : context.hint,
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 6),
                Text(
                  isActive ? 'Đang mở cửa' : 'Tạm đóng',
                  style: context.textSmall.bold
                      .setColor(isActive ? const Color(0xFF10B981) : context.hint)
                      .setSize(11.5),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 4. REVENUE HERO CARD
  // ===========================================================================
  Widget _buildRevenueHeroCard(BuildContext context, {required bool isChainWide}) {
    final kpi = state.overview?.kpi;
    final todayRevenue = kpi?.todayRevenue ?? 0;
    final servingRev = kpi?.servingRevenue ?? 0;
    final growthRate = kpi?.growthRate ?? 0.0;
    final isPositive = growthRate >= 0;
    final completedOrders = kpi?.completedOrders ?? 0;
    final avgOrder = kpi?.averageOrderValue ?? 0;
    final servedCust = kpi?.servedCustomers ?? 0;

    return InkWell(
      onTap: () => _showRevenueReportModal(context),
      borderRadius: BorderRadius.circular(22),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          gradient: isChainWide
              ? const LinearGradient(
                  colors: [Color(0xFF1E3A8A), Color(0xFF2563EB), Color(0xFF3B82F6)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                )
              : context.primaryGradient,
          borderRadius: BorderRadius.circular(22),
          boxShadow: [
            BoxShadow(
              color: (isChainWide ? const Color(0xFF2563EB) : context.primary).op(0.35),
              blurRadius: 16,
              offset: const Offset(0, 6),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Icon(
                    isChainWide ? Icons.language_rounded : Icons.store_rounded,
                    size: 16,
                    color: Colors.white.op(0.9),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    isChainWide ? 'Doanh thu toàn hệ thống hôm nay' : 'Doanh thu hôm nay',
                    style: context.textSmall
                        .setColor(Colors.white.op(0.95))
                        .setSize(13),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.op(0.2),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      isPositive ? Icons.trending_up_rounded : Icons.trending_down_rounded,
                      size: 14,
                      color: Colors.white,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      '${isPositive ? '+' : ''}${growthRate.toStringAsFixed(1)}%',
                      style: context.textSmall.bold
                          .setColor(Colors.white)
                          .setSize(11.5),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(
                _formatMoney(todayRevenue),
                style: context.textBig.bold
                    .setColor(Colors.white)
                    .setSize(27),
              ),
              if (servingRev > 0) ...[
                const SizedBox(width: 10),
                Flexible(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: Colors.white.op(0.18),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      'Đang ăn: ${_formatMoney(servingRev)}',
                      style: context.textSmall.semiBold
                          .setColor(Colors.white)
                          .setSize(11),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ),
              ],
            ],
          ),
          const SizedBox(height: 16),
          Divider(
            height: 1,
            thickness: 1,
            color: Colors.white.op(0.2),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              _buildHeroSubStat(
                context,
                label: 'Đơn hoàn tất',
                value: '$completedOrders đơn',
              ),
              Container(
                width: 1,
                height: 28,
                color: Colors.white.op(0.2),
              ),
              _buildHeroSubStat(
                context,
                label: 'TB / Đơn hàng',
                value: _formatMoney(avgOrder),
              ),
              Container(
                width: 1,
                height: 28,
                color: Colors.white.op(0.2),
              ),
              _buildHeroSubStat(
                context,
                label: 'Khách phục vụ',
                value: '$servedCust khách',
              ),
            ],
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
            decoration: BoxDecoration(
              color: Colors.white.op(0.15),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                Icon(
                  Icons.bar_chart_rounded,
                  size: 15,
                  color: Colors.white.op(0.95),
                ),
                const SizedBox(width: 6),
                Expanded(
                  child: Text(
                    'Xem chi tiết theo tháng & 12 tháng trong năm',
                    style: context.textSmall.semiBold
                        .setColor(Colors.white.op(0.95))
                        .setSize(11.5),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 6),
                const Icon(
                  Icons.arrow_forward_ios_rounded,
                  size: 12,
                  color: Colors.white,
                ),
              ],
            ),
          ),
        ],
      ),
      ),
    );
  }

  Widget _buildHeroSubStat(
    BuildContext context, {
    required String label,
    required String value,
  }) {
    return Expanded(
      child: Column(
        children: [
          Text(
            label,
            style: context.textSmall
                .setColor(Colors.white.op(0.8))
                .setSize(11),
          ),
          const SizedBox(height: 3),
          Text(
            value,
            style: context.textSmall.bold
                .setColor(Colors.white)
                .setSize(13),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 5. ADMIN KPI GRID (Chi nhánh, Nhân sự tổng, Thực đơn, Đơn hàng chuỗi)
  // ===========================================================================
  Widget _buildAdminKpiGrid(BuildContext context) {
    final kpi = state.overview?.kpi;
    final totalBranches = kpi?.totalBranches ?? 0;
    final activeBranches = kpi?.activeBranches ?? 0;
    final totalStaff = kpi?.totalStaff ?? 0;
    final totalMenu = kpi?.totalMenuItems ?? 0;
    final completedOrders = kpi?.completedOrders ?? 0;
    final avgOrder = kpi?.averageOrderValue ?? 0;

    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.apartment_rounded,
                iconColor: const Color(0xFF3B82F6),
                title: 'Mạng lưới chi nhánh',
                value: '$activeBranches/$totalBranches cơ sở',
                subText: activeBranches > 0 ? '$activeBranches đang hoạt động' : 'Chưa có cơ sở',
                onTap: () => Navigator.pushNamed(context, AppRouter.branch),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.badge_outlined,
                iconColor: const Color(0xFF8B5CF6),
                title: 'Nhân sự toàn hệ thống',
                value: '$totalStaff nhân sự',
                subText: 'Quản lý & Nhân viên',
                onTap: () => Navigator.pushNamed(context, AppRouter.staff),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.restaurant_menu_rounded,
                iconColor: const Color(0xFFF59E0B),
                title: 'Thực đơn món ăn',
                value: '$totalMenu món',
                subText: 'Đang mở bán toàn chuỗi',
                onTap: () => Navigator.pushNamed(context, AppRouter.menu),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.insights_rounded,
                iconColor: const Color(0xFF10B981),
                title: 'Hiệu suất đơn hàng',
                value: '$completedOrders đơn',
                subText: 'TB: ${_formatMoney(avgOrder)}/đơn',
              ),
            ),
          ],
        ),
      ],
    );
  }

  // ===========================================================================
  // 6. BRANCH PERFORMANCE COMPARISON LIST (So sánh từng chi nhánh)
  // ===========================================================================
  Widget _buildBranchPerformanceList(BuildContext context) {
    final list = state.overview?.branchPerformance ?? [];

    return Column(
      children: list.map((b) {
        final revenue = b.todayRevenue ?? 0;
        final orders = b.completedOrders ?? 0;
        final staff = b.staffCount ?? 0;

        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: context.surface,
            borderRadius: BorderRadius.circular(18),
            boxShadow: context.boxShadow,
            border: Border.all(color: context.divider.op(0.4)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(7),
                          decoration: BoxDecoration(
                            color: context.primary.op(0.1),
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Icon(
                            Icons.storefront_rounded,
                            size: 18,
                            color: context.primary,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Flexible(
                                    child: Text(
                                      b.name ?? 'Chi nhánh',
                                      style: context.textNormal.bold.setSize(14.5),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  const SizedBox(width: 6),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: context.field,
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(
                                      b.branchCode ?? 'CN',
                                      style: context.textSmall.bold
                                          .setColor(context.hint)
                                          .setSize(10.5),
                                    ),
                                  ),
                                ],
                              ),
                              if (b.address != null && b.address!.isNotEmpty) ...[
                                const SizedBox(height: 2),
                                Text(
                                  b.address!,
                                  style: context.textSmall.setColor(context.hint).setSize(11),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: (b.status == 'active' ? const Color(0xFF10B981) : context.hint).op(0.12),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      b.status == 'active' ? 'Đang mở cửa' : 'Tạm đóng',
                      style: context.textSmall.bold
                          .setColor(b.status == 'active' ? const Color(0xFF10B981) : context.hint)
                          .setSize(11),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Doanh thu hôm nay',
                        style: context.textSmall.setColor(context.hint).setSize(11.5),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _formatMoney(revenue),
                        style: context.textNormal.bold
                            .setColor(context.primary)
                            .setSize(16),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      _buildBranchMiniStat(
                        context,
                        label: 'Số đơn',
                        value: '$orders đơn',
                      ),
                      const SizedBox(width: 14),
                      _buildBranchMiniStat(
                        context,
                        label: 'Nhân sự cơ sở',
                        value: '$staff người',
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () => Navigator.pushNamed(context, AppRouter.branch),
                  icon: const Icon(Icons.settings_outlined, size: 15),
                  label: const Text('Quản lý cơ sở này'),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: context.primary,
                    side: BorderSide(color: context.primary.op(0.4)),
                    padding: const EdgeInsets.symmetric(vertical: 8),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                  ),
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildBranchMiniStat(BuildContext context, {required String label, required String value}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Text(
          label,
          style: context.textSmall.setColor(context.hint).setSize(11),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: context.textSmall.semiBold.setSize(12.5),
        ),
      ],
    );
  }

  // ===========================================================================
  // 7. QUICK ACTIONS (Admin vs Manager)
  // ===========================================================================
  Widget _buildAdminQuickActionsGrid(BuildContext context) {
    final actions = [
      {
        'title': 'Quản lý Chi nhánh',
        'desc': 'Mạng lưới cơ sở chuỗi',
        'icon': Icons.apartment_rounded,
        'color': context.primary,
        'action': () => Navigator.pushNamed(context, AppRouter.branch),
      },
      {
        'title': 'Nhân sự tổng',
        'desc': 'Tất cả nhân sự chuỗi',
        'icon': Icons.badge_outlined,
        'color': const Color(0xFF3B82F6),
        'action': () => Navigator.pushNamed(context, AppRouter.staff),
      },
      {
        'title': 'Thực đơn món ăn',
        'desc': 'Quản lý món & Giá bán',
        'icon': Icons.restaurant_menu_rounded,
        'color': const Color(0xFFF59E0B),
        'action': () => Navigator.pushNamed(context, AppRouter.menu),
      },
      {
        'title': 'Báo cáo doanh số',
        'desc': 'Chi tiết dòng tiền chuỗi',
        'icon': Icons.insert_chart_outlined_rounded,
        'color': const Color(0xFF10B981),
        'action': () => _showRevenueReportModal(context),
      },
    ];

    return _renderActionsGrid(context, actions);
  }

  Widget _buildManagerQuickActionsGrid(BuildContext context) {
    final actions = [
      {
        'title': 'Sơ đồ bàn',
        'desc': 'Đón khách & Xếp bàn',
        'icon': Icons.table_restaurant_rounded,
        'color': context.primary,
        'action': () => Navigator.pushNamed(context, AppRouter.table),
      },
      {
        'title': 'Quản lý nhân sự',
        'desc': 'Nhân viên ca trực',
        'icon': Icons.badge_outlined,
        'color': const Color(0xFF3B82F6),
        'action': () => Navigator.pushNamed(context, AppRouter.staff),
      },
      {
        'title': 'Tiến độ bếp KDS',
        'desc': 'Theo dõi món đang nấu',
        'icon': Icons.outdoor_grill_rounded,
        'color': context.secondary,
        'action': () => _showKitchenProgressModal(context),
      },
      {
        'title': 'Báo cáo ca trực',
        'desc': 'Chi tiết doanh số ca',
        'icon': Icons.insert_chart_outlined_rounded,
        'color': const Color(0xFFF59E0B),
        'action': () => _showRevenueReportModal(context),
      },
    ];

    return _renderActionsGrid(context, actions);
  }

  Widget _renderActionsGrid(BuildContext context, List<Map<String, dynamic>> actions) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: actions.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 1.5,
      ),
      itemBuilder: (context, index) {
        final item = actions[index];
        final Color itemColor = item['color'] as Color;
        final VoidCallback action = item['action'] as VoidCallback;

        return InkWell(
          onTap: action,
          borderRadius: BorderRadius.circular(18),
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius: BorderRadius.circular(18),
              boxShadow: context.boxShadow,
            ),
            child: Row(
              children: [
                Container(
                  width: 42,
                  height: 42,
                  decoration: BoxDecoration(
                    color: itemColor.op(0.12),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    item['icon'] as IconData,
                    size: 22,
                    color: itemColor,
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item['title'] as String,
                        style: context.textNormal.bold.setSize(13),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        item['desc'] as String,
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  // ===========================================================================
  // 8. MINI KPI GRID (Manager only)
  // ===========================================================================
  Widget _buildMiniKpiGrid(BuildContext context) {
    final kpi = state.overview?.kpi;
    final activeOrders = kpi?.activeOrdersCount ?? 0;
    final cookingItems = kpi?.cookingItemsCount ?? 0;
    final occTables = kpi?.occupiedTables ?? 0;
    final totalTables = kpi?.totalTables ?? 0;
    final availableTables = kpi?.availableTables ?? 0;
    final reservedTables = kpi?.reservedTables ?? 0;
    final rate = kpi?.occupancyRate ?? 0;

    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.receipt_long_rounded,
                iconColor: const Color(0xFF3B82F6),
                title: 'Đơn đang phục vụ',
                value: '$activeOrders đơn',
                subText: 'Đang mở tại bàn',
                onTap: () => Navigator.pushNamed(context, AppRouter.table),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.soup_kitchen_rounded,
                iconColor: context.secondary,
                title: 'Tiến độ bếp',
                value: '$cookingItems món',
                subText: 'Đang nấu / Chờ phục vụ',
                onTap: () => _showKitchenProgressModal(context),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.table_bar_rounded,
                iconColor: const Color(0xFF10B981),
                title: 'Tỷ lệ lấp đầy bàn',
                value: '$rate%',
                subText: '$occTables/$totalTables bàn có khách',
                onTap: () => Navigator.pushNamed(context, AppRouter.table),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMiniKpiCard(
                context,
                icon: Icons.event_seat_rounded,
                iconColor: const Color(0xFF0EA5E9),
                title: 'Bàn trống sẵn sàng',
                value: '$availableTables bàn',
                subText: reservedTables > 0 ? '$reservedTables bàn đã đặt' : 'Sẵn sàng đón khách mới',
                onTap: () => Navigator.pushNamed(context, AppRouter.table),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildMiniKpiCard(
    BuildContext context, {
    required IconData icon,
    required Color iconColor,
    required String title,
    required String value,
    required String subText,
    VoidCallback? onTap,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(18),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(18),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 34,
                  height: 34,
                  decoration: BoxDecoration(
                    color: iconColor.op(0.12),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(icon, size: 18, color: iconColor),
                ),
                const SizedBox(height: 10),
                Text(
                  title,
                  style: context.textSmall.setColor(context.hint).setSize(11.5),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: context.textNormal.bold.setSize(15),
                ),
                const SizedBox(height: 4),
                Text(
                  subText,
                  style: context.textSmall
                      .setColor(context.text.op(0.7))
                      .setSize(11),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // ===========================================================================
  // 9. PEAK HOURS TREND
  // ===========================================================================
  Widget _buildPeakHoursCard(BuildContext context) {
    final peakHours = state.peakHours ?? [];
    final maxOrderCount = peakHours.fold<int>(
      0,
      (max, p) => (p.orderCount ?? 0) > max ? p.orderCount! : max,
    );

    final List<Map<String, dynamic>> hours = peakHours.isNotEmpty
        ? peakHours.map((p) {
            final count = p.orderCount ?? 0;
            final double ratio = maxOrderCount > 0 ? (count / maxOrderCount).clamp(0.12, 1.0) : 0.08;
            return {
              'time': p.timeSlot?.split(' - ').first ?? p.label ?? '',
              'val': count > 0 ? ratio : 0.08,
              'isPeak': p.isPeak,
              'count': count,
            };
          }).toList()
        : [
            {'time': '10h', 'val': 0.08, 'isPeak': false, 'count': 0},
            {'time': '12h', 'val': 0.08, 'isPeak': false, 'count': 0},
            {'time': '14h', 'val': 0.08, 'isPeak': false, 'count': 0},
            {'time': '17h', 'val': 0.08, 'isPeak': false, 'count': 0},
            {'time': '19h', 'val': 0.08, 'isPeak': false, 'count': 0},
            {'time': '21h', 'val': 0.08, 'isPeak': false, 'count': 0},
          ];

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(20),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Khung giờ đông khách',
                style: context.textNormal.semiBold.setSize(13.5),
              ),
              Row(
                children: [
                  Container(
                    width: 8,
                    height: 8,
                    decoration: BoxDecoration(
                      color: context.primary,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Text(
                    maxOrderCount > 0 ? 'Giờ cao điểm ghi nhận thực tế' : 'Chưa có lưu lượng đơn',
                    style: context.textSmall.setColor(context.hint).setSize(11),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: hours.map((item) {
              final double ratio = item['val'] as double;
              final bool isPeak = item['isPeak'] as bool;
              final int count = item['count'] as int;

              return Column(
                children: [
                  if (count > 0)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Text(
                        '$count',
                        style: context.textSmall.bold
                            .setColor(isPeak ? context.primary : context.hint)
                            .setSize(10.5),
                      ),
                    ),
                  Container(
                    width: 32,
                    height: 90 * ratio,
                    decoration: BoxDecoration(
                      gradient: isPeak ? context.primaryGradient : null,
                      color: isPeak ? null : (count > 0 ? context.field.op(0.8) : context.field.op(0.4)),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: isPeak
                        ? const Align(
                            alignment: Alignment.topCenter,
                            child: Padding(
                              padding: EdgeInsets.only(top: 4),
                              child: Icon(
                                Icons.flash_on_rounded,
                                size: 12,
                                color: Colors.white,
                              ),
                            ),
                          )
                        : null,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    item['time'] as String,
                    style: (isPeak
                            ? context.textSmall.bold.setColor(context.primary)
                            : context.textSmall.setColor(context.hint))
                        .setSize(11.5),
                  ),
                ],
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 10. ACTIONABLE OPERATIONAL ALERTS
  // ===========================================================================
  Widget _buildAlertsCard(BuildContext context) {
    final dynamicAlerts = state.alerts;

    if (dynamicAlerts == null || dynamicAlerts.isEmpty) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(18),
          boxShadow: context.boxShadow,
          border: Border.all(color: const Color(0xFF10B981).op(0.2)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: const Color(0xFF10B981).op(0.12),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.check_circle_outline_rounded, color: Color(0xFF10B981), size: 22),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Ca trực hoạt động ổn định',
                    style: context.textNormal.bold.setSize(13.5),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Không có món bị trễ hoặc cảnh báo vận hành phát sinh.',
                    style: context.textSmall.setColor(context.hint).setSize(11.5),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    final alerts = dynamicAlerts.map((a) {
      final isWarning = a.severity == 'warning' || a.severity == 'high';
      return {
        'icon': isWarning ? Icons.timer_outlined : Icons.bookmark_rounded,
        'color': isWarning ? context.error : const Color(0xFF6366F1),
        'title': a.title ?? 'Cảnh báo ca trực',
        'desc': a.message ?? '',
        'action': isWarning ? 'Xử lý ngay' : 'Xem chi tiết',
      };
    }).toList();

    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: List.generate(alerts.length * 2 - 1, (index) {
          if (index.isOdd) {
            return Divider(
              height: 1,
              indent: 56,
              endIndent: 16,
              color: context.divider,
            );
          }
          final item = alerts[index ~/ 2];
          final Color alertColor = item['color'] as Color;

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: alertColor.op(0.12),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(item['icon'] as IconData, size: 18, color: alertColor),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item['title'] as String,
                        style: context.textNormal.semiBold.setSize(13),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        item['desc'] as String,
                        style: context.textSmall.setColor(context.hint).setSize(11.5),
                      ),
                    ],
                  ),
                ),
                InkWell(
                  onTap: () {
                    if (item['action'] == 'Xem bàn' && role.canBookTableForGuest) {
                      Navigator.pushNamed(context, AppRouter.table);
                    } else {
                      successSnackBar('Đã tiếp nhận xử lý: ${item['title']}');
                    }
                  },
                  borderRadius: BorderRadius.circular(8),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: alertColor.op(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      item['action'] as String,
                      style: context.textSmall.bold
                          .setColor(alertColor)
                          .setSize(11),
                    ),
                  ),
                ),
              ],
            ),
          );
        }),
      ),
    );
  }

  // ===========================================================================
  // 11. BEST SELLERS
  // ===========================================================================
  Widget _buildBestSellersCard(BuildContext context) {
    final dynamicBestSellers = state.bestSellers;

    if (dynamicBestSellers == null || dynamicBestSellers.isEmpty) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(18),
          boxShadow: context.boxShadow,
        ),
        child: Column(
          children: [
            Icon(Icons.restaurant_menu_rounded, size: 36, color: context.hint.op(0.5)),
            const SizedBox(height: 8),
            Text(
              'Chưa có dữ liệu món bán chạy',
              style: context.textNormal.semiBold.setSize(13.5),
            ),
            const SizedBox(height: 3),
            Text(
              'Danh sách sẽ tự động xếp hạng khi các bàn gọi món.',
              style: context.textSmall.setColor(context.hint).setSize(11.5),
            ),
          ],
        ),
      );
    }

    final items = dynamicBestSellers.asMap().entries.map((entry) {
      final idx = entry.key;
      final item = entry.value;
      final rankStr = idx == 0 ? '🥇' : (idx == 1 ? '🥈' : (idx == 2 ? '🥉' : '${idx + 1}'));
      return {
        'rank': rankStr,
        'name': item.name ?? 'Món ngon',
        'qty': '${item.quantitySold ?? 0} ${item.unit ?? 'phần'}',
        'revenue': _formatMoney(item.totalRevenue ?? 0),
      };
    }).toList();

    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: List.generate(items.length * 2 - 1, (index) {
          if (index.isOdd) {
            return Divider(
              height: 1,
              indent: 48,
              endIndent: 16,
              color: context.divider,
            );
          }
          final item = items[index ~/ 2];

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              children: [
                SizedBox(
                  width: 24,
                  child: Center(
                    child: Text(
                      item['rank']!,
                      style: context.textSmall.bold
                          .setColor(context.text)
                          .setSize(13),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item['name']!,
                        style: context.textNormal.medium.setSize(13),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'Đã bán: ${item['qty']}',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11.5),
                      ),
                    ],
                  ),
                ),
                Text(
                  item['revenue']!,
                  style: context.textSmall.bold
                      .setColor(context.primary)
                      .setSize(12.5),
                ),
              ],
            ),
          );
        }),
      ),
    );
  }

  // ===========================================================================
  // 12. ADMIN MODALS (Báo cáo doanh số)
  // ===========================================================================

  void _showRevenueReportModal(BuildContext context, {String initialPeriod = 'month'}) {
    final overview = state.overview;
    final branchId = state.selectedBranchId ?? overview?.branch?.branchId;
    final branchName = overview?.branch?.name ??
        state.branch?.name ??
        (role.isAdmin ? 'Toàn hệ thống' : 'Chi nhánh cơ sở');
    final branchesList =
        role.isAdmin ? (overview?.branchesList ?? const []) : const <DashboardBranchEntity>[];

    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => RevenueReportView(
          initialBranchId: branchId,
          initialBranchName: branchName,
          branchesList: branchesList,
          initialPeriod: initialPeriod,
          fetchReport: ({
            String? branchId,
            required String period,
            int? year,
            int? month,
          }) =>
              bloc.fetchRevenueReport(
            branchId: branchId,
            period: period,
            year: year,
            month: month,
          ),
        ),
      ),
    );
  }

  void _showKitchenProgressModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (_) => _KitchenOrdersBottomSheet(
        fetchKitchenOrders: () => bloc.fetchKitchenOrders(),
        onUpdateItemStatus: (orderId, itemId, status) =>
            bloc.updateKitchenItemStatus(
          orderId: orderId,
          itemId: itemId,
          status: status,
        ),
        onOpenTables: () {
          Navigator.pushNamed(context, AppRouter.table);
        },
      ),
    );
  }

  void _showAlertsModal(BuildContext context) {
    final alerts = state.alerts ?? [];

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (ctx) => Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: context.divider,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'Danh sách cảnh báo ca trực',
                style: context.textNormal.bold.setSize(16.5),
              ),
              const SizedBox(height: 4),
              Text(
                'Các sự kiện cần nhân viên và quản lý xử lý kịp thời',
                style: context.textSmall.setColor(context.hint).setSize(11.5),
              ),
              const SizedBox(height: 16),
              if (alerts.isEmpty)
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: const Color(0xFF10B981).op(0.1),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.check_circle_rounded, color: Color(0xFF10B981)),
                      const SizedBox(width: 10),
                      Text(
                        'Hệ thống hoạt động ổn định, không có cảnh báo.',
                        style: context.textSmall.bold.setColor(const Color(0xFF10B981)),
                      ),
                    ],
                  ),
                )
              else
                ConstrainedBox(
                  constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * 0.4),
                  child: ListView.separated(
                    shrinkWrap: true,
                    itemCount: alerts.length,
                    separatorBuilder: (context, index) => const Divider(height: 12),
                    itemBuilder: (context, index) {
                      final a = alerts[index];
                      final isWarning = a.severity == 'warning' || a.severity == 'high';
                      final color = isWarning ? context.error : const Color(0xFF6366F1);

                      return Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(isWarning ? Icons.warning_amber_rounded : Icons.info_outline_rounded,
                              color: color, size: 20),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(a.title ?? 'Cảnh báo', style: context.textSmall.bold),
                                const SizedBox(height: 2),
                                Text(a.message ?? '', style: context.textSmall.setColor(context.hint)),
                              ],
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () => Navigator.pop(ctx),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: context.primary,
                    minimumSize: const Size(0, 44),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  child: const Text('Đóng', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  String _formatMoney(num? amount) {
    if (amount == null) return '0 đ';
    final str = amount.toInt().toString();
    final reg = RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))');
    return '${str.replaceAllMapped(reg, (Match m) => '${m[1]}.')} đ';
  }

  Widget _buildSectionTitle(String title, {String? subtitle}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: context.textNormal.bold.setSize(15.5),
        ),
        if (subtitle != null) ...[
          const SizedBox(height: 2),
          Text(
            subtitle,
            style: context.textSmall.setColor(context.hint).setSize(11.5),
          ),
        ],
      ],
    );
  }
}

class _KitchenOrdersBottomSheet extends StatefulWidget {
  final Future<Result<ModelKitchenOrders>> Function() fetchKitchenOrders;
  final Future<Result<ModelGuestOrder>> Function(
    String orderId,
    String itemId,
    String status,
  ) onUpdateItemStatus;
  final VoidCallback onOpenTables;

  const _KitchenOrdersBottomSheet({
    required this.fetchKitchenOrders,
    required this.onUpdateItemStatus,
    required this.onOpenTables,
  });

  @override
  State<_KitchenOrdersBottomSheet> createState() =>
      _KitchenOrdersBottomSheetState();
}

class _KitchenOrdersBottomSheetState extends State<_KitchenOrdersBottomSheet> {
  List<KitchenOrderData> _orders = const [];
  bool _isLoading = true;
  String? _updatingItemId;
  String? _errorMessage;
  Timer? _pollingTimer;

  @override
  void initState() {
    super.initState();
    _loadOrders();
    _pollingTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (mounted && _updatingItemId == null) {
        _loadOrders(silent: true);
      }
    });
  }

  @override
  void dispose() {
    _pollingTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadOrders({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _isLoading = true;
        _errorMessage = null;
      });
    }
    final res = await widget.fetchKitchenOrders();
    if (!mounted) return;
    if (res is Success<ModelKitchenOrders>) {
      setState(() {
        _orders = res.value.data;
        _isLoading = false;
        _errorMessage = null;
      });
    } else if (res is Failure<ModelKitchenOrders>) {
      setState(() {
        _isLoading = false;
        if (!silent) _errorMessage = res.message;
      });
    }
  }

  Future<void> _advanceStatus(
    String? orderId,
    GuestOrderItem item,
    String nextStatus,
  ) async {
    final itemId = item.id;
    if (orderId == null || itemId == null) return;

    setState(() {
      _updatingItemId = itemId;
      _errorMessage = null;
    });
    final res = await widget.onUpdateItemStatus(orderId, itemId, nextStatus);
    if (!mounted) return;
    if (res is Success<ModelGuestOrder>) {
      _updatingItemId = null;
      await _loadOrders(silent: true);
    } else if (res is Failure<ModelGuestOrder>) {
      setState(() {
        _updatingItemId = null;
        _errorMessage = res.message;
      });
    }
  }

  (String, String, Color)? _nextAction(String? status) {
    switch (status) {
      case 'pending':
        return ('cooking', 'Nhận nấu', const Color(0xFF3B82F6));
      case 'cooking':
        return ('ready', 'Món xong', const Color(0xFF10B981));
      case 'ready':
        return ('served', 'Đã lên bàn', const Color(0xFF059669));
      default:
        return null;
    }
  }

  @override
  Widget build(BuildContext context) {
    int pendingCount = 0;
    int cookingCount = 0;
    int readyCount = 0;
    for (final ord in _orders) {
      for (final it in ord.items) {
        if (it.status == 'pending') pendingCount += it.quantity;
        if (it.status == 'cooking') cookingCount += it.quantity;
        if (it.status == 'ready') readyCount += it.quantity;
      }
    }

    return Container(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.85,
      ),
      padding: const EdgeInsets.fromLTRB(20, 14, 20, 20),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: context.divider,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: context.secondary.op(0.12),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(
                    Icons.soup_kitchen_rounded,
                    color: context.secondary,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Bếp KDS • Món khách đang gọi',
                        style: context.textNormal.bold.setSize(16.5),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        'Tự động đồng bộ mỗi 4 giây theo thứ tự gọi món',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11.5),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  onPressed: () => _loadOrders(),
                  icon: Icon(Icons.refresh_rounded, color: context.hint, size: 20),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                _buildKdsPill('Chờ nấu', pendingCount, const Color(0xFFF59E0B)),
                const SizedBox(width: 8),
                _buildKdsPill('Đang nấu', cookingCount, const Color(0xFF3B82F6)),
                const SizedBox(width: 8),
                _buildKdsPill('Sẵn sàng', readyCount, const Color(0xFF10B981)),
              ],
            ),
            if (_errorMessage != null) ...[
              const SizedBox(height: 10),
              Text(
                _errorMessage!,
                style: context.textSmall.semiBold
                    .setColor(context.error)
                    .setSize(12),
              ),
            ],
            const SizedBox(height: 12),
            Divider(height: 1, color: context.divider.op(0.4)),
            const SizedBox(height: 12),
            if (_isLoading)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 40),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_orders.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 36),
                child: Center(
                  child: Column(
                    children: [
                      Icon(
                        Icons.check_circle_outline_rounded,
                        size: 44,
                        color: const Color(0xFF10B981).op(0.7),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'Hiện không có món nào chờ chế biến',
                        style: context.textNormal.semiBold.setSize(14),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Khi khách gọi món trên máy bàn, danh sách sẽ hiện ngay tại đây',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(12),
                        textAlign: TextAlign.center,
                      ),
                    ],
                  ),
                ),
              )
            else
              Flexible(
                child: ListView.separated(
                  shrinkWrap: true,
                  itemCount: _orders.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 12),
                  itemBuilder: (context, idx) {
                    final ord = _orders[idx];
                    final tableLabel = ord.tableNumber != null
                        ? 'Bàn ${ord.tableNumber.toString().padLeft(2, '0')}'
                        : 'Bàn ?';

                    return Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: context.background,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: context.divider.op(0.4)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Row(
                                children: [
                                  Icon(
                                    Icons.table_restaurant_rounded,
                                    size: 16,
                                    color: context.primary,
                                  ),
                                  const SizedBox(width: 6),
                                  Text(
                                    tableLabel,
                                    style: context.textNormal.bold
                                        .setColor(context.primary)
                                        .setSize(14),
                                  ),
                                  if (ord.orderCode != null) ...[
                                    const SizedBox(width: 6),
                                    Text(
                                      '#${ord.orderCode}',
                                      style: context.textSmall
                                          .setColor(context.hint)
                                          .setSize(11),
                                    ),
                                  ],
                                ],
                              ),
                              Text(
                                '${ord.items.length} mục',
                                style: context.textSmall.semiBold
                                    .setColor(context.hint)
                                    .setSize(11.5),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          ...ord.items.map((item) {
                            final next = _nextAction(item.status);
                            final isUpdating = _updatingItemId == item.id;
                            return Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 7,
                                      vertical: 3,
                                    ),
                                    decoration: BoxDecoration(
                                      color: item.statusColor.withValues(alpha: 0.14),
                                      borderRadius: BorderRadius.circular(7),
                                    ),
                                    child: Text(
                                      '${item.quantity}x',
                                      style: TextStyle(
                                        color: item.statusColor,
                                        fontSize: 11.5,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          item.name ?? 'Món ăn',
                                          style: context.textSmall.bold
                                              .setSize(13),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                        if (item.note != null &&
                                            item.note!.isNotEmpty)
                                          Text(
                                            'Ghi chú: ${item.note}',
                                            style: context.textSmall.italic
                                                .setColor(context.hint)
                                                .setSize(11),
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                          ),
                                      ],
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  if (isUpdating)
                                    const SizedBox(
                                      width: 18,
                                      height: 18,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                      ),
                                    )
                                  else if (next != null)
                                    InkWell(
                                      onTap: () => _advanceStatus(
                                        ord.idOrder,
                                        item,
                                        next.$1,
                                      ),
                                      borderRadius: BorderRadius.circular(8),
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 10,
                                          vertical: 5,
                                        ),
                                        decoration: BoxDecoration(
                                          color: next.$3,
                                          borderRadius: BorderRadius.circular(8),
                                        ),
                                        child: Text(
                                          next.$2,
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontSize: 11,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                    ),
                                ],
                              ),
                            );
                          }),
                        ],
                      ),
                    );
                  },
                ),
              ),
            const SizedBox(height: 14),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.pop(context),
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size(0, 44),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: const Text('Đóng'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      Navigator.pop(context);
                      widget.onOpenTables();
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: context.primary,
                      minimumSize: const Size(0, 44),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: const Text(
                      'Xem sơ đồ bàn',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildKdsPill(String label, int count, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Column(
          children: [
            Text(
              '$count',
              style: TextStyle(
                color: color,
                fontSize: 15,
                fontWeight: FontWeight.bold,
              ),
            ),
            Text(
              label,
              style: TextStyle(
                color: color,
                fontSize: 11,
                fontWeight: FontWeight.w600,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }
}
