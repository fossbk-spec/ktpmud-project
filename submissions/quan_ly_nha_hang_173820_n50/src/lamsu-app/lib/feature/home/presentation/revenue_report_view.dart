import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/feature/home/data/model/model_dashboard.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';

class RevenueReportView extends StatefulWidget {
  final String? initialBranchId;
  final String? initialBranchName;
  final List<DashboardBranchEntity> branchesList;
  final String initialPeriod;
  final Future<Result<ModelRevenueReport>> Function({
    String? branchId,
    required String period,
    int? year,
    int? month,
  }) fetchReport;

  const RevenueReportView({
    super.key,
    this.initialBranchId,
    this.initialBranchName,
    this.branchesList = const [],
    this.initialPeriod = 'month',
    required this.fetchReport,
  });

  @override
  State<RevenueReportView> createState() => _RevenueReportViewState();
}

class _RevenueReportViewState extends State<RevenueReportView> {
  final PullProgressCubit _pullProgress = PullProgressCubit();

  late String _period; // 'month' | 'year' | 'today'
  late int _selectedYear;
  late int _selectedMonth;
  String? _selectedBranchId;
  String? _selectedBranchName;

  RevenueReportData? _report;
  bool _isLoading = true;
  String? _errorMessage;
  int? _focusedMonth;
  int? _focusedDay;
  String? _focusedBranchId;

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _period = widget.initialPeriod;
    _selectedYear = now.year;
    _selectedMonth = now.month;
    _selectedBranchId = widget.initialBranchId;
    _selectedBranchName = widget.initialBranchName;
    _loadReport();
  }

  @override
  void dispose() {
    _pullProgress.close();
    super.dispose();
  }

  Future<void> _loadReport({bool showLoading = true}) async {
    if (showLoading && mounted) {
      setState(() {
        _isLoading = true;
        _errorMessage = null;
      });
    }

    final res = await widget.fetchReport(
      branchId: _selectedBranchId,
      period: _period,
      year: _selectedYear,
      month: _selectedMonth,
    );

    if (!mounted) return;
    if (res is Success<ModelRevenueReport>) {
      final data = res.value.data;
      int? defaultFocusedMonth;
      int? defaultFocusedDay;
      String? defaultFocusedBranchId;

      if (data != null) {
        if (_period == 'year') {
          defaultFocusedMonth =
              data.peakMonth != null && data.monthlyBreakdown.isNotEmpty
                  ? data.monthlyBreakdown
                      .firstWhere(
                        (m) => m.fullLabel == data.peakMonth!.label,
                        orElse: () => data.monthlyBreakdown.first,
                      )
                      .month
                  : DateTime.now().month;
        } else if (_period == 'month') {
          if (data.peakDay != null) {
            final match = data.dailyBreakdown
                .where((d) => d.label == data.peakDay!.label);
            if (match.isNotEmpty) {
              defaultFocusedDay = match.first.day;
            }
          }
        }

        if (data.branchComparison.isNotEmpty) {
          if (_selectedBranchId != null &&
              _selectedBranchId != 'all' &&
              data.branchComparison
                  .any((b) => b.branchId == _selectedBranchId)) {
            defaultFocusedBranchId = _selectedBranchId;
          } else if (_focusedBranchId != null &&
              data.branchComparison
                  .any((b) => b.branchId == _focusedBranchId)) {
            defaultFocusedBranchId = _focusedBranchId;
          } else {
            defaultFocusedBranchId = data.branchComparison.first.branchId;
          }
        }
      }

      setState(() {
        _report = data;
        _focusedMonth = defaultFocusedMonth;
        _focusedDay = defaultFocusedDay;
        _focusedBranchId = defaultFocusedBranchId;
        _isLoading = false;
        _errorMessage = null;
      });
    } else if (res is Failure<ModelRevenueReport>) {
      setState(() {
        _isLoading = false;
        _errorMessage = res.message.isNotEmpty
            ? res.message
            : 'Không thể tải dữ liệu báo cáo doanh thu';
      });
    }
  }

  void _changePeriod(String newPeriod) {
    if (_period == newPeriod) return;
    setState(() {
      _period = newPeriod;
      _focusedMonth = null;
      _focusedDay = null;
    });
    _loadReport();
  }

  void _stepTime(int delta) {
    setState(() {
      if (_period == 'year') {
        _selectedYear = (_selectedYear + delta).clamp(2020, 2100).toInt();
      } else if (_period == 'month') {
        int nextMonth = _selectedMonth + delta;
        int nextYear = _selectedYear;
        if (nextMonth < 1) {
          nextMonth = 12;
          nextYear -= 1;
        } else if (nextMonth > 12) {
          nextMonth = 1;
          nextYear += 1;
        }
        _selectedMonth = nextMonth;
        _selectedYear = nextYear.clamp(2020, 2100).toInt();
      }
      _focusedMonth = null;
      _focusedDay = null;
    });
    _loadReport();
  }

  void _openMonthDetail(int month) {
    setState(() {
      _period = 'month';
      _selectedMonth = month;
      _focusedDay = null;
    });
    _loadReport();
  }

  void _showMonthYearPicker() {
    int tempYear = _selectedYear;
    int tempMonth = _selectedMonth;

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (sheetCtx, setSheetState) {
          return Container(
            padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius:
                  const BorderRadius.vertical(top: Radius.circular(24)),
              boxShadow: context.boxShadowTop,
            ),
            child: SafeArea(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: context.divider,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    'Chọn tháng & năm xem doanh thu',
                    style: context.textNormal.bold.setSize(16),
                  ),
                  const SizedBox(height: 14),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      IconButton(
                        onPressed: () => setSheetState(() => tempYear -= 1),
                        icon: Icon(Icons.chevron_left_rounded,
                            color: context.text),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 20, vertical: 8),
                        decoration: BoxDecoration(
                          color: context.field,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          'Năm $tempYear',
                          style: context.textNormal.bold.setSize(15),
                        ),
                      ),
                      IconButton(
                        onPressed: () => setSheetState(() => tempYear += 1),
                        icon: Icon(Icons.chevron_right_rounded,
                            color: context.text),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: 12,
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 4,
                      crossAxisSpacing: 8,
                      mainAxisSpacing: 8,
                      childAspectRatio: 2.1,
                    ),
                    itemBuilder: (_, idx) {
                      final m = idx + 1;
                      final isSel = m == tempMonth;
                      return InkWell(
                        onTap: () => setSheetState(() => tempMonth = m),
                        borderRadius: BorderRadius.circular(10),
                        child: Container(
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: isSel ? context.primary : context.field,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            'Tháng $m',
                            style: context.textSmall.bold
                                .setColor(isSel ? Colors.white : context.text)
                                .setSize(12),
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 18),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.pop(sheetCtx);
                        setState(() {
                          _selectedYear = tempYear;
                          _selectedMonth = tempMonth;
                        });
                        _loadReport();
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: context.primary,
                        minimumSize: const Size(0, 46),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      child: Text(
                        'Xem Tháng $tempMonth/$tempYear',
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  String _formatMoney(num? amount) {
    if (amount == null) return '0 đ';
    final str = amount.toInt().toString();
    final reg = RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))');
    return '${str.replaceAllMapped(reg, (Match m) => '${m[1]}.')} đ';
  }

  String _formatCompactMoney(num amount) {
    if (amount >= 1000000000) {
      return '${(amount / 1000000000).toStringAsFixed(1)} tỷ';
    }
    if (amount >= 1000000) {
      final v = amount / 1000000;
      return '${v == v.roundToDouble() ? v.toInt() : v.toStringAsFixed(1)}tr';
    }
    if (amount >= 1000) {
      return '${(amount / 1000).round()}k';
    }
    return '${amount.toInt()}';
  }

  String get _periodTitle {
    switch (_period) {
      case 'year':
        return 'Doanh thu năm $_selectedYear';
      case 'month':
        return 'Doanh thu Tháng $_selectedMonth/$_selectedYear';
      default:
        return 'Doanh thu hôm nay';
    }
  }

  String get _prevPeriodLabel {
    switch (_period) {
      case 'year':
        return 'Năm ${_selectedYear - 1}';
      case 'month':
        final pm = _selectedMonth == 1 ? 12 : _selectedMonth - 1;
        final py = _selectedMonth == 1 ? _selectedYear - 1 : _selectedYear;
        return 'Tháng $pm/$py';
      default:
        return 'Hôm qua';
    }
  }

  String get _branchComparisonSubtitle {
    switch (_period) {
      case 'year':
        return 'So sánh toàn hệ thống trong năm $_selectedYear';
      case 'month':
        return 'So sánh toàn hệ thống trong Tháng $_selectedMonth/$_selectedYear';
      default:
        return 'So sánh toàn hệ thống trong hôm nay';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: context.background,
      appBar: LamsuAppbar(
        title: 'Báo cáo doanh thu',
        subtitle: _selectedBranchName ?? 'Thống kê doanh thu chi tiết',
        pullProgress: _pullProgress,
        actions: [
          IconButton(
            onPressed: () => _loadReport(),
            icon: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: context.field,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(Icons.refresh_rounded, size: 18, color: context.icon),
            ),
            tooltip: 'Làm mới',
          ),
        ],
      ),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            CoreAppBarListIntermediateSpace(pullProgress: _pullProgress),
            Expanded(
              child: WidgetListView(
                enablePullWidgetAppBar: true,
                pullProgress: _pullProgress,
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
                onRefresh: () => _loadReport(showLoading: false),
                children: [
                  // 1. Chọn chi nhánh (nếu là Admin có nhiều chi nhánh)
                  if (widget.branchesList.isNotEmpty) ...[
                    _buildBranchSelector(),
                    const SizedBox(height: 12),
                  ],

                  // 2. Chuyển chế độ: Theo tháng / Từng tháng trong năm / Hôm nay
                  _buildPeriodTabs(),
                  const SizedBox(height: 12),

                  // 3. Thanh chọn tháng hoặc năm
                  if (_period == 'month' || _period == 'year') ...[
                    _buildTimeNavigator(),
                    const SizedBox(height: 14),
                  ],

                  // 4. Nội dung báo cáo
                  if (_isLoading)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 64),
                      child: Center(child: CircularProgressIndicator()),
                    )
                  else if (_errorMessage != null)
                    _buildErrorCard()
                  else if (_report != null) ...[
                    _buildSummaryHeroCard(_report!),
                    const SizedBox(height: 18),

                    // Biểu đồ so sánh doanh thu từng chi nhánh (Admin)
                    if (_report!.branchComparison.isNotEmpty) ...[
                      _buildSectionTitle(
                        'So sánh doanh thu từng chi nhánh',
                        subtitle: _branchComparisonSubtitle,
                      ),
                      const SizedBox(height: 10),
                      _buildBranchComparisonCard(_report!),
                      const SizedBox(height: 18),
                    ],

                    // Biểu đồ & Bảng chi tiết theo năm (12 tháng)
                    if (_period == 'year') ...[
                      _buildSectionTitle(
                        'Biểu đồ doanh thu 12 tháng ($_selectedYear)',
                        subtitle: 'Chạm vào từng cột tháng để xem nhanh',
                      ),
                      const SizedBox(height: 10),
                      _buildYearlyBarChart(_report!),
                      const SizedBox(height: 18),
                      _buildSectionTitle(
                        'Chi tiết từng tháng trong năm $_selectedYear',
                        subtitle: 'Chạm vào một tháng để xem doanh thu từng ngày',
                      ),
                      const SizedBox(height: 10),
                      _buildYearlyMonthTable(_report!),
                      const SizedBox(height: 18),
                    ],

                    // Biểu đồ & Bảng chi tiết theo tháng (từng ngày)
                    if (_period == 'month') ...[
                      _buildSectionTitle(
                        'Diễn biến doanh thu Tháng $_selectedMonth/$_selectedYear',
                        subtitle: 'Biểu đồ doanh thu theo từng ngày trong tháng',
                      ),
                      const SizedBox(height: 10),
                      _buildMonthlyDailyChart(_report!),
                      const SizedBox(height: 18),
                      _buildSectionTitle(
                        'Chi tiết các ngày phát sinh doanh thu',
                        subtitle: 'Tổng hợp đơn hàng hoàn tất theo ngày',
                      ),
                      const SizedBox(height: 10),
                      _buildMonthlyDailyList(_report!),
                      const SizedBox(height: 18),
                    ],

                    // Cơ cấu phương thức thanh toán
                    _buildSectionTitle(
                      'Cơ cấu phương thức thanh toán',
                      subtitle: 'Phân bổ dòng tiền theo hình thức thu',
                    ),
                    const SizedBox(height: 10),
                    _buildPaymentBreakdownCard(_report!),
                    const SizedBox(height: 18),

                    // Top món doanh thu cao nhất trong kỳ
                    if (_report!.topItems.isNotEmpty) ...[
                      _buildSectionTitle(
                        'Món ăn mang lại doanh thu cao nhất',
                        subtitle: 'Top 5 món đóng góp doanh thu trong kỳ',
                      ),
                      const SizedBox(height: 10),
                      _buildTopItemsCard(_report!),
                    ],
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 1. BRANCH SELECTOR (Admin)
  // ===========================================================================
  Widget _buildBranchSelector() {
    final isAll = _selectedBranchId == null || _selectedBranchId == 'all';
    return SizedBox(
      height: 36,
      child: ListView(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        children: [
          _buildBranchChip(
            label: 'Toàn hệ thống',
            isSelected: isAll,
            onTap: () {
              setState(() {
                _selectedBranchId = 'all';
                _selectedBranchName = 'Toàn hệ thống';
              });
              _loadReport();
            },
          ),
          const SizedBox(width: 8),
          ...widget.branchesList.map((b) {
            final isSel = _selectedBranchId == b.branchId;
            return Padding(
              padding: const EdgeInsets.only(right: 8),
              child: _buildBranchChip(
                label: b.name ?? b.branchCode ?? 'Chi nhánh',
                isSelected: isSel,
                onTap: () {
                  setState(() {
                    _selectedBranchId = b.branchId;
                    _selectedBranchName = b.name ?? b.branchCode;
                  });
                  _loadReport();
                },
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _buildBranchChip({
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(18),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
        decoration: BoxDecoration(
          color: isSelected ? context.primary : context.surface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(
            color: isSelected ? context.primary : context.divider.op(0.5),
          ),
        ),
        child: Text(
          label,
          style: context.textSmall.semiBold
              .setColor(isSelected ? Colors.white : context.text)
              .setSize(12),
        ),
      ),
    );
  }

  // ===========================================================================
  // 2. PERIOD TABS (Theo tháng | Từng tháng trong năm | Hôm nay)
  // ===========================================================================
  Widget _buildPeriodTabs() {
    final tabs = [
      ('month', 'Theo tháng'),
      ('year', '12 tháng / Năm'),
      ('today', 'Hôm nay'),
    ];

    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(14),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        children: tabs.map((t) {
          final isSel = _period == t.$1;
          return Expanded(
            child: InkWell(
              onTap: () => _changePeriod(t.$1),
              borderRadius: BorderRadius.circular(10),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                padding: const EdgeInsets.symmetric(vertical: 9, horizontal: 4),
                decoration: BoxDecoration(
                  color: isSel ? context.primary : Colors.transparent,
                  borderRadius: BorderRadius.circular(10),
                ),
                alignment: Alignment.center,
                child: Text(
                  t.$2,
                  style: context.textSmall.bold
                      .setColor(isSel ? Colors.white : context.hint)
                      .setSize(12),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }

  // ===========================================================================
  // 3. TIME NAVIGATOR (< Tháng 12 / 2026 > hoặc < Năm 2026 >)
  // ===========================================================================
  Widget _buildTimeNavigator() {
    final label = _period == 'year'
        ? 'Năm $_selectedYear'
        : 'Tháng ${_selectedMonth.toString().padLeft(2, '0')} / $_selectedYear';

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(14),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          IconButton(
            onPressed: () => _stepTime(-1),
            icon: Icon(Icons.chevron_left_rounded, color: context.text),
            tooltip: _period == 'year' ? 'Năm trước' : 'Tháng trước',
          ),
          Expanded(
            child: InkWell(
              onTap: _period == 'month' ? _showMonthYearPicker : null,
              borderRadius: BorderRadius.circular(10),
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.calendar_month_rounded,
                      size: 17,
                      color: context.primary,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      label,
                      style: context.textNormal.bold.setSize(14.5),
                    ),
                    if (_period == 'month') ...[
                      const SizedBox(width: 4),
                      Icon(
                        Icons.keyboard_arrow_down_rounded,
                        size: 18,
                        color: context.hint,
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
          IconButton(
            onPressed: () => _stepTime(1),
            icon: Icon(Icons.chevron_right_rounded, color: context.text),
            tooltip: _period == 'year' ? 'Năm sau' : 'Tháng sau',
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 4. SUMMARY HERO CARD
  // ===========================================================================
  Widget _buildSummaryHeroCard(RevenueReportData report) {
    final isPositive = report.growthRate >= 0;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: context.primaryGradient,
        borderRadius: BorderRadius.circular(20),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  _periodTitle,
                  style: context.textSmall.semiBold
                      .setColor(Colors.white.op(0.92))
                      .setSize(13),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.op(0.2),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      isPositive
                          ? Icons.trending_up_rounded
                          : Icons.trending_down_rounded,
                      size: 13,
                      color: Colors.white,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      '${isPositive ? '+' : ''}${report.growthRate.toStringAsFixed(1)}%',
                      style: context.textSmall.bold
                          .setColor(Colors.white)
                          .setSize(11),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            _formatMoney(report.totalRevenue),
            style: context.textBig.bold.setColor(Colors.white).setSize(28),
          ),
          if (report.servingRevenue > 0) ...[
            const SizedBox(height: 6),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
              decoration: BoxDecoration(
                color: Colors.white.op(0.18),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                'Đang ăn chưa chốt: ${_formatMoney(report.servingRevenue)} (${report.activeOrdersCount} bàn)',
                style: context.textSmall.semiBold
                    .setColor(Colors.white)
                    .setSize(11.5),
              ),
            ),
          ],
          const SizedBox(height: 14),
          Divider(height: 1, color: Colors.white.op(0.22)),
          const SizedBox(height: 12),
          Row(
            children: [
              _buildHeroStat('Đơn hoàn tất', '${report.completedOrders} đơn'),
              Container(width: 1, height: 26, color: Colors.white.op(0.22)),
              _buildHeroStat('TB / Đơn', _formatCompactMoney(report.averageOrderValue)),
              Container(width: 1, height: 26, color: Colors.white.op(0.22)),
              _buildHeroStat(_prevPeriodLabel, _formatCompactMoney(report.previousRevenue)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildHeroStat(String label, String value) {
    return Expanded(
      child: Column(
        children: [
          Text(
            label,
            style: context.textSmall
                .setColor(Colors.white.op(0.82))
                .setSize(10.5),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 3),
          Text(
            value,
            style: context.textSmall.bold.setColor(Colors.white).setSize(13),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 4.5. BRANCH REVENUE COMPARISON CHART (Admin)
  // ===========================================================================
  Widget _buildBranchComparisonCard(RevenueReportData report) {
    final branches = report.branchComparison;
    if (branches.isEmpty) {
      return _buildEmptyBox('Chưa có dữ liệu so sánh chi nhánh');
    }

    final palette = <Color>[
      context.primary,
      const Color(0xFF3B82F6),
      const Color(0xFF10B981),
      const Color(0xFF8B5CF6),
      const Color(0xFFF59E0B),
      const Color(0xFFEC4899),
    ];

    num maxRev = 0;
    for (final b in branches) {
      if (b.revenue > maxRev) maxRev = b.revenue;
    }

    int focusedIdx = branches.indexWhere((b) => b.branchId == _focusedBranchId);
    if (focusedIdx < 0) focusedIdx = 0;
    final focused = branches[focusedIdx];
    final focusedColor = palette[focusedIdx % palette.length];
    final isViewingThisBranch = _selectedBranchId == focused.branchId;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Thông tin chi nhánh đang chọn trên biểu đồ
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            decoration: BoxDecoration(
              color: context.field,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 8,
                            height: 8,
                            decoration: BoxDecoration(
                              color: focusedColor,
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Flexible(
                            child: Text(
                              focused.branchCode.isNotEmpty
                                  ? '${focused.name} (${focused.branchCode})'
                                  : focused.name,
                              style: context.textSmall.bold
                                  .setColor(context.text)
                                  .setSize(12.5),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 3),
                      Text(
                        _formatMoney(focused.revenue),
                        style: context.textNormal.bold
                            .setColor(focusedColor)
                            .setSize(15.5),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${focused.orderCount} đơn • ${focused.sharePercent.toStringAsFixed(1)}% chuỗi • TB ${_formatCompactMoney(focused.averageOrderValue)}',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                InkWell(
                  onTap: () {
                    setState(() {
                      if (isViewingThisBranch) {
                        _selectedBranchId = 'all';
                        _selectedBranchName = 'Toàn hệ thống';
                      } else {
                        _selectedBranchId = focused.branchId;
                        _selectedBranchName = focused.name;
                      }
                    });
                    _loadReport();
                  },
                  borderRadius: BorderRadius.circular(10),
                  child: Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                    decoration: BoxDecoration(
                      color: focusedColor.op(0.14),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          isViewingThisBranch ? 'Toàn chuỗi' : 'Xem riêng',
                          style: context.textSmall.bold
                              .setColor(focusedColor)
                              .setSize(11.5),
                        ),
                        const SizedBox(width: 2),
                        Icon(
                          isViewingThisBranch
                              ? Icons.public_rounded
                              : Icons.chevron_right_rounded,
                          size: 15,
                          color: focusedColor,
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // Biểu đồ cột so sánh giữa các chi nhánh
          SizedBox(
            height: 168,
            child: branches.length <= 5
                ? Row(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: List.generate(branches.length, (idx) {
                      final b = branches[idx];
                      return Expanded(
                        child: _buildBranchBarColumn(
                          item: b,
                          color: palette[idx % palette.length],
                          maxRev: maxRev,
                          isFocused: idx == focusedIdx,
                          isFiltered: _selectedBranchId == b.branchId,
                        ),
                      );
                    }),
                  )
                : ListView.separated(
                    scrollDirection: Axis.horizontal,
                    physics: const BouncingScrollPhysics(),
                    itemCount: branches.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 10),
                    itemBuilder: (_, idx) {
                      final b = branches[idx];
                      return SizedBox(
                        width: 64,
                        child: _buildBranchBarColumn(
                          item: b,
                          color: palette[idx % palette.length],
                          maxRev: maxRev,
                          isFocused: idx == focusedIdx,
                          isFiltered: _selectedBranchId == b.branchId,
                        ),
                      );
                    },
                  ),
          ),

          const SizedBox(height: 14),
          Divider(height: 1, color: context.divider.op(0.45)),
          const SizedBox(height: 10),

          // Bảng xếp hạng chi nhánh theo doanh thu
          Column(
            children: List.generate(branches.length, (idx) {
              final b = branches[idx];
              final rank = idx + 1;
              final barColor = palette[idx % palette.length];
              final double relRatio = maxRev > 0
                  ? (b.revenue / maxRev).clamp(0.0, 1.0).toDouble()
                  : 0.0;
              final isFocused = idx == focusedIdx;
              final isFiltered = _selectedBranchId == b.branchId;
              final isLeader = rank == 1 && b.revenue > 0;

              return InkWell(
                onTap: () => setState(() => _focusedBranchId = b.branchId),
                borderRadius: BorderRadius.circular(10),
                child: Container(
                  margin: EdgeInsets.only(
                    bottom: idx == branches.length - 1 ? 0 : 8,
                  ),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 7),
                  decoration: BoxDecoration(
                    color: isFocused ? barColor.op(0.07) : Colors.transparent,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(
                      color: isFocused
                          ? barColor.op(0.35)
                          : Colors.transparent,
                    ),
                  ),
                  child: Column(
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 24,
                            height: 24,
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              color: barColor.op(0.15),
                              borderRadius: BorderRadius.circular(7),
                            ),
                            child: Text(
                              '#$rank',
                              style: context.textSmall.bold
                                  .setColor(barColor)
                                  .setSize(10.5),
                            ),
                          ),
                          const SizedBox(width: 9),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Flexible(
                                      child: Text(
                                        b.name,
                                        style: context.textSmall.bold
                                            .setColor(context.text)
                                            .setSize(12.5),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ),
                                    if (isLeader) ...[
                                      const SizedBox(width: 5),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 5,
                                          vertical: 1.5,
                                        ),
                                        decoration: BoxDecoration(
                                          color: const Color(0xFF10B981)
                                              .op(0.14),
                                          borderRadius:
                                              BorderRadius.circular(5),
                                        ),
                                        child: const Text(
                                          'Top 1',
                                          style: TextStyle(
                                            color: Color(0xFF10B981),
                                            fontSize: 9,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                    ],
                                    if (isFiltered) ...[
                                      const SizedBox(width: 5),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 5,
                                          vertical: 1.5,
                                        ),
                                        decoration: BoxDecoration(
                                          color: context.primary.op(0.14),
                                          borderRadius:
                                              BorderRadius.circular(5),
                                        ),
                                        child: Text(
                                          'Đang lọc',
                                          style: context.textSmall.bold
                                              .setColor(context.primary)
                                              .setSize(9),
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                                const SizedBox(height: 1),
                                Text(
                                  '${b.orderCount} đơn • ${b.sharePercent.toStringAsFixed(1)}% toàn chuỗi',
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
                            _formatMoney(b.revenue),
                            style: context.textSmall.bold
                                .setColor(
                                  b.revenue > 0 ? context.text : context.hint,
                                )
                                .setSize(12.5),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(4),
                        child: LinearProgressIndicator(
                          value: relRatio,
                          minHeight: 5,
                          backgroundColor: context.field,
                          valueColor: AlwaysStoppedAnimation<Color>(
                            b.revenue > 0 ? barColor : context.divider,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ),
        ],
      ),
    );
  }

  Widget _buildBranchBarColumn({
    required BranchRevenueComparisonItem item,
    required Color color,
    required num maxRev,
    required bool isFocused,
    required bool isFiltered,
  }) {
    final double ratio =
        maxRev > 0 ? (item.revenue / maxRev).clamp(0.0, 1.0).toDouble() : 0.0;
    final double barHeight =
        item.revenue > 0 ? (96.0 * ratio).clamp(8.0, 96.0).toDouble() : 5.0;
    final shortLabel =
        item.branchCode.isNotEmpty ? item.branchCode : item.name;

    return GestureDetector(
      onTap: () => setState(() => _focusedBranchId = item.branchId),
      behavior: HitTestBehavior.opaque,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 3),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            Text(
              item.revenue > 0 ? _formatCompactMoney(item.revenue) : '0',
              style: context.textSmall.bold
                  .setColor(isFocused ? color : context.hint)
                  .setSize(10),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            const SizedBox(height: 4),
            AnimatedContainer(
              duration: const Duration(milliseconds: 220),
              width: 24,
              height: barHeight,
              decoration: BoxDecoration(
                color: isFocused
                    ? color
                    : (item.revenue > 0
                        ? color.op(0.42)
                        : context.divider.op(0.45)),
                borderRadius: BorderRadius.circular(7),
                border: isFiltered
                    ? Border.all(color: context.text, width: 1.5)
                    : null,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              shortLabel,
              style: (isFocused
                      ? context.textSmall.bold.setColor(color)
                      : context.textSmall.semiBold.setColor(context.text))
                  .setSize(10.5),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 1),
            Text(
              '${item.sharePercent.toStringAsFixed(0)}%',
              style: context.textSmall
                  .setColor(isFocused ? color : context.hint)
                  .setSize(9.5),
              maxLines: 1,
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 5. YEARLY 12-MONTH BAR CHART & TABLE
  // ===========================================================================
  Widget _buildYearlyBarChart(RevenueReportData report) {
    final months = report.monthlyBreakdown;
    if (months.isEmpty) return _buildEmptyBox('Chưa có dữ liệu năm $_selectedYear');

    num maxRev = 0;
    for (final m in months) {
      if (m.revenue > maxRev) maxRev = m.revenue;
    }

    final focused = months.firstWhere(
      (m) => m.month == _focusedMonth,
      orElse: () => months.first,
    );

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Thông tin tháng đang chọn trên biểu đồ
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
            decoration: BoxDecoration(
              color: context.field,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${focused.fullLabel}/$_selectedYear (${focused.orderCount} đơn)',
                        style: context.textSmall.semiBold
                            .setColor(context.hint)
                            .setSize(11.5),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _formatMoney(focused.revenue),
                        style: context.textNormal.bold
                            .setColor(context.primary)
                            .setSize(15),
                      ),
                    ],
                  ),
                ),
                InkWell(
                  onTap: () => _openMonthDetail(focused.month),
                  borderRadius: BorderRadius.circular(10),
                  child: Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: context.primary.op(0.12),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          'Chi tiết',
                          style: context.textSmall.bold
                              .setColor(context.primary)
                              .setSize(11.5),
                        ),
                        const SizedBox(width: 2),
                        Icon(
                          Icons.chevron_right_rounded,
                          size: 15,
                          color: context.primary,
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 12 cột T1 -> T12
          SizedBox(
            height: 155,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: months.map((m) {
                final double ratio = maxRev > 0
                    ? (m.revenue / maxRev).clamp(0.0, 1.0).toDouble()
                    : 0.0;
                final double barHeight = m.revenue > 0
                    ? (108.0 * ratio).clamp(8.0, 108.0).toDouble()
                    : 4.0;
                final isFocused = m.month == focused.month;
                final isPeak = report.peakMonth?.label == m.fullLabel;

                return Expanded(
                  child: GestureDetector(
                    onTap: () => setState(() => _focusedMonth = m.month),
                    behavior: HitTestBehavior.opaque,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        if (m.revenue > 0 && (isFocused || isPeak))
                          Text(
                            _formatCompactMoney(m.revenue),
                            style: context.textSmall.bold
                                .setColor(isFocused ? context.primary : context.hint)
                                .setSize(9),
                            maxLines: 1,
                            overflow: TextOverflow.clip,
                          )
                        else
                          const SizedBox(height: 12),
                        const SizedBox(height: 4),
                        AnimatedContainer(
                          duration: const Duration(milliseconds: 220),
                          width: 14,
                          height: barHeight,
                          decoration: BoxDecoration(
                            color: isFocused
                                ? context.primary
                                : (m.revenue > 0
                                    ? context.primary.op(0.38)
                                    : context.divider.op(0.45)),
                            borderRadius: BorderRadius.circular(6),
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          m.label,
                          style: (isFocused
                                  ? context.textSmall.bold.setColor(context.primary)
                                  : context.textSmall.setColor(context.hint))
                              .setSize(10),
                        ),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildYearlyMonthTable(RevenueReportData report) {
    final months = report.monthlyBreakdown;
    if (months.isEmpty) return _buildEmptyBox('Chưa có dữ liệu từng tháng');

    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: List.generate(months.length * 2 - 1, (idx) {
          if (idx.isOdd) {
            return Divider(height: 1, indent: 16, endIndent: 16, color: context.divider.op(0.45));
          }
          final m = months[idx ~/ 2];
          final isPeak = report.peakMonth?.label == m.fullLabel;
          final hasRev = m.revenue > 0;

          return InkWell(
            onTap: () => _openMonthDetail(m.month),
            borderRadius: BorderRadius.circular(14),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
              child: Column(
                children: [
                  Row(
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: hasRev
                              ? context.primary.op(isPeak ? 0.18 : 0.1)
                              : context.field,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          m.label,
                          style: context.textSmall.bold
                              .setColor(hasRev ? context.primary : context.hint)
                              .setSize(12),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Flexible(
                                  child: Text(
                                    '${m.fullLabel}/$_selectedYear',
                                    style: context.textNormal.bold.setSize(13.5),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                                if (isPeak) ...[
                                  const SizedBox(width: 6),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 6,
                                      vertical: 2,
                                    ),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFF10B981).op(0.14),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: const Text(
                                      'Cao nhất',
                                      style: TextStyle(
                                        color: Color(0xFF10B981),
                                        fontSize: 9.5,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                ],
                              ],
                            ),
                            const SizedBox(height: 2),
                            Text(
                              hasRev
                                  ? '${m.orderCount} đơn • ${m.sharePercent.toStringAsFixed(1)}% cả năm'
                                  : 'Chưa có đơn hoàn tất',
                              style: context.textSmall
                                  .setColor(context.hint)
                                  .setSize(11),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        _formatMoney(m.revenue),
                        style: context.textSmall.bold
                            .setColor(hasRev ? context.text : context.hint)
                            .setSize(13),
                      ),
                      const SizedBox(width: 4),
                      Icon(
                        Icons.chevron_right_rounded,
                        size: 16,
                        color: context.hint,
                      ),
                    ],
                  ),
                  if (hasRev) ...[
                    const SizedBox(height: 7),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: (m.sharePercent / 100).clamp(0.0, 1.0).toDouble(),
                        minHeight: 4,
                        backgroundColor: context.field,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          isPeak ? const Color(0xFF10B981) : context.primary,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          );
        }),
      ),
    );
  }

  // ===========================================================================
  // 6. MONTHLY DAILY CHART & LIST
  // ===========================================================================
  Widget _buildMonthlyDailyChart(RevenueReportData report) {
    final days = report.dailyBreakdown;
    if (days.isEmpty) {
      return _buildEmptyBox('Chưa có dữ liệu Tháng $_selectedMonth/$_selectedYear');
    }

    num maxRev = 0;
    for (final d in days) {
      if (d.revenue > maxRev) maxRev = d.revenue;
    }

    final focused = days.firstWhere(
      (d) => d.day == _focusedDay,
      orElse: () => days.firstWhere(
        (d) => d.revenue > 0,
        orElse: () => days.first,
      ),
    );

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
            decoration: BoxDecoration(
              color: context.field,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Ngày ${focused.label}/$_selectedYear (${focused.orderCount} đơn)',
                        style: context.textSmall.semiBold
                            .setColor(context.hint)
                            .setSize(11.5),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _formatMoney(focused.revenue),
                        style: context.textNormal.bold
                            .setColor(context.primary)
                            .setSize(15),
                      ),
                    ],
                  ),
                ),
                if (report.peakDay != null)
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                    decoration: BoxDecoration(
                      color: const Color(0xFF10B981).op(0.12),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        const Text(
                          'Đỉnh tháng',
                          style: TextStyle(
                            color: Color(0xFF10B981),
                            fontSize: 9.5,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          '${report.peakDay!.label}: ${_formatCompactMoney(report.peakDay!.revenue)}',
                          style: const TextStyle(
                            color: Color(0xFF10B981),
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          SizedBox(
            height: 140,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              physics: const BouncingScrollPhysics(),
              itemCount: days.length,
              separatorBuilder: (_, _) => const SizedBox(width: 8),
              itemBuilder: (_, idx) {
                final d = days[idx];
                final double ratio = maxRev > 0
                    ? (d.revenue / maxRev).clamp(0.0, 1.0).toDouble()
                    : 0.0;
                final double barHeight = d.revenue > 0
                    ? (92.0 * ratio).clamp(8.0, 92.0).toDouble()
                    : 4.0;
                final isFocused = d.day == focused.day;

                return GestureDetector(
                  onTap: () => setState(() => _focusedDay = d.day),
                  behavior: HitTestBehavior.opaque,
                  child: SizedBox(
                    width: 28,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        if (d.revenue > 0 && isFocused)
                          Text(
                            _formatCompactMoney(d.revenue),
                            style: context.textSmall.bold
                                .setColor(context.primary)
                                .setSize(9),
                            maxLines: 1,
                          )
                        else
                          const SizedBox(height: 12),
                        const SizedBox(height: 4),
                        AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          width: 14,
                          height: barHeight,
                          decoration: BoxDecoration(
                            color: isFocused
                                ? context.primary
                                : (d.revenue > 0
                                    ? context.primary.op(0.4)
                                    : context.divider.op(0.45)),
                            borderRadius: BorderRadius.circular(6),
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          d.day.toString().padLeft(2, '0'),
                          style: (isFocused
                                  ? context.textSmall.bold
                                      .setColor(context.primary)
                                  : context.textSmall.setColor(context.hint))
                              .setSize(10.5),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMonthlyDailyList(RevenueReportData report) {
    final activeDays = report.dailyBreakdown
        .where((d) => d.revenue > 0)
        .toList()
        .reversed
        .toList();

    if (activeDays.isEmpty) {
      return _buildEmptyBox(
        'Tháng $_selectedMonth/$_selectedYear chưa có đơn hàng nào đã thanh toán',
      );
    }

    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: List.generate(activeDays.length * 2 - 1, (idx) {
          if (idx.isOdd) {
            return Divider(height: 1, indent: 16, endIndent: 16, color: context.divider.op(0.45));
          }
          final d = activeDays[idx ~/ 2];
          final isPeak = report.peakDay?.label == d.label;

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            child: Row(
              children: [
                Container(
                  width: 38,
                  height: 38,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: (isPeak ? const Color(0xFF10B981) : context.primary)
                        .op(0.12),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    d.day.toString().padLeft(2, '0'),
                    style: context.textSmall.bold
                        .setColor(
                          isPeak ? const Color(0xFF10B981) : context.primary,
                        )
                        .setSize(13),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Ngày ${d.label}/$_selectedYear',
                        style: context.textNormal.bold.setSize(13.5),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${d.orderCount} đơn hoàn tất',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11.5),
                      ),
                    ],
                  ),
                ),
                Text(
                  _formatMoney(d.revenue),
                  style: context.textNormal.bold
                      .setColor(context.primary)
                      .setSize(13.5),
                ),
              ],
            ),
          );
        }),
      ),
    );
  }

  // ===========================================================================
  // 7. PAYMENT BREAKDOWN CARD
  // ===========================================================================
  Widget _buildPaymentBreakdownCard(RevenueReportData report) {
    final p = report.paymentBreakdown;
    final total = report.totalRevenue;
    final items = [
      (
        'Chuyển khoản QR (VietQR)',
        p?.bankingAmount ?? 0,
        p?.bankingCount ?? 0,
        Icons.qr_code_2_rounded,
        const Color(0xFF3B82F6),
      ),
      (
        'Tiền mặt',
        p?.cashAmount ?? 0,
        p?.cashCount ?? 0,
        Icons.payments_outlined,
        const Color(0xFF10B981),
      ),
      (
        'Thẻ ngân hàng / POS',
        p?.cardAmount ?? 0,
        p?.cardCount ?? 0,
        Icons.credit_card_rounded,
        const Color(0xFF8B5CF6),
      ),
    ];

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: List.generate(items.length, (i) {
          final item = items[i];
          final double ratio = total > 0
              ? (item.$2 / total).clamp(0.0, 1.0).toDouble()
              : 0.0;
          final pct = (ratio * 100).toStringAsFixed(0);

          return Padding(
            padding: EdgeInsets.only(bottom: i == items.length - 1 ? 0 : 12),
            child: Column(
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(7),
                      decoration: BoxDecoration(
                        color: item.$5.op(0.12),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Icon(item.$4, size: 16, color: item.$5),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.$1,
                            style: context.textSmall.bold.setSize(12.5),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          Text(
                            '${item.$3} đơn • $pct%',
                            style: context.textSmall
                                .setColor(context.hint)
                                .setSize(11),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      _formatMoney(item.$2),
                      style: context.textSmall.bold.setSize(13),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(
                    value: ratio,
                    minHeight: 4,
                    backgroundColor: context.field,
                    valueColor: AlwaysStoppedAnimation<Color>(item.$5),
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
  // 8. TOP ITEMS CARD
  // ===========================================================================
  Widget _buildTopItemsCard(RevenueReportData report) {
    final items = report.topItems;
    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: List.generate(items.length * 2 - 1, (idx) {
          if (idx.isOdd) {
            return Divider(height: 1, indent: 16, endIndent: 16, color: context.divider.op(0.45));
          }
          final rank = (idx ~/ 2) + 1;
          final it = items[idx ~/ 2];

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
            child: Row(
              children: [
                Container(
                  width: 26,
                  height: 26,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: rank == 1 ? context.primary.op(0.16) : context.field,
                    shape: BoxShape.circle,
                  ),
                  child: Text(
                    '$rank',
                    style: context.textSmall.bold
                        .setColor(rank == 1 ? context.primary : context.hint)
                        .setSize(12),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        it.name,
                        style: context.textNormal.semiBold.setSize(13),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      Text(
                        'Đã bán: ${it.quantitySold} phần',
                        style: context.textSmall
                            .setColor(context.hint)
                            .setSize(11),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  _formatMoney(it.totalRevenue),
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

  Widget _buildSectionTitle(String title, {String? subtitle}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: context.textNormal.bold.setSize(15)),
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

  Widget _buildEmptyBox(String message) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 28, horizontal: 16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: [
          Icon(Icons.bar_chart_rounded, size: 36, color: context.hint.op(0.5)),
          const SizedBox(height: 8),
          Text(
            message,
            style: context.textSmall.setColor(context.hint).setSize(12.5),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildErrorCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        children: [
          Icon(Icons.error_outline_rounded, size: 36, color: context.error),
          const SizedBox(height: 8),
          Text(
            _errorMessage ?? 'Đã có lỗi xảy ra',
            style: context.textSmall.semiBold.setColor(context.error),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: () => _loadReport(),
            style: ElevatedButton.styleFrom(backgroundColor: context.primary),
            child: const Text('Thử lại', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}
