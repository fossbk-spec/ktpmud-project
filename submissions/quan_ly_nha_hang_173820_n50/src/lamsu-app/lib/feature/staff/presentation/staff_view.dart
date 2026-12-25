import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_entity.dart';
import 'package:lamsu_app/feature/staff/presentation/staff_bloc.dart';
import 'package:lamsu_app/feature/staff/presentation/staff_state.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_search_input.dart';

@RegisterLayout(AppRouter.staff)
class StaffView extends BaseView {
  const StaffView({super.key, super.args});

  @override
  State<StaffView> createState() => _StaffViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) {
          final bloc = getIt<StaffBloc>();
          if (args != null) {
            bloc.add(InitStaffArgsEvent(args));
          }
          return bloc;
        },
        child: StaffView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _StaffViewState extends BaseViewState<StaffView, StaffBloc, StaffState> {
  @override
  void onInitArgs(Object? args) {
    if (args != null) {
      emitEvent(InitStaffArgsEvent(args));
    }
  }

  @override
  void dispose() {
    pullProgressCubit.reset();
    super.dispose();
  }

  @override
  Widget buildSuccessView() {
    final totalCount = state.staffResponse?.statistic?.total ??
        state.staffResponse?.totalStaff ??
        state.staffs.length;
    final activeCount = state.staffResponse?.statistic?.active ??
        state.staffResponse?.activeStaff ??
        state.staffs.where((s) => s.status?.toLowerCase() == 'active').length;
    final inactiveCount = state.staffResponse?.statistic?.inactive ??
        state.staffResponse?.inactiveStaff ??
        (totalCount - activeCount);

    return Scaffold(
      backgroundColor: context.background,
      appBar: LamsuAppbar(
        title: state.selectedBranchName != null
            ? 'Nhân sự - ${state.selectedBranchName}'
            : 'Nhân sự',
        subtitle: state.selectedBranchName != null
            ? 'Cơ sở: ${state.selectedBranchName}'
            : 'Quản lý & phân công ca trực',
        actions: [
          IconButton(
            onPressed: () async {
              final result = await pushNamed(
                AppRouter.addStaff,
                arguments: {
                  if (state.selectedBranchId != null) 'branchId': state.selectedBranchId,
                  if (state.selectedBranchName != null) 'branchName': state.selectedBranchName,
                },
              );
              if (result == true) {
                emitEvent(const RefreshStaffEvent());
              }
            },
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
            tooltip: 'Thêm nhân sự mới',
          ),
        ],
      ),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            // 1. Ô tìm kiếm chung (Common Search Input) trên cùng
            CoreAppBarListIntermediateSpace(),
            LamsuSearchInput(
              controller: bloc.searchController,
              hintText: 'Tìm theo tên, SĐT, vị trí, CCCD...',
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 10),
              onChanged: (val) => emitEvent(SearchStaffEvent(val)),
              onClear: () => emitEvent(const SearchStaffEvent('')),
            ),

            // 2. Thanh lọc theo vị trí (Position Filter Chips)
            _buildPositionFilterChips(),
            const SizedBox(height: 10),
            _buildBranchActiveBadge(),

            // 3. Danh sách nhân sự kèm thông tin tổng quan
            Expanded(
              child: WidgetListView(
                enablePullWidgetAppBar: true,
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
                onRefresh: () async => emitEvent(const RefreshStaffEvent()),
                children: [
                  // KPI tổng quan nhanh (nhỏ gọn, tiết kiệm diện tích)
                  _buildQuickStatsCard(
                    total: totalCount,
                    active: activeCount,
                    inactive: inactiveCount,
                  ),
                  const SizedBox(height: 10),

                  // Header kết quả lọc (chỉ hiện khi đang search hoặc filter để tiết kiệm không gian)
                  if (state.searchKeyword.isNotEmpty || state.selectedPosition != 'all') ...[
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Kết quả lọc',
                          style: context.textNormal.bold.setSize(13.5),
                        ),
                        Text(
                          '${state.filteredStaffs.length} nhân viên',
                          style: context.textSmall
                              .setColor(context.hint)
                              .semiBold,
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                  ],
                  if (state.filteredStaffs.isEmpty)
                    _buildEmptyState()
                  else
                    ...state.filteredStaffs.map((staff) => Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: _buildStaffCard(staff),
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
  // 1. QUICK STATS SUMMARY (COMPACT & INTERACTIVE BAR)
  // ===========================================================================
  Widget _buildQuickStatsCard({
    required int total,
    required int active,
    required int inactive,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: context.divider.withValues(alpha: 0.35),
          width: 0.8,
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _buildCompactStatItem(
            label: 'Tổng nhân sự',
            value: '$total',
            color: context.primary,
            icon: Icons.groups_rounded,
            isSelected: state.selectedStatus == 'all',
            onTap: () => emitEvent(const FilterStatusStaffEvent('all')),
          ),
          Container(
            width: 1,
            height: 14,
            color: context.divider.withValues(alpha: 0.4),
          ),
          _buildCompactStatItem(
            label: 'Đang làm',
            value: '$active',
            color: const Color(0xFF10B981),
            icon: Icons.check_circle_rounded,
            isSelected: state.selectedStatus == 'active',
            onTap: () => emitEvent(
              FilterStatusStaffEvent(state.selectedStatus == 'active' ? 'all' : 'active'),
            ),
          ),
          Container(
            width: 1,
            height: 14,
            color: context.divider.withValues(alpha: 0.4),
          ),
          _buildCompactStatItem(
            label: 'Tạm nghỉ',
            value: '$inactive',
            color: const Color(0xFFF59E0B),
            icon: Icons.pause_circle_rounded,
            isSelected: state.selectedStatus == 'inactive',
            onTap: () => emitEvent(
              FilterStatusStaffEvent(state.selectedStatus == 'inactive' ? 'all' : 'inactive'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCompactStatItem({
    required String label,
    required String value,
    required Color color,
    required IconData icon,
    bool isSelected = false,
    VoidCallback? onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
        decoration: BoxDecoration(
          color: isSelected ? color.withValues(alpha: 0.12) : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 14, color: color),
            const SizedBox(width: 4),
            Text(
              '$label: ',
              style: context.textSmall
                  .setColor(isSelected ? color : context.hint)
                  .setSize(11.5),
            ),
            Text(
              value,
              style: context.textSmall.bold.setColor(color).setSize(12.5),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 2. POSITION FILTER CHIPS (DÙNG API /api/staff/positions)
  // ===========================================================================
  Widget _buildPositionFilterChips() {
    final List<Map<String, String>> positions = [
      {'key': 'all', 'label': 'Tất cả'},
      if (state.positions.isNotEmpty)
        ...state.positions.map((p) => {
              'key': p.id ?? '',
              'label': p.name ?? p.id ?? '',
            })
      else ...[
        {'key': 'waiter', 'label': 'Phục vụ'},
        {'key': 'cashier', 'label': 'Thu ngân'},
        {'key': 'chef', 'label': 'Bếp'},
      ],
    ];

    return SizedBox(
      height: 38,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 20),
        itemCount: positions.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          final item = positions[index];
          final isSelected = state.selectedPosition == item['key'];

          // Đếm số lượng nhân sự theo từng vị trí
          final int count = item['key'] == 'all'
              ? state.staffs.length
              : state.staffs
                  .where((s) => s.position?.toLowerCase() == item['key'])
                  .length;

          return GestureDetector(
            onTap: () => emitEvent(FilterPositionStaffEvent(item['key']!)),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                gradient: isSelected ? context.primaryGradient : null,
                color: isSelected ? null : context.surface,
                borderRadius: BorderRadius.circular(20),
                boxShadow: isSelected ? context.boxShadow : null,
                border: Border.all(
                  color: isSelected
                      ? Colors.transparent
                      : context.divider.withValues(alpha: 0.5),
                  width: 1,
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    item['label']!,
                    style: (isSelected
                            ? context.textSmall.bold.setColor(Colors.white)
                            : context.textSmall.setColor(context.text))
                        .setSize(12.5),
                  ),
                  if (count > 0) ...[
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 1.5,
                      ),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? Colors.white.withValues(alpha: 0.25)
                            : context.field,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        '$count',
                        style: (isSelected
                                ? context.textSmall.bold.setColor(Colors.white)
                                : context.textSmall.setColor(context.hint))
                            .setSize(10.5),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildBranchActiveBadge() {
    if (state.selectedBranchId == null || state.selectedBranchId!.isEmpty) {
      return const SizedBox.shrink();
    }
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 10),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        decoration: BoxDecoration(
          color: context.primary.op(0.08),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: context.primary.op(0.25)),
        ),
        child: Row(
          children: [
            Icon(Icons.storefront_rounded, size: 16, color: context.primary),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                'Chi nhánh: ${state.selectedBranchName ?? state.selectedBranchId}',
                style: context.textSmall.semiBold.setColor(context.primary).setSize(12),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ),
            InkWell(
              onTap: () => emitEvent(const FilterBranchStaffEvent(branchId: null, branchName: null)),
              borderRadius: BorderRadius.circular(8),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      'Xem tất cả',
                      style: context.textSmall.setColor(context.hint).setSize(11),
                    ),
                    const SizedBox(width: 3),
                    Icon(Icons.close_rounded, size: 14, color: context.hint),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 3. STAFF CARD ITEM
  // ===========================================================================
  Widget _buildStaffCard(DataEntity staff) {
    final isActive = staff.status?.toLowerCase() == 'active';
    final positionConfig = _getPositionConfig(staff.position);

    return InkWell(
      onTap: () async {
        final result = await pushNamed(AppRouter.addStaff, arguments: staff);
        if (result == true) {
          emitEvent(const RefreshStaffEvent());
        }
      },
      borderRadius: BorderRadius.circular(18),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: BorderRadius.circular(18),
          boxShadow: context.boxShadow,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Row 1: Avatar, Tên, Vị trí & Trạng thái
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                WidgetAvatar(
                  name: staff.fullName ?? 'NV',
                  radius: 22,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        staff.fullName ?? 'Chưa đặt tên',
                        style: context.textNormal.bold.setSize(15),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 3),
                      Row(
                        children: [
                          // Tag vị trí
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              color: positionConfig.color.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  positionConfig.icon,
                                  size: 12,
                                  color: positionConfig.color,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  positionConfig.label,
                                  style: context.textSmall.bold
                                      .setColor(positionConfig.color)
                                      .setSize(11),
                                ),
                              ],
                            ),
                          ),
                          if (staff.idStaff != null && staff.idStaff!.length >= 4) ...[
                            const SizedBox(width: 6),
                            Text(
                              '#${staff.idStaff!.substring(staff.idStaff!.length - 4)}',
                              style: context.textSmall
                                  .setColor(context.hint)
                                  .setSize(11),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
                // Badge trạng thái
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                  decoration: BoxDecoration(
                    color: (isActive
                            ? const Color(0xFF10B981)
                            : const Color(0xFF9E9E9E))
                        .withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 6,
                        height: 6,
                        decoration: BoxDecoration(
                          color: isActive
                              ? const Color(0xFF10B981)
                              : const Color(0xFF9E9E9E),
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 5),
                      Text(
                        isActive ? 'Hoạt động' : 'Tạm dừng',
                        style: context.textSmall.bold
                            .setColor(isActive
                                ? const Color(0xFF10B981)
                                : const Color(0xFF9E9E9E))
                            .setSize(11),
                      ),
                    ],
                  ),
                ),
              ],
            ),

            const SizedBox(height: 12),
            Divider(
              height: 1,
              thickness: 1,
              color: context.divider.withValues(alpha: 0.4),
            ),
            const SizedBox(height: 12),

            // Row 2: Thông tin liên hệ & ngày vào làm & nút thao tác
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Số điện thoại
                      Row(
                        children: [
                          Icon(
                            Icons.phone_rounded,
                            size: 14,
                            color: context.hint,
                          ),
                          const SizedBox(width: 6),
                          Text(
                            staff.numberPhone ?? 'Chưa có SĐT',
                            style: context.textSmall
                                .setColor(context.text)
                                .semiBold
                                .setSize(12.5),
                          ),
                        ],
                      ),
                      if (staff.email != null && staff.email!.isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Icon(
                              Icons.email_outlined,
                              size: 14,
                              color: context.hint,
                            ),
                            const SizedBox(width: 6),
                            Expanded(
                              child: Text(
                                staff.email!,
                                style: context.textSmall
                                    .setColor(context.hint)
                                    .setSize(11.5),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ],
                  ),
                ),

                // Ngày vào làm & Nút thao tác (Sửa, Liên hệ)
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      'Vào làm: ${_formatDate(staff.hireDate)}',
                      style: context.textSmall.setColor(context.hint).setSize(11),
                    ),
                    const SizedBox(height: 6),
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        InkWell(
                          onTap: () async {
                            final result = await pushNamed(AppRouter.addStaff, arguments: staff);
                            if (result == true) {
                              emitEvent(const RefreshStaffEvent());
                            }
                          },
                          borderRadius: BorderRadius.circular(8),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: context.primary.op(0.1),
                              borderRadius: BorderRadius.circular(8),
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
                                  'Sửa',
                                  style: context.textSmall.bold
                                      .setColor(context.primary)
                                      .setSize(11),
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(width: 6),
                        InkWell(
                          onTap: () {
                            if (staff.numberPhone != null && staff.numberPhone!.isNotEmpty) {
                              successSnackBar('Liên hệ: ${staff.numberPhone}');
                            } else {
                              successSnackBar('Nhân viên chưa cập nhật số điện thoại');
                            }
                          },
                          borderRadius: BorderRadius.circular(8),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: context.field,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  Icons.call_outlined,
                                  size: 13,
                                  color: context.hint,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  'Liên hệ',
                                  style: context.textSmall.bold
                                      .setColor(context.hint)
                                      .setSize(11),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 4. EMPTY & LOADING STATES
  // ===========================================================================
  Widget _buildEmptyState() {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 48, horizontal: 20),
      alignment: Alignment.center,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 72,
            height: 72,
            decoration: BoxDecoration(
              color: context.primary.op(0.1),
              shape: BoxShape.circle,
            ),
            child: Icon(
              Icons.person_search_rounded,
              size: 36,
              color: context.primary,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            'Không tìm thấy nhân sự',
            style: context.textNormal.bold.setSize(16),
          ),
          const SizedBox(height: 6),
          Text(
            state.searchKeyword.isNotEmpty
                ? 'Không có kết quả khớp với "${state.searchKeyword}"'
                : 'Hiện tại chưa có nhân sự trong danh mục này',
            style: context.textSmall.setColor(context.hint).setSize(12.5),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 18),
          if (state.searchKeyword.isNotEmpty ||
              state.selectedPosition != 'all' ||
              state.selectedStatus != 'all')
            OutlinedButton.icon(
              onPressed: () {
                bloc.searchController.clear();
                emitEvent(const SearchStaffEvent(''));
                emitEvent(const FilterPositionStaffEvent('all'));
                emitEvent(const FilterStatusStaffEvent('all'));
              },
              icon: const Icon(Icons.refresh_rounded, size: 16),
              label: const Text('Đặt lại bộ lọc'),
              style: OutlinedButton.styleFrom(
                foregroundColor: context.primary,
                side: BorderSide(color: context.primary),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
        ],
      ),
    );
  }

  // ===========================================================================
  // HELPERS
  // ===========================================================================
  _PositionConfig _getPositionConfig(String? position) {
    String? apiName;
    for (final p in state.positions) {
      if (p.id?.toLowerCase() == position?.toLowerCase()) {
        apiName = p.name;
        break;
      }
    }

    switch (position?.toLowerCase()) {
      case 'chef':
        return _PositionConfig(
          label: apiName ?? 'Bếp',
          icon: Icons.soup_kitchen_rounded,
          color: const Color(0xFFF97316),
        );
      case 'waiter':
        return _PositionConfig(
          label: apiName ?? 'Phục vụ',
          icon: Icons.room_service_rounded,
          color: const Color(0xFF3B82F6),
        );
      case 'bartender':
        return _PositionConfig(
          label: apiName ?? 'Pha chế',
          icon: Icons.local_bar_rounded,
          color: const Color(0xFF8B5CF6),
        );
      case 'cashier':
        return _PositionConfig(
          label: apiName ?? 'Thu ngân',
          icon: Icons.point_of_sale_rounded,
          color: const Color(0xFF10B981),
        );
      case 'manager':
        return _PositionConfig(
          label: apiName ?? 'Quản lý',
          icon: Icons.admin_panel_settings_rounded,
          color: context.primary,
        );
      default:
        return _PositionConfig(
          label: apiName ?? (position?.isNotEmpty == true ? position! : 'Nhân viên'),
          icon: Icons.badge_outlined,
          color: const Color(0xFF6B7280),
        );
    }
  }

  String _formatDate(String? raw) {
    if (raw == null || raw.isEmpty) return 'Chưa cập nhật';
    try {
      final dt = DateTime.parse(raw);
      return '${dt.day.toString().padLeft(2, '0')}/${dt.month.toString().padLeft(2, '0')}/${dt.year}';
    } catch (_) {
      return raw;
    }
  }
}

class _PositionConfig {
  final String label;
  final IconData icon;
  final Color color;

  _PositionConfig({
    required this.label,
    required this.icon,
    required this.color,
  });
}
