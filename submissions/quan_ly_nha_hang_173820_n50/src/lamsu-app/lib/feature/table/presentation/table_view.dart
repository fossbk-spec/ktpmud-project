import 'dart:async';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/table/domain/entities/table_entity.dart';
import 'package:lamsu_app/feature/table/presentation/table_bloc.dart';
import 'package:lamsu_app/feature/table/presentation/table_state.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_input.dart';
import 'package:lamsu_app/widget/lamsu_search_input.dart';

@RegisterLayout(AppRouter.table)
class TableView extends BaseView {
  const TableView({super.key, super.args});

  @override
  State<TableView> createState() => _TableViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<TableBloc>(),
        child: TableView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _TableViewState extends BaseViewState<TableView, TableBloc, TableState> {
  @override
  bool get enableListenBuilderLoading => false;

  @override
  bool get enableListenBuilderError => false;

  @override
  void dispose() {
    pullProgressCubit.reset();
    super.dispose();
  }

  @override
  Widget buildSuccessView() {
    final allTables = state.tables;
    final totalCount = allTables.length;
    final availableCount = allTables.where((t) => t.status?.toLowerCase() == 'available').length;
    final occupiedCount = allTables.where((t) => t.status?.toLowerCase() == 'occupied').length;
    final reservedCount = allTables.where((t) => t.status?.toLowerCase() == 'reserved').length;
    final servingTables = allTables
        .where((t) =>
            t.status?.toLowerCase() == 'occupied' &&
            (t.orderTotalAmount ?? 0) > 0)
        .toList();
    final num servingTotalAmount = servingTables.fold<num>(
      0,
      (sum, t) => sum + (t.orderTotalAmount ?? 0),
    );
    final int servingTotalItems = servingTables.fold<int>(
      0,
      (sum, t) => sum + (t.orderItemCount ?? 0),
    );

    return Scaffold(
      backgroundColor: context.background,
      appBar: LamsuAppbar(
        title: 'Sơ đồ bàn',
        subtitle: 'Khu vực phục vụ • $totalCount bàn',
        pullProgress: pullProgressCubit,
        actions: [
          // Nút Đón khách nhanh (dành cho quản lý đứng quầy)
          IconButton(
            onPressed: () => _showCheckInBottomSheet(),
            icon: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: context.primary.op(0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.person_add_alt_1_rounded,
                size: 18,
                color: context.primary,
              ),
            ),
            tooltip: 'Đón khách & Xếp bàn',
          ),

          // Nút chuyển chế độ xem (Lưới / Danh sách)
          IconButton(
            onPressed: () => emitEvent(const ToggleViewModeEvent()),
            icon: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: context.field,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                state.isGridView ? Icons.view_list_rounded : Icons.grid_view_rounded,
                size: 18,
                color: context.icon,
              ),
            ),
            tooltip: state.isGridView ? 'Chế độ danh sách' : 'Chế độ lưới',
          ),

          // Nút Thêm bàn mới
          IconButton(
            onPressed: () => _showAddTableBottomSheet(),
            icon: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: context.field,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                Icons.add_rounded,
                size: 18,
                color: context.icon,
              ),
            ),
            tooltip: 'Thêm bàn mới',
          ),
        ],
      ),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            CoreAppBarListIntermediateSpace(pullProgress: pullProgressCubit),

            // 1. Ô tìm kiếm bàn hoặc tên khách
            LamsuSearchInput(
              controller: bloc.searchController,
              hintText: 'Tìm kiếm số bàn hoặc tên khách (VD: 07, Hải)...',
              padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
              onChanged: (val) => emitEvent(SearchTableEvent(val)),
              onClear: () => emitEvent(const SearchTableEvent('')),
            ),

            // 2. Nội dung chính dạng cuộn với WidgetListView
            Expanded(
              child: WidgetListView(
                enablePullWidgetAppBar: true,
                pullProgress: pullProgressCubit,
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
                onRefresh: () async => emitEvent(const RefreshTablesEvent()),
                children: [
                  // Banner Đón khách & Xếp bàn nhanh (dành cho quản lý đứng quầy)
                  _buildFrontDeskCheckInBanner(),
                  const SizedBox(height: 12),

                  // Thanh thống kê nhanh & bộ lọc trạng thái
                  _buildQuickStatsCard(
                    total: totalCount,
                    available: availableCount,
                    occupied: occupiedCount,
                    reserved: reservedCount,
                  ),
                  if (servingTotalAmount > 0) ...[
                    const SizedBox(height: 10),
                    _buildActiveDiningSummaryCard(
                      tableCount: servingTables.length,
                      itemCount: servingTotalItems,
                      totalAmount: servingTotalAmount,
                    ),
                  ],
                  const SizedBox(height: 10),

                  // Thanh lọc sức chứa
                  _buildCapacityFilterStrip(),
                  const SizedBox(height: 14),

                  // Header kết quả lọc (khi đang lọc hoặc tìm kiếm)
                  if (state.searchKeyword.isNotEmpty || state.selectedStatus != 'all' || state.selectedCapacity != null) ...[
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Kết quả lọc',
                          style: context.textNormal.bold.setSize(13.5),
                        ),
                        Text(
                          '${state.filteredTables.length} bàn',
                          style: context.textSmall
                              .setColor(context.hint)
                              .semiBold,
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                  ],

                  // Danh sách / Lưới sơ đồ bàn
                  if (state.filteredTables.isEmpty)
                    _buildEmptyState()
                  else if (state.isGridView)
                    _buildTableGrid(state.filteredTables)
                  else
                    ...state.filteredTables.map((table) => Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: _buildModernTableListTile(table),
                        )),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 1. FRONT DESK CHECK-IN BANNER (THAO TÁC ĐÓN KHÁCH TẠI QUẦY)
  // ===========================================================================
  Widget _buildFrontDeskCheckInBanner() {
    return InkWell(
      onTap: () => _showCheckInBottomSheet(),
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: [
              context.primary,
              context.primary.withValues(alpha: 0.85),
            ],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: context.primary.withValues(alpha: 0.28),
              blurRadius: 10,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(9),
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.2),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.person_add_alt_1_rounded,
                color: Colors.white,
                size: 20,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Đón khách & Xếp bàn',
                    style: context.textNormal.bold.setColor(Colors.white).setSize(14.5),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Hỏi số lượng người, tên khách để xếp bàn ngay',
                    style: context.textSmall.setColor(Colors.white.withValues(alpha: 0.88)).setSize(11.5),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.08),
                    blurRadius: 4,
                  ),
                ],
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    'Mở bàn',
                    style: context.textSmall.bold.setColor(context.primary).setSize(12),
                  ),
                  const SizedBox(width: 4),
                  Icon(
                    Icons.arrow_forward_ios_rounded,
                    size: 10,
                    color: context.primary,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 2. QUICK STATS & STATUS FILTER
  // ===========================================================================
  Widget _buildQuickStatsCard({
    required int total,
    required int available,
    required int occupied,
    required int reserved,
  }) {
    final currentStatus = state.selectedStatus;

    return Container(
      padding: const EdgeInsets.all(6),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
        border: Border.all(color: context.divider.withValues(alpha: 0.4), width: 0.8),
      ),
      child: Row(
        children: [
          _buildFilterChipItem(
            label: 'Tất cả',
            count: total,
            statusValue: 'all',
            isSelected: currentStatus == 'all',
            activeColor: context.text,
            icon: Icons.apps_rounded,
          ),
          const SizedBox(width: 4),
          _buildFilterChipItem(
            label: 'Trống',
            count: available,
            statusValue: 'available',
            isSelected: currentStatus == 'available',
            activeColor: const Color(0xFF10B981),
            icon: Icons.check_circle_outline_rounded,
          ),
          const SizedBox(width: 4),
          _buildFilterChipItem(
            label: 'Có khách',
            count: occupied,
            statusValue: 'occupied',
            isSelected: currentStatus == 'occupied',
            activeColor: const Color(0xFFC4694A),
            icon: Icons.restaurant_rounded,
          ),
          const SizedBox(width: 4),
          _buildFilterChipItem(
            label: 'Đã đặt',
            count: reserved,
            statusValue: 'reserved',
            isSelected: currentStatus == 'reserved',
            activeColor: const Color(0xFF6366F1),
            icon: Icons.bookmark_added_rounded,
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChipItem({
    required String label,
    required int count,
    required String statusValue,
    required bool isSelected,
    required Color activeColor,
    required IconData icon,
  }) {
    return Expanded(
      child: InkWell(
        onTap: () => emitEvent(FilterStatusTableEvent(statusValue)),
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: isSelected ? activeColor.withValues(alpha: 0.14) : Colors.transparent,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected ? activeColor.withValues(alpha: 0.5) : Colors.transparent,
              width: 1,
            ),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    icon,
                    size: 13,
                    color: isSelected ? activeColor : context.hint,
                  ),
                  const SizedBox(width: 4),
                  Flexible(
                    child: Text(
                      count.toString(),
                      style: context.textNormal.bold
                          .setColor(isSelected ? activeColor : context.text)
                          .setSize(14),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 2),
              Text(
                label,
                style: context.textSmall.semiBold
                    .setColor(isSelected ? activeColor : context.hint)
                    .setSize(11),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ===========================================================================
  // 2B. ACTIVE DINING SUMMARY BANNER (Tổng tiền khách đang ăn tại quán)
  // ===========================================================================
  Widget _buildActiveDiningSummaryCard({
    required int tableCount,
    required int itemCount,
    required num totalAmount,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: const Color(0xFFC4694A).withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: const Color(0xFFC4694A).withValues(alpha: 0.3),
        ),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(7),
            decoration: BoxDecoration(
              color: const Color(0xFFC4694A).withValues(alpha: 0.16),
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Icon(
              Icons.restaurant_rounded,
              size: 16,
              color: Color(0xFFC4694A),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Đang ăn tại quán ($tableCount bàn • $itemCount món)',
                  style: context.textSmall.bold
                      .setColor(const Color(0xFFC4694A))
                      .setSize(11.5),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                Text(
                  'Chạm vào bàn để xem món đã gọi & thanh toán',
                  style: context.textSmall
                      .setColor(context.hint)
                      .setSize(10.5),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Text(
            _formatMoney(totalAmount),
            style: context.textNormal.bold
                .setColor(const Color(0xFFC4694A))
                .setSize(14.5),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 3. CAPACITY FILTER STRIP
  // ===========================================================================
  Widget _buildCapacityFilterStrip() {
    final capacities = [null, 2, 4, 6, 8];

    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      physics: const BouncingScrollPhysics(),
      child: Row(
        children: capacities.map((cap) {
          final isSelected = state.selectedCapacity == cap;
          final label = cap == null ? 'Mọi sức chứa' : '$cap chỗ';

          return Padding(
            padding: const EdgeInsets.only(right: 6),
            child: InkWell(
              onTap: () => emitEvent(FilterCapacityTableEvent(cap)),
              borderRadius: BorderRadius.circular(20),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: isSelected ? context.primary : context.surface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: isSelected ? context.primary : context.divider.withValues(alpha: 0.5),
                    width: 0.9,
                  ),
                  boxShadow: isSelected
                      ? [
                          BoxShadow(
                            color: context.primary.withValues(alpha: 0.25),
                            blurRadius: 6,
                            offset: const Offset(0, 2),
                          ),
                        ]
                      : null,
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (cap != null) ...[
                      Icon(
                        Icons.chair_outlined,
                        size: 12,
                        color: isSelected ? Colors.white : context.hint,
                      ),
                      const SizedBox(width: 4),
                    ],
                    Text(
                      label,
                      style: context.textSmall.semiBold
                          .setColor(isSelected ? Colors.white : context.text)
                          .setSize(11.5),
                    ),
                  ],
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }

  // ===========================================================================
  // 4. TABLE GRID (CHUNKED 2-COLUMN ROWS)
  // ===========================================================================
  Widget _buildTableGrid(List<TableDataEntity> tables) {
    final List<Widget> rows = [];
    for (int i = 0; i < tables.length; i += 2) {
      final first = tables[i];
      final second = (i + 1 < tables.length) ? tables[i + 1] : null;

      rows.add(
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(child: _buildModernTableCard(first)),
              const SizedBox(width: 12),
              if (second != null)
                Expanded(child: _buildModernTableCard(second))
              else
                const Expanded(child: SizedBox()),
            ],
          ),
        ),
      );
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: rows,
    );
  }

  // ===========================================================================
  // 5. MODERN TABLE CARD (ELEGANT RESTAURANT TILE)
  // ===========================================================================
  Widget _buildModernTableCard(TableDataEntity table) {
    final statusConfig = _getStatusConfig(table.status);
    final tableNum = table.tableNumber?.toString().padLeft(2, '0') ?? '??';
    final isOccupied = table.status?.toLowerCase() == 'occupied';
    final isReserved = table.status?.toLowerCase() == 'reserved';
    final capacity = table.capacity ?? 4;

    return InkWell(
      onTap: () => _showTableDetailBottomSheet(table),
      borderRadius: BorderRadius.circular(18),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(18),
          boxShadow: context.boxShadow,
          border: Border.all(
            color: isOccupied
                ? statusConfig.color.withValues(alpha: 0.4)
                : statusConfig.color.withValues(alpha: 0.2),
            width: isOccupied ? 1.4 : 1,
          ),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            // Top: Table Number & Capacity Badge
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    'Bàn $tableNum',
                    style: context.textNormal.bold.setSize(15.5),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                const SizedBox(width: 4),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2.5),
                  decoration: BoxDecoration(
                    color: context.field,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.chair_outlined, size: 11, color: context.hint),
                      const SizedBox(width: 3),
                      Text(
                        '$capacity chỗ',
                        style: context.textSmall.semiBold
                            .setColor(context.hint)
                            .setSize(10.5),
                      ),
                    ],
                  ),
                ),
              ],
            ),

            const SizedBox(height: 8),

            // Center: Visual Restaurant Table with surrounding chairs
            _buildVisualTableWithChairs(
              tableNum: tableNum,
              capacity: capacity,
              color: statusConfig.color,
              isOccupied: isOccupied,
              isReserved: isReserved,
            ),
            const SizedBox(height: 8),

            // Customer Name Tag (nếu có khách hoặc đặt trước)
            if (isOccupied && table.customerName != null)
              Container(
                margin: const EdgeInsets.only(bottom: 6),
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(
                  color: statusConfig.color.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.person, size: 10, color: statusConfig.color),
                    const SizedBox(width: 3),
                    Flexible(
                      child: Text(
                        '${table.customerName} (${table.customerCount ?? capacity}k)',
                        style: context.textSmall.bold.setColor(statusConfig.color).setSize(10.5),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              )
            else if (isReserved && table.reservationCustomerName != null)
              Container(
                margin: const EdgeInsets.only(bottom: 6),
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(
                  color: statusConfig.color.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.bookmark_rounded, size: 10, color: statusConfig.color),
                    const SizedBox(width: 3),
                    Flexible(
                      child: Text(
                        '${table.reservationCustomerName} (${table.reservationCustomerCount ?? capacity}k)',
                        style: context.textSmall.bold.setColor(statusConfig.color).setSize(10.5),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),

            // Bottom: Status Tag with glowing dot
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
              decoration: BoxDecoration(
                color: statusConfig.color.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: statusConfig.color,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 4),
                  Flexible(
                    child: Text.rich(
                      TextSpan(
                        text: isOccupied && (table.orderTotalAmount ?? 0) > 0
                            ? 'Đang ăn'
                            : statusConfig.label,
                        style: context.textSmall.bold
                            .setColor(statusConfig.color)
                            .setSize(11),
                        children: [
                          if (isOccupied)
                            TextSpan(
                              text: (table.orderTotalAmount ?? 0) > 0
                                  ? ' • ${_formatMoney(table.orderTotalAmount)}'
                                  : ' • Chưa gọi món',
                              style: context.textSmall
                                  .setColor(statusConfig.color.withValues(alpha: 0.9))
                                  .bold
                                  .setSize(10),
                            ),
                        ],
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      textAlign: TextAlign.center,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 6. VISUAL TABLE WITH SURROUNDING CHAIRS
  // ===========================================================================
  Widget _buildVisualTableWithChairs({
    required String tableNum,
    required int capacity,
    required Color color,
    required bool isOccupied,
    required bool isReserved,
  }) {
    final int topChairs;
    final int bottomChairs;

    if (capacity <= 2) {
      topChairs = 1;
      bottomChairs = 1;
    } else if (capacity <= 4) {
      topChairs = 2;
      bottomChairs = 2;
    } else if (capacity <= 6) {
      topChairs = 3;
      bottomChairs = 3;
    } else {
      topChairs = 4;
      bottomChairs = 4;
    }

    final double tableWidth = capacity <= 2
        ? 46.0
        : (capacity <= 4 ? 64.0 : (capacity <= 6 ? 80.0 : 92.0));
    const double tableHeight = 42.0;

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        // Top chairs row
        Row(
          mainAxisSize: MainAxisSize.min,
          children: List.generate(
            topChairs,
            (index) => Container(
              margin: const EdgeInsets.symmetric(horizontal: 3),
              width: 15,
              height: 5,
              decoration: BoxDecoration(
                color: isOccupied ? color : color.withValues(alpha: 0.28),
                borderRadius: BorderRadius.circular(3),
              ),
            ),
          ),
        ),
        const SizedBox(height: 3),

        // Center Table surface
        Container(
          width: tableWidth,
          height: tableHeight,
          decoration: BoxDecoration(
            color: isOccupied ? color.withValues(alpha: 0.12) : context.field,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: isOccupied ? color : color.withValues(alpha: 0.35),
              width: isOccupied ? 1.5 : 1,
            ),
          ),
          child: Center(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (isReserved)
                  Padding(
                    padding: const EdgeInsets.only(right: 3),
                    child: Icon(Icons.bookmark_rounded, size: 13, color: color),
                  )
                else if (isOccupied)
                  Padding(
                    padding: const EdgeInsets.only(right: 3),
                    child: Icon(Icons.restaurant_rounded, size: 12, color: color),
                  )
                else
                  Padding(
                    padding: const EdgeInsets.only(right: 3),
                    child: Icon(Icons.table_restaurant_rounded, size: 13, color: color),
                  ),
                Text(
                  tableNum,
                  style: context.textNormal.bold
                      .setColor(isOccupied ? color : context.text)
                      .setSize(13.5),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 3),

        // Bottom chairs row
        Row(
          mainAxisSize: MainAxisSize.min,
          children: List.generate(
            bottomChairs,
            (index) => Container(
              margin: const EdgeInsets.symmetric(horizontal: 3),
              width: 15,
              height: 5,
              decoration: BoxDecoration(
                color: isOccupied ? color : color.withValues(alpha: 0.28),
                borderRadius: BorderRadius.circular(3),
              ),
            ),
          ),
        ),
      ],
    );
  }

  // ===========================================================================
  // 7. MODERN TABLE LIST TILE
  // ===========================================================================
  Widget _buildModernTableListTile(TableDataEntity table) {
    final statusConfig = _getStatusConfig(table.status);
    final tableNum = table.tableNumber?.toString().padLeft(2, '0') ?? '??';
    final isOccupied = table.status?.toLowerCase() == 'occupied';
    final isReserved = table.status?.toLowerCase() == 'reserved';

    return InkWell(
      onTap: () => _showTableDetailBottomSheet(table),
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(16),
          boxShadow: context.boxShadow,
          border: Border.all(
            color: isOccupied
                ? statusConfig.color.withValues(alpha: 0.35)
                : context.divider.withValues(alpha: 0.35),
            width: isOccupied ? 1.2 : 0.8,
          ),
        ),
        child: Row(
          children: [
            // Table Graphic Thumbnail
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: statusConfig.color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: statusConfig.color.withValues(alpha: 0.3),
                  width: 1,
                ),
              ),
              child: Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      tableNum,
                      style: context.textNormal.bold
                          .setColor(statusConfig.color)
                          .setSize(15),
                    ),
                    Text(
                      'BÀN',
                      style: context.textSmall.bold
                          .setColor(statusConfig.color.withValues(alpha: 0.7))
                          .setSize(8),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),

            // Middle Info
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          'Bàn $tableNum',
                          style: context.textNormal.bold.setSize(15),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: context.field,
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          '${table.capacity ?? 4} chỗ ngồi',
                          style: context.textSmall
                              .setColor(context.hint)
                              .setSize(11),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  if (isOccupied && table.customerName != null) ...[
                    Row(
                      children: [
                        Icon(Icons.person, size: 12, color: statusConfig.color),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text.rich(
                            TextSpan(
                              text: '${table.customerName} (${table.customerCount ?? table.capacity} khách)',
                              style: context.textSmall.bold.setColor(statusConfig.color).setSize(12),
                              children: [
                                if (table.orderTotalAmount != null)
                                  TextSpan(
                                    text: ' • ${_formatMoney(table.orderTotalAmount)}',
                                    style: context.textSmall.setColor(context.hint).setSize(11.5),
                                  ),
                              ],
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ] else if (isReserved && table.reservationCustomerName != null) ...[
                    Row(
                      children: [
                        Icon(Icons.bookmark_rounded, size: 12, color: statusConfig.color),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            'Đặt: ${table.reservationCustomerName} (${table.reservationCustomerCount ?? table.capacity} khách)',
                            style: context.textSmall.bold.setColor(statusConfig.color).setSize(12),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ] else ...[
                    Text(
                      table.branchName ?? 'Khu vực chính',
                      style: context.textSmall.setColor(context.hint).setSize(11.5),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(width: 8),

            // Status Tag
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
              decoration: BoxDecoration(
                color: statusConfig.color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Text(
                statusConfig.label,
                style: context.textSmall.bold
                    .setColor(statusConfig.color)
                    .setSize(11.5),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 8. EMPTY STATE
  // ===========================================================================
  Widget _buildEmptyState() {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 48, horizontal: 20),
      alignment: Alignment.center,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 68,
            height: 68,
            decoration: BoxDecoration(
              color: context.primary.op(0.1),
              shape: BoxShape.circle,
            ),
            child: Icon(
              Icons.table_restaurant_rounded,
              size: 32,
              color: context.primary,
            ),
          ),
          const SizedBox(height: 14),
          Text(
            'Không tìm thấy bàn nào',
            style: context.textNormal.bold.setSize(16),
          ),
          const SizedBox(height: 6),
          Text(
            state.searchKeyword.isNotEmpty
                ? 'Không có kết quả khớp với "${state.searchKeyword}"'
                : 'Hiện tại chưa có bàn nào trong bộ lọc này',
            style: context.textSmall.setColor(context.hint).setSize(12),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: () {
              bloc.searchController.clear();
              emitEvent(const SearchTableEvent(''));
              emitEvent(const FilterStatusTableEvent('all'));
              emitEvent(const FilterCapacityTableEvent(null));
            },
            icon: const Icon(Icons.refresh_rounded, size: 16),
            label: const Text('Xóa bộ lọc'),
            style: OutlinedButton.styleFrom(
              foregroundColor: context.primary,
              side: BorderSide(color: context.primary.op(0.4)),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 9. TABLE DETAIL BOTTOM SHEET (QUICK ACTIONS, CHECK-IN & POS OPERATIONS)
  // ===========================================================================
  void _showTableDetailBottomSheet(TableDataEntity table) {
    final statusConfig = _getStatusConfig(table.status);
    final tableNum = table.tableNumber?.toString().padLeft(2, '0') ?? '??';
    final isOccupied = table.status?.toLowerCase() == 'occupied';
    final isReserved = table.status?.toLowerCase() == 'reserved';
    final isAvailable = table.status?.toLowerCase() == 'available';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (bottomSheetContext) {
        return Container(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(context).size.height * 0.88,
          ),
          decoration: BoxDecoration(
            color: context.surface,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
            boxShadow: context.boxShadowTop,
          ),
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
              // Drag Handle
              Center(
                child: Container(
                  width: 36,
                  height: 4,
                  margin: const EdgeInsets.only(bottom: 18),
                  decoration: BoxDecoration(
                    color: context.divider.withValues(alpha: 0.6),
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),

              // Header: Table Number & Status Tag
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: statusConfig.color.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Icon(statusConfig.icon, size: 26, color: statusConfig.color),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Bàn số $tableNum',
                                style: context.textNormal.bold.setSize(18),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 3),
                              Text(
                                'Sức chứa: ${table.capacity ?? 4} chỗ • ${table.branchName ?? 'Khu vực chính'}',
                                style: context.textSmall.setColor(context.hint).setSize(12.5),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(
                      color: statusConfig.color.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      statusConfig.label,
                      style: context.textSmall.bold.setColor(statusConfig.color).setSize(12),
                    ),
                  ),
                ],
              ),

              // CASE 1: BÀN ĐANG CÓ KHÁCH (Hiển thị thẻ phiên khách hàng)
              if (isOccupied) ...[
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: context.primary.op(0.08),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: context.primary.op(0.2)),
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
                                Icon(Icons.person_pin_rounded, size: 18, color: context.primary),
                                const SizedBox(width: 6),
                                Expanded(
                                  child: Text(
                                    table.customerName != null && table.customerName!.isNotEmpty
                                        ? table.customerName!
                                        : 'Khách dùng bữa tại bàn',
                                    style: context.textNormal.bold.setColor(context.primary).setSize(15),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: context.primary,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '${table.customerCount ?? table.capacity ?? 2} khách',
                              style: context.textSmall.bold.setColor(Colors.white).setSize(11),
                            ),
                          ),
                        ],
                      ),
                      if (table.customerPhone != null && table.customerPhone!.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Row(
                          children: [
                            Icon(Icons.phone_outlined, size: 13, color: context.hint),
                            const SizedBox(width: 4),
                            Text(
                              table.customerPhone!,
                              style: context.textSmall.setColor(context.hint).setSize(12),
                            ),
                          ],
                        ),
                      ],
                      if (table.customerCheckInTime != null) ...[
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Icon(Icons.access_time_rounded, size: 13, color: context.hint),
                            const SizedBox(width: 4),
                            Text(
                              'Vào bàn lúc: ${_formatTime(table.customerCheckInTime)}',
                              style: context.textSmall.setColor(context.hint).setSize(12),
                            ),
                          ],
                        ),
                      ],
                      if (table.customerNote != null && table.customerNote!.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Text(
                          'Ghi chú: ${table.customerNote}',
                          style: context.textSmall.italic.setColor(context.hint).setSize(12),
                        ),
                      ],
                    ],
                  ),
                ),

                // Order summary nếu có
                if (table.orderCode != null) ...[
                  const SizedBox(height: 10),
                  InkWell(
                    onTap: () {
                      Navigator.pop(bottomSheetContext);
                      _showTableOrderDetailBottomSheet(table);
                    },
                    borderRadius: BorderRadius.circular(14),
                    child: Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: context.field,
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Đơn #${table.orderCode}',
                                  style: context.textNormal.bold.setSize(13),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                Text(
                                  '${table.orderItemCount ?? 0} món đang phục vụ • Chạm để xem chi tiết',
                                  style: context.textSmall.setColor(context.hint).setSize(11.5),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            _formatMoney(table.orderTotalAmount),
                            style: context.textNormal.bold.setColor(context.primary).setSize(15),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ],

              // CASE 2: BÀN ĐANG ĐẶT TRƯỚC (Thẻ thông tin khách hẹn)
              if (isReserved) ...[
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFF6366F1).withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFF6366F1).withValues(alpha: 0.25)),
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
                                const Icon(Icons.bookmark_rounded, size: 18, color: Color(0xFF6366F1)),
                                const SizedBox(width: 6),
                                Expanded(
                                  child: Text(
                                    table.reservationCustomerName ?? 'Khách đặt trước',
                                    style: context.textNormal.bold.setColor(const Color(0xFF6366F1)).setSize(15),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: const Color(0xFF6366F1),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '${table.reservationCustomerCount ?? table.capacity ?? 2} khách',
                              style: context.textSmall.bold.setColor(Colors.white).setSize(11),
                            ),
                          ),
                        ],
                      ),
                      if (table.reservationPhone != null && table.reservationPhone!.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Row(
                          children: [
                            Icon(Icons.phone_outlined, size: 13, color: context.hint),
                            const SizedBox(width: 4),
                            Text(
                              table.reservationPhone!,
                              style: context.textSmall.setColor(context.hint).setSize(12),
                            ),
                          ],
                        ),
                      ],
                      if (table.reservationTime != null) ...[
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Icon(Icons.schedule_rounded, size: 13, color: context.hint),
                            const SizedBox(width: 4),
                            Text(
                              'Giờ hẹn: ${_formatDateTime(table.reservationTime)}',
                              style: context.textSmall.bold.setColor(const Color(0xFF6366F1)).setSize(12),
                            ),
                          ],
                        ),
                      ],
                      if (table.reservationNote != null && table.reservationNote!.isNotEmpty) ...[
                        const SizedBox(height: 6),
                        Text(
                          'Ghi chú: ${table.reservationNote}',
                          style: context.textSmall.italic.setColor(context.hint).setSize(12),
                        ),
                      ],
                    ],
                  ),
                ),
              ],

              // CASE 3: BÀN ĐANG TRỐNG (Hiện 2 nút đón khách hoặc đặt trước ngay)
              if (isAvailable) ...[
                const SizedBox(height: 18),
                Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: () {
                          Navigator.pop(bottomSheetContext);
                          _showCheckInBottomSheet(preselectedTable: table);
                        },
                        borderRadius: BorderRadius.circular(14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [context.primary, context.primary.withValues(alpha: 0.85)],
                            ),
                            borderRadius: BorderRadius.circular(14),
                            boxShadow: [
                              BoxShadow(
                                color: context.primary.withValues(alpha: 0.25),
                                blurRadius: 8,
                                offset: const Offset(0, 3),
                              ),
                            ],
                          ),
                          child: Column(
                            children: [
                              const Icon(Icons.person_add_alt_1_rounded, color: Colors.white, size: 22),
                              const SizedBox(height: 6),
                              Text(
                                'Đón khách ngay',
                                style: context.textNormal.bold.setColor(Colors.white).setSize(13),
                              ),
                              Text(
                                'Xếp khách vào Bàn $tableNum',
                                style: context.textSmall.setColor(Colors.white.withValues(alpha: 0.85)).setSize(10.5),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: InkWell(
                        onTap: () {
                          Navigator.pop(bottomSheetContext);
                          _showReserveBottomSheet(preselectedTable: table);
                        },
                        borderRadius: BorderRadius.circular(14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
                          decoration: BoxDecoration(
                            color: const Color(0xFF6366F1).withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: const Color(0xFF6366F1).withValues(alpha: 0.35),
                              width: 1.2,
                            ),
                          ),
                          child: Column(
                            children: [
                              const Icon(Icons.bookmark_add_rounded, color: Color(0xFF6366F1), size: 22),
                              const SizedBox(height: 6),
                              Text(
                                'Đặt trước bàn',
                                style: context.textNormal.bold.setColor(const Color(0xFF6366F1)).setSize(13),
                              ),
                              Text(
                                'Lưu lịch hẹn của khách',
                                style: context.textSmall.setColor(context.hint).setSize(10.5),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],

              const SizedBox(height: 18),
              Divider(height: 1, thickness: 1, color: context.divider.withValues(alpha: 0.35)),
              const SizedBox(height: 14),

              // Chuyển đổi trạng thái bàn nhanh
              Text(
                'Chuyển đổi trạng thái bàn:',
                style: context.textNormal.bold.setSize(13),
              ),
              const SizedBox(height: 8),

              Row(
                children: [
                  _buildStatusButton(
                    label: 'Trống',
                    icon: Icons.check_circle_outline_rounded,
                    color: const Color(0xFF10B981),
                    isSelected: isAvailable,
                    onTap: () {
                      Navigator.pop(bottomSheetContext);
                      if (table.tableId != null) {
                        emitEvent(UpdateTableStatusEvent(
                          tableId: table.tableId!,
                          newStatus: 'available',
                        ));
                      }
                    },
                  ),
                  const SizedBox(width: 8),
                  _buildStatusButton(
                    label: 'Có khách',
                    icon: Icons.restaurant_rounded,
                    color: const Color(0xFFC4694A),
                    isSelected: isOccupied,
                    onTap: () {
                      Navigator.pop(bottomSheetContext);
                      if (table.tableId != null) {
                        emitEvent(UpdateTableStatusEvent(
                          tableId: table.tableId!,
                          newStatus: 'occupied',
                        ));
                      }
                    },
                  ),
                  const SizedBox(width: 8),
                  _buildStatusButton(
                    label: 'Đã đặt',
                    icon: Icons.bookmark_added_rounded,
                    color: const Color(0xFF6366F1),
                    isSelected: isReserved,
                    onTap: () {
                      Navigator.pop(bottomSheetContext);
                      if (table.tableId != null) {
                        emitEvent(UpdateTableStatusEvent(
                          tableId: table.tableId!,
                          newStatus: 'reserved',
                        ));
                      }
                    },
                  ),
                ],
              ),

              const SizedBox(height: 18),

              // Tài khoản máy bàn (Guest Tablet / Web) cho Admin & Manager
              if ((role.isManager || role.isAdmin) &&
                  table.tableId != null &&
                  table.branchId != null) ...[
                if (table.hasGuestAccount)
                  _TableGuestAccountCard(
                    table: table,
                    onCopy: (label, value) {
                      Clipboard.setData(ClipboardData(text: value));
                      successSnackBar('Đã sao chép $label: $value');
                    },
                    onChangePassword: () {
                      Navigator.pop(bottomSheetContext);
                      _showUpdateTableGuestPasswordBottomSheet(table);
                    },
                  )
                else
                  InkWell(
                    onTap: () {
                      Navigator.pop(bottomSheetContext);
                      _showCreateTableGuestBottomSheet(table);
                    },
                    borderRadius: BorderRadius.circular(14),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 11,
                      ),
                      decoration: BoxDecoration(
                        color: context.field,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: context.divider.withValues(alpha: 0.45),
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(7),
                            decoration: BoxDecoration(
                              color: context.primary.op(0.12),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Icon(
                              Icons.tablet_mac_rounded,
                              size: 18,
                              color: context.primary,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Tạo tài khoản máy bàn (Guest)',
                                  style: context.textNormal.bold.setSize(13),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                Text(
                                  'Dùng để đăng nhập trên Web / Tablet tại Bàn $tableNum',
                                  style: context.textSmall
                                      .setColor(context.hint)
                                      .setSize(11),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                          Icon(
                            Icons.chevron_right_rounded,
                            size: 20,
                            color: context.hint,
                          ),
                        ],
                      ),
                    ),
                  ),
                const SizedBox(height: 12),
              ],

              // ACTION BUTTONS CHÍNH
              if (isReserved) ...[
                // Khách đặt trước đã đến quán -> Nhận bàn 1 chạm
                LamsuButton(
                  label: 'Khách đã đến (Nhận bàn ngay)',
                  icon: Icons.check_circle_rounded,
                  onTap: () {
                    Navigator.pop(bottomSheetContext);
                    if (table.tableId != null) {
                      emitEvent(CheckInTableEvent(
                        tableId: table.tableId!,
                        customerName: table.reservationCustomerName ?? 'Khách đặt trước',
                        phone: table.reservationPhone,
                        customerCount: table.reservationCustomerCount ?? table.capacity ?? 2,
                        note: table.reservationNote,
                      ));
                    }
                  },
                ),
                const SizedBox(height: 8),
                Center(
                  child: TextButton.icon(
                    onPressed: () {
                      Navigator.pop(bottomSheetContext);
                      if (table.tableId != null) {
                        emitEvent(CancelReservationEvent(table.tableId!));
                      }
                    },
                    icon: Icon(Icons.cancel_outlined, size: 16, color: context.hint),
                    label: Text(
                      'Hủy đặt trước bàn này',
                      style: context.textSmall.bold.setColor(context.hint).setSize(12),
                    ),
                  ),
                ),
              ] else if (isOccupied) ...[
                // Nút Xem chi tiết món đã gọi & Thanh toán
                LamsuButton(
                  label: 'Xem món đã gọi & Thanh toán (Bàn $tableNum)',
                  icon: Icons.receipt_long_rounded,
                  onTap: () {
                    Navigator.pop(bottomSheetContext);
                    _showTableOrderDetailBottomSheet(table);
                  },
                ),
                const SizedBox(height: 8),
                Center(
                  child: TextButton.icon(
                    onPressed: () {
                      Navigator.pop(bottomSheetContext);
                      _confirmCheckOutTable(table);
                    },
                    icon: Icon(Icons.logout_rounded, size: 16, color: context.primary),
                    label: Text(
                      'Giải phóng bàn (Khách trả bàn)',
                      style: context.textSmall.bold.setColor(context.primary).setSize(12.5),
                    ),
                  ),
                ),
              ] else ...[
                // Bàn trống: nút xóa bàn
                if (table.tableId != null) ...[
                  Center(
                    child: TextButton.icon(
                      onPressed: () {
                        Navigator.pop(bottomSheetContext);
                        _confirmDeleteTable(table);
                      },
                      icon: Icon(Icons.delete_outline_rounded, size: 16, color: context.error),
                      label: Text(
                        'Xóa bàn này',
                        style: context.textSmall.bold.setColor(context.error).setSize(12),
                      ),
                    ),
                  ),
                ],
              ],
            ],
            ),
          ),
        );
      },
    );
  }

  void _showTableOrderDetailBottomSheet(TableDataEntity table) {
    final tableId = table.tableId;
    if (tableId == null || tableId.isEmpty) {
      warningSnackBar('Không xác định được mã bàn');
      return;
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _TableOrderDetailBottomSheet(
        table: table,
        fetchOrder: () => bloc.fetchTableOrder(tableId),
        onUpdateItemStatus: (orderId, itemId, status) =>
            bloc.updateOrderItemStatus(
          orderId: orderId,
          itemId: itemId,
          status: status,
        ),
        onPayOrder: (orderId, paymentMethod) => bloc.payTableOrder(
          orderId: orderId,
          paymentMethod: paymentMethod,
        ),
        onPaidSuccess: () {
          successSnackBar('Thanh toán & giải phóng Bàn ${table.tableNumber} thành công!');
        },
      ),
    );
  }

  void _showUpdateTableGuestPasswordBottomSheet(TableDataEntity table) {
    final tableId = table.tableId;
    if (tableId == null || tableId.isEmpty) {
      warningSnackBar('Không xác định được mã bàn');
      return;
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _UpdateTableGuestPasswordBottomSheet(
        table: table,
        onSubmit: ({
          required String username,
          required String displayName,
          String? password,
          required VoidCallback onSuccess,
          required void Function(String message) onError,
        }) {
          emitEvent(UpdateTableGuestPasswordEvent(
            tableId: tableId,
            username: username,
            displayName: displayName,
            password: password,
            onSuccess: onSuccess,
            onError: onError,
          ));
        },
      ),
    );
  }

  void _showCreateTableGuestBottomSheet(TableDataEntity table) {
    final tableId = table.tableId;
    final branchId = table.branchId;
    if (tableId == null || branchId == null) {
      warningSnackBar('Không xác định được thông tin bàn hoặc chi nhánh');
      return;
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _CreateTableGuestBottomSheet(
        table: table,
        onSubmit: ({
          required String username,
          required String displayName,
          required String password,
          required VoidCallback onSuccess,
          required void Function(String message) onError,
        }) {
          emitEvent(CreateTableGuestAccountEvent(
            tableId: tableId,
            branchId: branchId,
            username: username,
            displayName: displayName,
            password: password,
            onSuccess: onSuccess,
            onError: onError,
          ));
        },
      ),
    );
  }

  void _confirmCheckOutTable(TableDataEntity table) {
    coreDialog(
      title: 'Giải phóng Bàn ${table.tableNumber}',
      body: Text('Xác nhận khách đã dùng bữa xong và giải phóng bàn về trạng thái Trống?'),
      actions: [
        ButtonAction(title: 'Đóng', onTap: back),
        ButtonAction(
          title: 'Giải phóng bàn',
          onTap: () {
            back();
            if (table.tableId != null) {
              emitEvent(CheckOutTableEvent(table.tableId!));
            }
          },
        ),
      ],
    );
  }

  void _confirmDeleteTable(TableDataEntity table) {
    coreDialog(
      title: 'Xác nhận xóa bàn',
      body: Text('Bạn có chắc chắn muốn xóa Bàn ${table.tableNumber} không? Thao tác này không thể hoàn tác.'),
      actions: [
        ButtonAction(title: 'Hủy', onTap: back),
        ButtonAction(
          title: 'Xóa bàn',
          onTap: () {
            back();
            if (table.tableId != null) {
              emitEvent(DeleteTableEvent(table.tableId!));
            }
          },
        ),
      ],
    );
  }

  Widget _buildStatusButton({
    required String label,
    required IconData icon,
    required Color color,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: isSelected ? color.withValues(alpha: 0.15) : context.field,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected ? color : Colors.transparent,
              width: 1.5,
            ),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 18, color: isSelected ? color : context.hint),
              const SizedBox(height: 4),
              Text(
                label,
                style: context.textSmall.bold
                    .setColor(isSelected ? color : context.text)
                    .setSize(11.5),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ===========================================================================
  // 10. CHECK-IN BOTTOM SHEET (ĐÓN KHÁCH VÀO BÀN)
  // ===========================================================================
  void _showCheckInBottomSheet({TableDataEntity? preselectedTable}) {
    final nameController = TextEditingController();
    final phoneController = TextEditingController();
    final noteController = TextEditingController();

    int selectedCount = preselectedTable?.capacity ?? 2;
    TableDataEntity? selectedTable = preselectedTable;

    final availableTables = state.tables
        .where((t) => t.status?.toLowerCase() == 'available')
        .toList();

    if (selectedTable == null && availableTables.isNotEmpty) {
      selectedTable = availableTables.first;
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (bottomSheetContext) {
        return StatefulBuilder(
          builder: (context, setSheetState) {
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(bottomSheetContext).viewInsets.bottom,
              ),
              child: Container(
                decoration: BoxDecoration(
                  color: context.surface,
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                  boxShadow: context.boxShadowTop,
                ),
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
                child: SingleChildScrollView(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Center(
                        child: Container(
                          width: 36,
                          height: 4,
                          margin: const EdgeInsets.only(bottom: 16),
                          decoration: BoxDecoration(
                            color: context.divider.withValues(alpha: 0.6),
                            borderRadius: BorderRadius.circular(10),
                          ),
                        ),
                      ),
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: context.primary.op(0.12),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Icon(Icons.person_add_alt_1_rounded, size: 22, color: context.primary),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Đón khách & Xếp bàn phục vụ',
                                  style: context.textNormal.bold.setSize(17),
                                ),
                                Text(
                                  'Đồng bộ tên khách lên Tablet của bàn đó',
                                  style: context.textSmall.setColor(context.hint).setSize(12),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),

                      // 1. Tên khách hàng (Bắt buộc)
                      LamsuInput(
                        title: 'Tên khách hàng *',
                        hintText: 'Ví dụ: Anh Hải, Chị Phương...',
                        prefixIcon: Icons.person_outline_rounded,
                        controller: nameController,
                        autofocus: true,
                      ),
                      const SizedBox(height: 14),

                      // 2. Số lượng khách (Headcount)
                      Text(
                        'Anh/chị đi mấy người ạ? (Số lượng khách):',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: Theme.of(context).textTheme.bodySmall?.color,
                        ),
                      ),
                      const SizedBox(height: 8),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        physics: const BouncingScrollPhysics(),
                        child: Row(
                          children: [1, 2, 4, 6, 8].map((count) {
                            final isSel = selectedCount == count;
                            return Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: InkWell(
                                onTap: () {
                                  setSheetState(() {
                                    selectedCount = count;
                                    // Tự động gợi ý bàn trống phù hợp nhất nếu chưa khóa bàn
                                    if (preselectedTable == null && availableTables.isNotEmpty) {
                                      final match = availableTables.firstWhere(
                                        (t) => (t.capacity ?? 4) >= count,
                                        orElse: () => availableTables.first,
                                      );
                                      selectedTable = match;
                                    }
                                  });
                                },
                                borderRadius: BorderRadius.circular(10),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 150),
                                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                                  decoration: BoxDecoration(
                                    color: isSel ? context.primary : context.field,
                                    borderRadius: BorderRadius.circular(10),
                                    border: Border.all(
                                      color: isSel ? context.primary : Colors.transparent,
                                    ),
                                  ),
                                  child: Text(
                                    '$count người',
                                    style: context.textSmall.bold
                                        .setColor(isSel ? Colors.white : context.text)
                                        .setSize(11.5),
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                      const SizedBox(height: 16),

                      // 3. Chọn bàn phục vụ
                      Text(
                        'Chọn bàn phục vụ:',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: Theme.of(context).textTheme.bodySmall?.color,
                        ),
                      ),
                      const SizedBox(height: 8),
                      if (availableTables.isEmpty)
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: context.field,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            'Hiện không có bàn nào còn trống. Vui lòng giải phóng bớt bàn.',
                            style: context.textSmall.setColor(context.error).setSize(12),
                          ),
                        )
                      else
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          physics: const BouncingScrollPhysics(),
                          child: Row(
                            children: availableTables.map((t) {
                              final isSel = selectedTable?.tableId == t.tableId;
                              final cap = t.capacity ?? 4;
                              final isFit = cap >= selectedCount;

                              return Padding(
                                padding: const EdgeInsets.only(right: 8),
                                child: InkWell(
                                  onTap: () => setSheetState(() => selectedTable = t),
                                  borderRadius: BorderRadius.circular(12),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                                    decoration: BoxDecoration(
                                      color: isSel
                                          ? context.primary.op(0.15)
                                          : context.surface,
                                      borderRadius: BorderRadius.circular(12),
                                      border: Border.all(
                                        color: isSel
                                            ? context.primary
                                            : (isFit
                                                ? const Color(0xFF10B981).withValues(alpha: 0.5)
                                                : context.divider.withValues(alpha: 0.4)),
                                        width: isSel ? 1.6 : 1,
                                      ),
                                    ),
                                    child: Column(
                                      children: [
                                        Text(
                                          'Bàn ${t.tableNumber}',
                                          style: context.textNormal.bold
                                              .setColor(isSel ? context.primary : context.text)
                                              .setSize(13),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          '$cap chỗ',
                                          style: context.textSmall
                                              .setColor(isFit ? const Color(0xFF10B981) : context.hint)
                                              .setSize(10.5),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              );
                            }).toList(),
                          ),
                        ),
                      const SizedBox(height: 14),

                      // 4. Số điện thoại (Tùy chọn)
                      LamsuInput(
                        title: 'Số điện thoại (tùy chọn)',
                        hintText: 'Nhập số điện thoại khách hàng',
                        prefixIcon: Icons.phone_outlined,
                        keyboardType: TextInputType.phone,
                        controller: phoneController,
                      ),
                      const SizedBox(height: 14),

                      // 5. Ghi chú (Tùy chọn)
                      LamsuInput(
                        title: 'Ghi chú cho bàn (tùy chọn)',
                        hintText: 'Ví dụ: Khách quen, ngồi gần cửa sổ...',
                        prefixIcon: Icons.edit_note_rounded,
                        controller: noteController,
                      ),
                      const SizedBox(height: 22),

                      // Nút xác nhận Check-in
                      LamsuButton(
                        label: 'Xếp bàn & Đón khách ngay',
                        icon: Icons.check_circle_outline_rounded,
                        onTap: () {
                          final name = nameController.text.trim();
                          if (name.isEmpty) {
                            warningSnackBar('Vui lòng nhập tên khách hàng');
                            return;
                          }
                          if (selectedTable == null || selectedTable?.tableId == null) {
                            warningSnackBar('Vui lòng chọn bàn đang trống');
                            return;
                          }

                          Navigator.pop(bottomSheetContext);
                          emitEvent(CheckInTableEvent(
                            tableId: selectedTable!.tableId!,
                            customerName: name,
                            phone: phoneController.text.trim(),
                            customerCount: selectedCount,
                            note: noteController.text.trim(),
                          ));
                        },
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }

  // ===========================================================================
  // 11. RESERVE BOTTOM SHEET (ĐẶT BÀN TRƯỚC CHO KHÁCH)
  // ===========================================================================
  void _showReserveBottomSheet({TableDataEntity? preselectedTable}) {
    final nameController = TextEditingController();
    final phoneController = TextEditingController();
    final noteController = TextEditingController();

    int selectedCount = preselectedTable?.capacity ?? 4;
    TableDataEntity? selectedTable = preselectedTable;

    final availableTables = state.tables
        .where((t) => t.status?.toLowerCase() == 'available' || t.status?.toLowerCase() == 'reserved')
        .toList();

    if (selectedTable == null && availableTables.isNotEmpty) {
      selectedTable = availableTables.first;
    }

    String selectedTimeLabel = '19:00';
    DateTime targetTime = DateTime.now().copyWith(hour: 19, minute: 0);

    final timePresets = [
      {'label': '30p nữa', 'mins': 30},
      {'label': '18:00', 'hour': 18, 'min': 0},
      {'label': '18:30', 'hour': 18, 'min': 30},
      {'label': '19:00', 'hour': 19, 'min': 0},
      {'label': '19:30', 'hour': 19, 'min': 30},
      {'label': '20:00', 'hour': 20, 'min': 0},
    ];

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (bottomSheetContext) {
        return StatefulBuilder(
          builder: (context, setSheetState) {
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(bottomSheetContext).viewInsets.bottom,
              ),
              child: Container(
                decoration: BoxDecoration(
                  color: context.surface,
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                  boxShadow: context.boxShadowTop,
                ),
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
                child: SingleChildScrollView(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Center(
                        child: Container(
                          width: 36,
                          height: 4,
                          margin: const EdgeInsets.only(bottom: 16),
                          decoration: BoxDecoration(
                            color: context.divider.withValues(alpha: 0.6),
                            borderRadius: BorderRadius.circular(10),
                          ),
                        ),
                      ),
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: const Color(0xFF6366F1).withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Icon(Icons.bookmark_add_rounded, size: 22, color: Color(0xFF6366F1)),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Đặt trước bàn ăn',
                                  style: context.textNormal.bold.setSize(17),
                                ),
                                Text(
                                  'Lưu thông tin khách hẹn dùng bữa',
                                  style: context.textSmall.setColor(context.hint).setSize(12),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),

                      // 1. Tên khách hàng
                      LamsuInput(
                        title: 'Tên người đặt *',
                        hintText: 'Ví dụ: Anh Hải, Chị Trang...',
                        prefixIcon: Icons.person_outline_rounded,
                        controller: nameController,
                        autofocus: true,
                      ),
                      const SizedBox(height: 14),

                      // 2. Số lượng khách
                      Text(
                        'Số lượng khách hẹn:',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: Theme.of(context).textTheme.bodySmall?.color,
                        ),
                      ),
                      const SizedBox(height: 8),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        physics: const BouncingScrollPhysics(),
                        child: Row(
                          children: [2, 4, 6, 8].map((count) {
                            final isSel = selectedCount == count;
                            return Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: InkWell(
                                onTap: () => setSheetState(() => selectedCount = count),
                                borderRadius: BorderRadius.circular(10),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                                  decoration: BoxDecoration(
                                    color: isSel ? const Color(0xFF6366F1) : context.field,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Text(
                                    '$count người',
                                    style: context.textSmall.bold
                                        .setColor(isSel ? Colors.white : context.text)
                                        .setSize(11.5),
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // 3. Giờ hẹn đến quán
                      Text(
                        'Thời gian hẹn:',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: Theme.of(context).textTheme.bodySmall?.color,
                        ),
                      ),
                      const SizedBox(height: 8),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        physics: const BouncingScrollPhysics(),
                        child: Row(
                          children: timePresets.map((tp) {
                            final label = tp['label'] as String;
                            final isSel = selectedTimeLabel == label;

                            return Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: InkWell(
                                onTap: () {
                                  setSheetState(() {
                                    selectedTimeLabel = label;
                                    if (tp.containsKey('mins')) {
                                      targetTime = DateTime.now().add(Duration(minutes: tp['mins'] as int));
                                    } else {
                                      final now = DateTime.now();
                                      targetTime = DateTime(
                                        now.year,
                                        now.month,
                                        now.day,
                                        tp['hour'] as int,
                                        tp['min'] as int,
                                      );
                                    }
                                  });
                                },
                                borderRadius: BorderRadius.circular(10),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                                  decoration: BoxDecoration(
                                    color: isSel ? const Color(0xFF6366F1) : context.field,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Text(
                                    label,
                                    style: context.textSmall.bold
                                        .setColor(isSel ? Colors.white : context.text)
                                        .setSize(11.5),
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // 4. Chọn bàn
                      Text(
                        'Chọn bàn đặt trước:',
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: Theme.of(context).textTheme.bodySmall?.color,
                        ),
                      ),
                      const SizedBox(height: 8),
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        physics: const BouncingScrollPhysics(),
                        child: Row(
                          children: availableTables.map((t) {
                            final isSel = selectedTable?.tableId == t.tableId;
                            final cap = t.capacity ?? 4;

                            return Padding(
                              padding: const EdgeInsets.only(right: 8),
                              child: InkWell(
                                onTap: () => setSheetState(() => selectedTable = t),
                                borderRadius: BorderRadius.circular(12),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                                  decoration: BoxDecoration(
                                    color: isSel
                                        ? const Color(0xFF6366F1).withValues(alpha: 0.15)
                                        : context.surface,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: isSel ? const Color(0xFF6366F1) : context.divider.withValues(alpha: 0.4),
                                      width: isSel ? 1.6 : 1,
                                    ),
                                  ),
                                  child: Text(
                                    'Bàn ${t.tableNumber} ($cap chỗ)',
                                    style: context.textSmall.bold
                                        .setColor(isSel ? const Color(0xFF6366F1) : context.text)
                                        .setSize(12),
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // 5. Số điện thoại
                      LamsuInput(
                        title: 'Số điện thoại liên hệ *',
                        hintText: 'Nhập số điện thoại khách hàng',
                        prefixIcon: Icons.phone_outlined,
                        keyboardType: TextInputType.phone,
                        controller: phoneController,
                      ),
                      const SizedBox(height: 14),

                      // 6. Ghi chú
                      LamsuInput(
                        title: 'Ghi chú (tùy chọn)',
                        hintText: 'Ví dụ: Tiệc sinh nhật, yêu cầu hoa tươi...',
                        prefixIcon: Icons.edit_note_rounded,
                        controller: noteController,
                      ),
                      const SizedBox(height: 22),

                      // Nút xác nhận đặt trước
                      LamsuButton(
                        label: 'Xác nhận đặt trước',
                        icon: Icons.bookmark_added_rounded,
                        onTap: () {
                          final name = nameController.text.trim();
                          if (name.isEmpty) {
                            warningSnackBar('Vui lòng nhập tên người đặt');
                            return;
                          }
                          if (selectedTable == null || selectedTable?.tableId == null) {
                            warningSnackBar('Vui lòng chọn bàn đặt');
                            return;
                          }

                          Navigator.pop(bottomSheetContext);
                          emitEvent(ReserveTableEvent(
                            tableId: selectedTable!.tableId!,
                            customerName: name,
                            phone: phoneController.text.trim(),
                            customerCount: selectedCount,
                            reservationTime: targetTime.toUtc().toIso8601String(),
                            note: noteController.text.trim(),
                          ));
                        },
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }

  // ===========================================================================
  // 12. ADD TABLE BOTTOM SHEET (QUẢN TRỊ THÊM BÀN)
  // ===========================================================================
  void _showAddTableBottomSheet() {
    final numberController = TextEditingController();
    int selectedCapacity = 4;
    const selectedStatus = 'available';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (bottomSheetContext) {
        return StatefulBuilder(
          builder: (context, setSheetState) {
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(bottomSheetContext).viewInsets.bottom,
              ),
              child: Container(
                decoration: BoxDecoration(
                  color: context.surface,
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
                  boxShadow: context.boxShadowTop,
                ),
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 36,
                        height: 4,
                        margin: const EdgeInsets.only(bottom: 16),
                        decoration: BoxDecoration(
                          color: context.divider.withValues(alpha: 0.6),
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                    ),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: context.primary.op(0.12),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(Icons.table_restaurant_rounded, size: 20, color: context.primary),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Thêm bàn mới',
                                style: context.textNormal.bold.setSize(17),
                              ),
                              Text(
                                'Nhập số bàn & chọn sức chứa để bố trí vào sơ đồ',
                                style: context.textSmall.setColor(context.hint).setSize(12),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 18),

                    LamsuInput(
                      title: 'Số bàn *',
                      hintText: 'Nhập số bàn (VD: 7)',
                      prefixIcon: Icons.pin_outlined,
                      keyboardType: TextInputType.number,
                      controller: numberController,
                    ),
                    const SizedBox(height: 16),

                    Text(
                      'Sức chứa (Số ghế ngồi):',
                      style: TextStyle(
                        fontWeight: FontWeight.w600,
                        color: Theme.of(context).textTheme.bodySmall?.color,
                      ),
                    ),
                    const SizedBox(height: 8),

                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      physics: const BouncingScrollPhysics(),
                      child: Row(
                        children: [2, 4, 6, 8].map((cap) {
                          final isSel = selectedCapacity == cap;
                          return Padding(
                            padding: const EdgeInsets.only(right: 8),
                            child: InkWell(
                              onTap: () => setSheetState(() => selectedCapacity = cap),
                              borderRadius: BorderRadius.circular(10),
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 150),
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                                decoration: BoxDecoration(
                                  color: isSel ? context.primary : context.field,
                                  borderRadius: BorderRadius.circular(10),
                                  border: Border.all(
                                    color: isSel ? context.primary : Colors.transparent,
                                  ),
                                ),
                                child: Text(
                                  '$cap chỗ',
                                  style: context.textSmall.bold
                                      .setColor(isSel ? Colors.white : context.text)
                                      .setSize(12),
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                    ),
                    const SizedBox(height: 24),

                    LamsuButton(
                      label: 'Tạo bàn mới',
                      icon: Icons.add_circle_outline_rounded,
                      onTap: () {
                        final numText = numberController.text.trim();
                        final parsedNum = int.tryParse(numText);
                        if (parsedNum == null || parsedNum <= 0) {
                          warningSnackBar('Vui lòng nhập số bàn hợp lệ');
                          return;
                        }
                        Navigator.pop(bottomSheetContext);
                        emitEvent(CreateTableEvent(
                          tableNumber: parsedNum,
                          capacity: selectedCapacity,
                          status: selectedStatus,
                        ));
                      },
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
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

  String _formatTime(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '';
    try {
      final dt = DateTime.parse(dateStr).toLocal();
      final h = dt.hour.toString().padLeft(2, '0');
      final m = dt.minute.toString().padLeft(2, '0');
      return '$h:$m';
    } catch (_) {
      return dateStr;
    }
  }

  String _formatDateTime(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return '';
    try {
      final dt = DateTime.parse(dateStr).toLocal();
      final h = dt.hour.toString().padLeft(2, '0');
      final m = dt.minute.toString().padLeft(2, '0');
      final day = dt.day.toString().padLeft(2, '0');
      final month = dt.month.toString().padLeft(2, '0');
      return '$h:$m ngày $day/$month';
    } catch (_) {
      return dateStr;
    }
  }

  _TableStatusConfig _getStatusConfig(String? status) {
    switch (status?.toLowerCase()) {
      case 'occupied':
        return _TableStatusConfig(
          label: 'Có khách',
          color: const Color(0xFFC4694A), // App Primary Terracotta tone
          icon: Icons.restaurant_rounded,
        );
      case 'reserved':
        return _TableStatusConfig(
          label: 'Đã đặt',
          color: const Color(0xFF6366F1), // Royal Indigo
          icon: Icons.bookmark_added_rounded,
        );
      case 'inactive':
        return _TableStatusConfig(
          label: 'Tạm dừng',
          color: const Color(0xFF64748B), // Slate Grey
          icon: Icons.do_not_disturb_on_rounded,
        );
      case 'available':
      default:
        return _TableStatusConfig(
          label: 'Trống',
          color: const Color(0xFF10B981), // Emerald Green
          icon: Icons.table_bar_rounded,
        );
    }
  }
}

class _TableStatusConfig {
  final String label;
  final Color color;
  final IconData icon;

  _TableStatusConfig({
    required this.label,
    required this.color,
    required this.icon,
  });
}

class _CreateTableGuestBottomSheet extends StatefulWidget {
  final TableDataEntity table;
  final void Function({
    required String username,
    required String displayName,
    required String password,
    required VoidCallback onSuccess,
    required void Function(String message) onError,
  }) onSubmit;

  const _CreateTableGuestBottomSheet({
    required this.table,
    required this.onSubmit,
  });

  @override
  State<_CreateTableGuestBottomSheet> createState() =>
      _CreateTableGuestBottomSheetState();
}

class _CreateTableGuestBottomSheetState
    extends State<_CreateTableGuestBottomSheet> {
  late final TextEditingController _usernameCtrl;
  late final TextEditingController _displayNameCtrl;
  final TextEditingController _passwordCtrl = TextEditingController();
  final TextEditingController _confirmPasswordCtrl = TextEditingController();

  bool _isSubmitting = false;
  bool _obscurePassword = true;
  bool _obscureConfirm = true;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    final tableNum =
        widget.table.tableNumber?.toString().padLeft(2, '0') ?? '01';
    final rawCode = widget.table.branchCode?.trim().toLowerCase() ?? '';
    final cleanCode = rawCode.replaceAll(RegExp(r'[^a-z0-9]'), '');
    final defaultUsername =
        cleanCode.isNotEmpty ? '${cleanCode}_table_$tableNum' : 'table_$tableNum';
    _usernameCtrl = TextEditingController(text: defaultUsername);
    _displayNameCtrl = TextEditingController(text: 'Tablet Bàn $tableNum');
  }

  @override
  void dispose() {
    _usernameCtrl.dispose();
    _displayNameCtrl.dispose();
    _passwordCtrl.dispose();
    _confirmPasswordCtrl.dispose();
    super.dispose();
  }

  void _handleSubmit() {
    final username = _usernameCtrl.text.trim();
    final displayName = _displayNameCtrl.text.trim();
    final password = _passwordCtrl.text;
    final confirmPassword = _confirmPasswordCtrl.text;

    if (username.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập tên đăng nhập (username)');
      return;
    }
    if (username.contains(' ')) {
      setState(() => _errorMessage = 'Tên đăng nhập không được chứa khoảng trắng');
      return;
    }
    if (displayName.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập tên hiển thị của máy bàn');
      return;
    }
    if (password.length < 6) {
      setState(() => _errorMessage = 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (password != confirmPassword) {
      setState(() => _errorMessage = 'Mật khẩu xác nhận không khớp');
      return;
    }

    setState(() {
      _errorMessage = null;
      _isSubmitting = true;
    });

    widget.onSubmit(
      username: username,
      displayName: displayName,
      password: password,
      onSuccess: () {
        if (mounted) {
          Navigator.pop(context);
        }
      },
      onError: (msg) {
        if (mounted) {
          setState(() {
            _isSubmitting = false;
            _errorMessage = msg;
          });
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final tableNum =
        widget.table.tableNumber?.toString().padLeft(2, '0') ?? '??';

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Container(
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          boxShadow: context.boxShadowTop,
        ),
        padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
        child: SafeArea(
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Center(
                  child: Container(
                    width: 36,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: 16),
                    decoration: BoxDecoration(
                      color: context.divider.withValues(alpha: 0.6),
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: context.primary.op(0.12),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(
                        Icons.tablet_mac_rounded,
                        size: 22,
                        color: context.primary,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Tạo tài khoản Bàn $tableNum',
                            style: context.textNormal.bold.setSize(17),
                          ),
                          Text(
                            'Đăng nhập tài khoản này trên Web / Tablet đặt tại bàn',
                            style: context.textSmall
                                .setColor(context.hint)
                                .setSize(12),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                if (_errorMessage != null) ...[
                  const SizedBox(height: 14),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: context.error.op(0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: context.error.op(0.35)),
                    ),
                    child: Row(
                      children: [
                        Icon(
                          Icons.error_outline_rounded,
                          size: 16,
                          color: context.error,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            _errorMessage!,
                            style: context.textSmall.semiBold
                                .setColor(context.error)
                                .setSize(12),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: 16),
                LamsuInput(
                  title: 'Tên đăng nhập (username) *',
                  hintText: 'Ví dụ: table_$tableNum',
                  prefixIcon: Icons.alternate_email_rounded,
                  controller: _usernameCtrl,
                ),
                const SizedBox(height: 12),
                LamsuInput(
                  title: 'Tên hiển thị *',
                  hintText: 'Ví dụ: Tablet Bàn $tableNum',
                  prefixIcon: Icons.badge_outlined,
                  controller: _displayNameCtrl,
                ),
                const SizedBox(height: 12),
                LamsuInput(
                  title: 'Mật khẩu *',
                  hintText: 'Ít nhất 6 ký tự',
                  prefixIcon: Icons.lock_outline_rounded,
                  controller: _passwordCtrl,
                  obscureText: _obscurePassword,
                  suffixIcon: IconButton(
                    onPressed: () =>
                        setState(() => _obscurePassword = !_obscurePassword),
                    icon: Icon(
                      _obscurePassword
                          ? Icons.visibility_off_outlined
                          : Icons.visibility_outlined,
                      size: 18,
                      color: context.hint,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                LamsuInput(
                  title: 'Xác nhận mật khẩu *',
                  hintText: 'Nhập lại mật khẩu',
                  prefixIcon: Icons.lock_outline_rounded,
                  controller: _confirmPasswordCtrl,
                  obscureText: _obscureConfirm,
                  suffixIcon: IconButton(
                    onPressed: () =>
                        setState(() => _obscureConfirm = !_obscureConfirm),
                    icon: Icon(
                      _obscureConfirm
                          ? Icons.visibility_off_outlined
                          : Icons.visibility_outlined,
                      size: 18,
                      color: context.hint,
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                LamsuButton(
                  label: 'Cấp tài khoản máy bàn',
                  icon: Icons.check_circle_outline_rounded,
                  isLoading: _isSubmitting,
                  onTap: _isSubmitting ? () {} : _handleSubmit,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _TableOrderDetailBottomSheet extends StatefulWidget {
  final TableDataEntity table;
  final Future<Result<ModelGuestOrder>> Function() fetchOrder;
  final Future<Result<ModelGuestOrder>> Function(
    String orderId,
    String itemId,
    String status,
  ) onUpdateItemStatus;
  final Future<Result<dynamic>> Function(
    String orderId,
    String paymentMethod,
  ) onPayOrder;
  final VoidCallback onPaidSuccess;

  const _TableOrderDetailBottomSheet({
    required this.table,
    required this.fetchOrder,
    required this.onUpdateItemStatus,
    required this.onPayOrder,
    required this.onPaidSuccess,
  });

  @override
  State<_TableOrderDetailBottomSheet> createState() =>
      _TableOrderDetailBottomSheetState();
}

class _TableOrderDetailBottomSheetState
    extends State<_TableOrderDetailBottomSheet> {
  GuestOrderData? _order;
  bool _isLoading = true;
  bool _isPaying = false;
  String? _updatingItemId;
  String? _errorMessage;
  String _selectedPaymentMethod = 'cash';
  Timer? _pollingTimer;

  @override
  void initState() {
    super.initState();
    _loadOrder();
    _pollingTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (mounted && !_isPaying && _updatingItemId == null) {
        _loadOrder(silent: true);
      }
    });
  }

  @override
  void dispose() {
    _pollingTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadOrder({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _isLoading = true;
        _errorMessage = null;
      });
    }
    final res = await widget.fetchOrder();
    if (!mounted) return;
    if (res is Success<ModelGuestOrder>) {
      setState(() {
        _order = res.value.data;
        _isLoading = false;
        _errorMessage = null;
      });
    } else if (res is Failure<ModelGuestOrder>) {
      setState(() {
        _isLoading = false;
        if (!silent) _errorMessage = res.message;
      });
    }
  }

  Future<void> _updateStatus(GuestOrderItem item, String nextStatus) async {
    final orderId = _order?.idOrder;
    final itemId = item.id;
    if (orderId == null || itemId == null) return;

    setState(() {
      _updatingItemId = itemId;
      _errorMessage = null;
    });
    final res = await widget.onUpdateItemStatus(orderId, itemId, nextStatus);
    if (!mounted) return;
    if (res is Success<ModelGuestOrder>) {
      setState(() {
        _order = res.value.data ?? _order;
        _updatingItemId = null;
      });
    } else if (res is Failure<ModelGuestOrder>) {
      setState(() {
        _updatingItemId = null;
        _errorMessage = res.message;
      });
    }
  }

  Future<void> _handlePay() async {
    final orderId = _order?.idOrder;
    if (orderId == null) return;

    setState(() {
      _isPaying = true;
      _errorMessage = null;
    });
    final res = await widget.onPayOrder(orderId, _selectedPaymentMethod);
    if (!mounted) return;
    if (res is Success<dynamic>) {
      Navigator.pop(context);
      widget.onPaidSuccess();
    } else if (res is Failure<dynamic>) {
      setState(() {
        _isPaying = false;
        _errorMessage = res.message;
      });
    }
  }

  String _formatMoney(num? amount) {
    if (amount == null) return '0 đ';
    final str = amount.toInt().toString();
    final reg = RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))');
    return '${str.replaceAllMapped(reg, (Match m) => '${m[1]}.')} đ';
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
    final tableNum =
        widget.table.tableNumber?.toString().padLeft(2, '0') ?? '??';
    final items = _order?.items ?? const <GuestOrderItem>[];
    final finalAmount = _order?.finalAmount ?? _order?.totalAmount ?? 0;

    return Container(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.of(context).size.height * 0.85,
      ),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        boxShadow: context.boxShadowTop,
      ),
      padding: const EdgeInsets.fromLTRB(20, 14, 20, 20),
      child: SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 36,
                height: 4,
                margin: const EdgeInsets.only(bottom: 14),
                decoration: BoxDecoration(
                  color: context.divider.withValues(alpha: 0.6),
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
            ),
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(9),
                  decoration: BoxDecoration(
                    color: context.primary.op(0.12),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    Icons.receipt_long_rounded,
                    size: 22,
                    color: context.primary,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Món đã gọi • Bàn $tableNum',
                        style: context.textNormal.bold.setSize(17),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      Text(
                        _order?.orderCode != null
                            ? 'Đơn #${_order!.orderCode}${widget.table.customerName != null ? ' • ${widget.table.customerName}' : ''}'
                            : (widget.table.customerName ?? 'Đang phục vụ tại bàn'),
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(12),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
                IconButton(
                  onPressed: () => _loadOrder(),
                  icon: Icon(Icons.refresh_rounded, color: context.hint, size: 20),
                  tooltip: 'Làm mới',
                ),
              ],
            ),
            if (_errorMessage != null) ...[
              const SizedBox(height: 10),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: context.error.op(0.1),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  _errorMessage!,
                  style: context.textSmall.semiBold
                      .setColor(context.error)
                      .setSize(12),
                ),
              ),
            ],
            const SizedBox(height: 14),
            Divider(height: 1, color: context.divider.withValues(alpha: 0.35)),
            const SizedBox(height: 12),
            if (_isLoading)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 40),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_order == null || items.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 36),
                child: Center(
                  child: Column(
                    children: [
                      Icon(
                        Icons.restaurant_menu_rounded,
                        size: 42,
                        color: context.hint.op(0.5),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'Khách tại Bàn $tableNum chưa gọi món nào',
                        style: context.textNormal.semiBold.setSize(14),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Món khách gọi từ máy bàn sẽ tự động hiện tại đây',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(12),
                      ),
                    ],
                  ),
                ),
              )
            else ...[
              Flexible(
                child: ListView.separated(
                  shrinkWrap: true,
                  itemCount: items.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, idx) {
                    final item = items[idx];
                    final subtotal = (item.price ?? 0) * item.quantity;
                    final next = _nextAction(item.status);
                    final isUpdating = _updatingItemId == item.id;
                    final isCancelled = item.status == 'cancelled';

                    return Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: context.field,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: item.statusColor.withValues(alpha: 0.25),
                        ),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  color: context.primary.op(0.14),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Text(
                                  '${item.quantity}x',
                                  style: context.textSmall.bold
                                      .setColor(context.primary)
                                      .setSize(12),
                                ),
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      item.name ?? 'Món ăn',
                                      style: context.textNormal.bold
                                          .setSize(13.5)
                                          .copyWith(
                                            decoration: isCancelled
                                                ? TextDecoration.lineThrough
                                                : null,
                                          ),
                                    ),
                                    if (item.note != null &&
                                        item.note!.isNotEmpty) ...[
                                      const SizedBox(height: 2),
                                      Text(
                                        'Ghi chú: ${item.note}',
                                        style: context.textSmall.italic
                                            .setColor(context.hint)
                                            .setSize(11.5),
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                _formatMoney(subtotal),
                                style: context.textSmall.bold
                                    .setColor(
                                      isCancelled
                                          ? context.hint
                                          : context.text,
                                    )
                                    .setSize(12.5),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 3,
                                ),
                                decoration: BoxDecoration(
                                  color: item.statusColor.withValues(alpha: 0.14),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Text(
                                  item.statusDisplay,
                                  style: TextStyle(
                                    color: item.statusColor,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                              if (isUpdating)
                                const SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(strokeWidth: 2),
                                )
                              else if (next != null)
                                Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    if (item.status == 'pending' ||
                                        item.status == 'cooking') ...[
                                      InkWell(
                                        onTap: () =>
                                            _updateStatus(item, 'cancelled'),
                                        borderRadius: BorderRadius.circular(8),
                                        child: Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 8,
                                            vertical: 5,
                                          ),
                                          decoration: BoxDecoration(
                                            color: context.error.op(0.1),
                                            borderRadius:
                                                BorderRadius.circular(8),
                                          ),
                                          child: Text(
                                            'Hủy',
                                            style: context.textSmall.bold
                                                .setColor(context.error)
                                                .setSize(11),
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 6),
                                    ],
                                    InkWell(
                                      onTap: () => _updateStatus(item, next.$1),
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
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 14),
              Divider(height: 1, color: context.divider.withValues(alpha: 0.4)),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Tổng thanh toán (${items.where((i) => i.status != 'cancelled').fold<int>(0, (s, i) => s + i.quantity)} món):',
                    style: context.textSmall.semiBold
                        .setColor(context.hint)
                        .setSize(12.5),
                  ),
                  Text(
                    _formatMoney(finalAmount),
                    style: context.textNormal.bold
                        .setColor(context.primary)
                        .setSize(17),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  _buildPayMethodChip('cash', 'Tiền mặt', Icons.payments_outlined),
                  const SizedBox(width: 8),
                  _buildPayMethodChip('banking', 'Chuyển khoản', Icons.qr_code_2_rounded),
                  const SizedBox(width: 8),
                  _buildPayMethodChip('card', 'Thẻ', Icons.credit_card_rounded),
                ],
              ),
              const SizedBox(height: 12),
              LamsuButton(
                label: 'Thanh toán & Giải phóng bàn',
                icon: Icons.check_circle_rounded,
                isLoading: _isPaying,
                onTap: _isPaying ? () {} : _handlePay,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildPayMethodChip(String value, String label, IconData icon) {
    final selected = _selectedPaymentMethod == value;
    return Expanded(
      child: InkWell(
        onTap: () => setState(() => _selectedPaymentMethod = value),
        borderRadius: BorderRadius.circular(10),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
          decoration: BoxDecoration(
            color: selected ? context.primary.op(0.14) : context.field,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: selected ? context.primary : Colors.transparent,
              width: 1.3,
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                size: 14,
                color: selected ? context.primary : context.hint,
              ),
              const SizedBox(width: 4),
              Flexible(
                child: Text(
                  label,
                  style: context.textSmall.bold
                      .setColor(selected ? context.primary : context.text)
                      .setSize(11),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _TableGuestAccountCard extends StatefulWidget {
  final TableDataEntity table;
  final void Function(String label, String value) onCopy;
  final VoidCallback onChangePassword;

  const _TableGuestAccountCard({
    required this.table,
    required this.onCopy,
    required this.onChangePassword,
  });

  @override
  State<_TableGuestAccountCard> createState() => _TableGuestAccountCardState();
}

class _TableGuestAccountCardState extends State<_TableGuestAccountCard> {
  bool _showPassword = false;

  @override
  Widget build(BuildContext context) {
    final username = widget.table.guestUsername ?? '';
    final password = widget.table.guestPassword;
    final hasSavedPassword = password != null && password.isNotEmpty;

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF10B981).withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: const Color(0xFF10B981).withValues(alpha: 0.28),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981).withValues(alpha: 0.14),
                  borderRadius: BorderRadius.circular(9),
                ),
                child: const Icon(
                  Icons.tablet_mac_rounded,
                  size: 16,
                  color: Color(0xFF10B981),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Tài khoản máy bàn (Guest)',
                      style: context.textSmall.bold
                          .setColor(const Color(0xFF10B981))
                          .setSize(12.5),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    if (widget.table.guestDisplayName != null &&
                        widget.table.guestDisplayName!.isNotEmpty)
                      Text(
                        widget.table.guestDisplayName!,
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                  ],
                ),
              ),
              const SizedBox(width: 6),
              Material(
                color: context.primary.op(0.12),
                borderRadius: BorderRadius.circular(8),
                child: InkWell(
                  onTap: widget.onChangePassword,
                  borderRadius: BorderRadius.circular(8),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 9,
                      vertical: 5,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.edit_outlined,
                          size: 13,
                          color: context.primary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          'Chỉnh sửa',
                          style: context.textSmall.bold
                              .setColor(context.primary)
                              .setSize(11),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    Text(
                      'Tài khoản:',
                      style: context.textSmall
                          .setColor(context.hint)
                          .setSize(11.5),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        username,
                        style: context.textSmall.bold.setSize(12.5),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    InkWell(
                      onTap: () => widget.onCopy('tài khoản', username),
                      borderRadius: BorderRadius.circular(6),
                      child: Padding(
                        padding: const EdgeInsets.all(4),
                        child: Icon(
                          Icons.copy_rounded,
                          size: 15,
                          color: context.hint,
                        ),
                      ),
                    ),
                  ],
                ),
                Divider(
                  height: 12,
                  color: context.divider.withValues(alpha: 0.35),
                ),
                Row(
                  children: [
                    Text(
                      'Mật khẩu:',
                      style: context.textSmall
                          .setColor(context.hint)
                          .setSize(11.5),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        hasSavedPassword
                            ? (_showPassword ? password : '••••••••')
                            : 'Bấm "Chỉnh sửa" để đặt lại & hiển thị',
                        style: hasSavedPassword
                            ? context.textSmall.bold.setSize(12.5)
                            : context.textSmall.italic
                                .setColor(context.hint)
                                .setSize(11),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    if (hasSavedPassword) ...[
                      InkWell(
                        onTap: () =>
                            setState(() => _showPassword = !_showPassword),
                        borderRadius: BorderRadius.circular(6),
                        child: Padding(
                          padding: const EdgeInsets.all(4),
                          child: Icon(
                            _showPassword
                                ? Icons.visibility_off_outlined
                                : Icons.visibility_outlined,
                            size: 16,
                            color: context.primary,
                          ),
                        ),
                      ),
                      const SizedBox(width: 2),
                      InkWell(
                        onTap: () => widget.onCopy('mật khẩu', password),
                        borderRadius: BorderRadius.circular(6),
                        child: Padding(
                          padding: const EdgeInsets.all(4),
                          child: Icon(
                            Icons.copy_rounded,
                            size: 15,
                            color: context.hint,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _UpdateTableGuestPasswordBottomSheet extends StatefulWidget {
  final TableDataEntity table;
  final void Function({
    required String username,
    required String displayName,
    String? password,
    required VoidCallback onSuccess,
    required void Function(String message) onError,
  }) onSubmit;

  const _UpdateTableGuestPasswordBottomSheet({
    required this.table,
    required this.onSubmit,
  });

  @override
  State<_UpdateTableGuestPasswordBottomSheet> createState() =>
      _UpdateTableGuestPasswordBottomSheetState();
}

class _UpdateTableGuestPasswordBottomSheetState
    extends State<_UpdateTableGuestPasswordBottomSheet> {
  late final TextEditingController _usernameCtrl;
  late final TextEditingController _displayNameCtrl;
  final TextEditingController _passwordCtrl = TextEditingController();
  final TextEditingController _confirmCtrl = TextEditingController();
  bool _obscurePassword = true;
  bool _obscureConfirm = true;
  bool _isSubmitting = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    final tableNum =
        widget.table.tableNumber?.toString().padLeft(2, '0') ?? '01';
    _usernameCtrl =
        TextEditingController(text: widget.table.guestUsername ?? '');
    _displayNameCtrl = TextEditingController(
      text: widget.table.guestDisplayName ?? 'Tablet Bàn $tableNum',
    );
  }

  @override
  void dispose() {
    _usernameCtrl.dispose();
    _displayNameCtrl.dispose();
    _passwordCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  void _handleSubmit() {
    final username = _usernameCtrl.text.trim();
    final displayName = _displayNameCtrl.text.trim();
    final pass = _passwordCtrl.text;
    final confirm = _confirmCtrl.text;

    if (username.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập tên đăng nhập (username)');
      return;
    }
    if (username.contains(' ')) {
      setState(() => _errorMessage = 'Tên đăng nhập không được chứa khoảng trắng');
      return;
    }
    if (displayName.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập tên hiển thị của máy bàn');
      return;
    }
    if (pass.isNotEmpty) {
      if (pass.length < 6) {
        setState(() => _errorMessage = 'Mật khẩu mới phải có ít nhất 6 ký tự');
        return;
      }
      if (pass != confirm) {
        setState(() => _errorMessage = 'Mật khẩu xác nhận không khớp');
        return;
      }
    }

    setState(() {
      _errorMessage = null;
      _isSubmitting = true;
    });

    widget.onSubmit(
      username: username,
      displayName: displayName,
      password: pass.isEmpty ? null : pass,
      onSuccess: () {
        if (mounted) Navigator.pop(context);
      },
      onError: (msg) {
        if (mounted) {
          setState(() {
            _isSubmitting = false;
            _errorMessage = msg;
          });
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final tableNum =
        widget.table.tableNumber?.toString().padLeft(2, '0') ?? '??';

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Container(
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          boxShadow: context.boxShadowTop,
        ),
        padding: const EdgeInsets.fromLTRB(20, 14, 20, 28),
        child: SafeArea(
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Center(
                  child: Container(
                    width: 36,
                    height: 4,
                    margin: const EdgeInsets.only(bottom: 16),
                    decoration: BoxDecoration(
                      color: context.divider.withValues(alpha: 0.6),
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ),
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: context.primary.op(0.12),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(
                        Icons.manage_accounts_rounded,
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
                            'Chỉnh sửa tài khoản Bàn $tableNum',
                            style: context.textNormal.bold.setSize(17),
                          ),
                          Text(
                            'Đổi tên đăng nhập, tên hiển thị hoặc mật khẩu máy bàn',
                            style: context.textSmall
                                .setColor(context.hint)
                                .setSize(12),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                if (_errorMessage != null) ...[
                  const SizedBox(height: 14),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: context.error.op(0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: context.error.op(0.35)),
                    ),
                    child: Text(
                      _errorMessage!,
                      style: context.textSmall.semiBold
                          .setColor(context.error)
                          .setSize(12),
                    ),
                  ),
                ],
                const SizedBox(height: 16),
                LamsuInput(
                  title: 'Tên đăng nhập (username) *',
                  hintText: 'Ví dụ: cn01_table_$tableNum',
                  prefixIcon: Icons.alternate_email_rounded,
                  controller: _usernameCtrl,
                ),
                const SizedBox(height: 12),
                LamsuInput(
                  title: 'Tên hiển thị *',
                  hintText: 'Ví dụ: Tablet Bàn $tableNum',
                  prefixIcon: Icons.badge_outlined,
                  controller: _displayNameCtrl,
                ),
                const SizedBox(height: 12),
                LamsuInput(
                  title: 'Mật khẩu mới (tùy chọn)',
                  hintText: 'Để trống nếu giữ nguyên mật khẩu cũ',
                  prefixIcon: Icons.lock_outline_rounded,
                  controller: _passwordCtrl,
                  obscureText: _obscurePassword,
                  suffixIcon: IconButton(
                    onPressed: () =>
                        setState(() => _obscurePassword = !_obscurePassword),
                    icon: Icon(
                      _obscurePassword
                          ? Icons.visibility_off_outlined
                          : Icons.visibility_outlined,
                      size: 18,
                      color: context.hint,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                LamsuInput(
                  title: 'Xác nhận mật khẩu mới',
                  hintText: 'Chỉ cần nhập nếu đổi mật khẩu',
                  prefixIcon: Icons.lock_outline_rounded,
                  controller: _confirmCtrl,
                  obscureText: _obscureConfirm,
                  suffixIcon: IconButton(
                    onPressed: () =>
                        setState(() => _obscureConfirm = !_obscureConfirm),
                    icon: Icon(
                      _obscureConfirm
                          ? Icons.visibility_off_outlined
                          : Icons.visibility_outlined,
                      size: 18,
                      color: context.hint,
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                LamsuButton(
                  label: 'Lưu thay đổi tài khoản',
                  icon: Icons.check_circle_outline_rounded,
                  isLoading: _isSubmitting,
                  onTap: _isSubmitting ? () {} : _handleSubmit,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
