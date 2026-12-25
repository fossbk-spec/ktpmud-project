import 'dart:async';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/feature/guest_tablet/data/datasource/guest_tablet_remote.dart';
import 'package:lamsu_app/feature/guest_tablet/data/model/model_guest_order.dart';
import 'package:lamsu_app/feature/menu/data/model/model_menu_response.dart';
import 'package:lamsu_app/feature/table/data/model/model_table.dart';
import 'package:lamsu_app/res/my_k.dart';
import 'package:lamsu_app/router/app_router.dart';

class GuestTabletView extends StatefulWidget {
  const GuestTabletView({super.key});

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => const GuestTabletView(),
      );

  @override
  State<GuestTabletView> createState() => _GuestTabletViewState();
}

class _GuestTabletViewState extends State<GuestTabletView> {
  final GuestTabletRemote _remote = GuestTabletRemote.instance;

  TableData? _table;
  List<MenuItemData> _allMenuItems = [];
  List<String> _categories = ['Tất cả'];
  String _selectedCategory = 'Tất cả';
  String _searchQuery = '';
  final TextEditingController _searchController = TextEditingController();

  // Giỏ hàng tạm trước khi bấm "Gọi món ngay" (menuId -> số lượng)
  final Map<String, int> _cart = {};
  final Map<String, String> _cartNotes = {};

  // Đơn hàng đang phục vụ của bàn
  GuestOrderData? _activeOrder;

  int _diningTabIndex = 0; // 0: Thực đơn gọi món, 1: Bữa ăn & Thanh toán
  bool _isLoadingTable = true;
  bool _isLoadingMenu = true;
  bool _isSubmittingOrder = false;
  bool _isPaying = false;
  Timer? _pollingTimer;

  @override
  void initState() {
    super.initState();
    _fetchInitialData();
    _startPolling();
  }

  @override
  void dispose() {
    _pollingTimer?.cancel();
    _searchController.dispose();
    super.dispose();
  }

  void _startPolling() {
    _pollingTimer?.cancel();
    _pollingTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (mounted) {
        _pollTableStatus();
      }
    });
  }

  Future<void> _fetchInitialData() async {
    await Future.wait([
      _pollTableStatus(),
      _fetchMenu(),
    ]);
  }

  Future<void> _pollTableStatus() async {
    final res = await _remote.getMyTable();
    if (!mounted) return;

    if (res is Success<ModelTable> && res.value.data != null && res.value.data!.isNotEmpty) {
      final updatedTable = res.value.data!.first;
      final oldStatus = _table?.status;
      final newStatus = updatedTable.status;

      setState(() {
        _table = updatedTable;
        _isLoadingTable = false;
      });

      // Nếu trạng thái bàn thay đổi từ available sang occupied, tải lại menu và active order
      if (oldStatus != newStatus || newStatus == 'occupied') {
        _fetchActiveOrder();
      }
    } else {
      setState(() {
        _isLoadingTable = false;
      });
    }
  }

  Future<void> _fetchActiveOrder() async {
    final tableId = _table?.tableId;
    if (tableId == null || tableId.isEmpty) return;

    final res = await _remote.getActiveOrder(tableId);
    if (!mounted) return;

    if (res is Success<ModelGuestOrder> && res.value.data != null) {
      setState(() {
        _activeOrder = res.value.data;
      });
    } else {
      setState(() {
        _activeOrder = null;
      });
    }
  }

  Future<void> _fetchMenu() async {
    setState(() => _isLoadingMenu = true);

    final res = await _remote.getMenu();
    if (!mounted) return;

    if (res is Success<ModelMenuResponse> && res.value.data?.items != null) {
      final items = res.value.data!.items!;
      final categorySet = <String>{'Tất cả'};
      for (final it in items) {
        if (it.category != null && it.category!.trim().isNotEmpty) {
          categorySet.add(it.category!.trim());
        }
      }

      setState(() {
        _allMenuItems = items;
        _categories = categorySet.toList();
        _isLoadingMenu = false;
      });
    } else {
      setState(() => _isLoadingMenu = false);
    }
  }

  String _formatMoney(num? amount) {
    if (amount == null || amount <= 0) return '0 ₫';
    final parts = amount.toInt().toString().replaceAllMapped(
          RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
          (Match m) => '${m[1]}.',
        );
    return '$parts ₫';
  }

  String _formatTime(String? timeStr) {
    if (timeStr == null || timeStr.isEmpty) return '--:--';
    try {
      final dt = DateTime.parse(timeStr).toLocal();
      final h = dt.hour.toString().padLeft(2, '0');
      final m = dt.minute.toString().padLeft(2, '0');
      return '$h:$m';
    } catch (_) {
      return '--:--';
    }
  }

  int get _cartTotalCount => _cart.values.fold(0, (sum, q) => sum + q);

  num get _cartTotalAmount {
    num total = 0;
    _cart.forEach((menuId, qty) {
      final item = _allMenuItems.firstWhere(
        (m) => m.idMenu == menuId,
        orElse: () => MenuItemData(),
      );
      final price = (item.discountPrice != null && item.discountPrice! > 0)
          ? item.discountPrice!
          : (item.price ?? 0);
      total += price * qty;
    });
    return total;
  }

  void _updateCartItem(String menuId, int delta) {
    setState(() {
      final current = _cart[menuId] ?? 0;
      final next = current + delta;
      if (next <= 0) {
        _cart.remove(menuId);
        _cartNotes.remove(menuId);
      } else {
        _cart[menuId] = next;
      }
    });
  }

  Future<void> _submitOrder() async {
    final tableId = _table?.tableId;
    if (tableId == null || tableId.isEmpty) {
      errorSnackBar('Không tìm thấy thông tin bàn ăn!');
      return;
    }

    if (_cart.isEmpty) {
      errorSnackBar('Vui lòng chọn ít nhất 1 món ăn trước khi gọi món.');
      return;
    }

    setState(() => _isSubmittingOrder = true);

    final itemsPayload = _cart.entries.map((e) {
      return {
        'menuId': e.key,
        'quantity': e.value,
        if (_cartNotes[e.key] != null && _cartNotes[e.key]!.isNotEmpty)
          'note': _cartNotes[e.key],
      };
    }).toList();

    final res = await _remote.createOrAppendOrder(
      tableId: tableId,
      items: itemsPayload,
    );

    if (!mounted) return;
    setState(() => _isSubmittingOrder = false);

    if (res is Success<ModelGuestOrder>) {
      setState(() {
        _cart.clear();
        _cartNotes.clear();
      });
      successSnackBar('Gọi món thành công! Đơn đã được chuyển tới bếp.');
      await _fetchActiveOrder();
      _pollTableStatus();
    } else if (res is Failure<ModelGuestOrder>) {
      errorSnackBar(res.message.isNotEmpty ? res.message : 'Không thể gửi đơn gọi món, vui lòng thử lại.');
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoadingTable) {
      return Scaffold(
        backgroundColor: context.background,
        body: const Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    // Kiểm tra trạng thái bàn:
    // Nếu bàn chưa có khách (status != 'occupied' hoặc customerName == null) -> MÀN HÌNH CHỜ
    final isOccupied = _table?.status == 'occupied' &&
        _table?.customerName != null &&
        _table!.customerName!.trim().isNotEmpty;

    if (!isOccupied) {
      return _buildStandbyView();
    }

    return _buildDiningView();
  }

  // ===========================================================================
  // 1. MÀN HÌNH CHỜ (STANDBY SCREEN)
  // ===========================================================================
  Widget _buildStandbyView() {
    final tableNumber = _table?.tableNumber ?? 1;
    final branchName = _table?.branchName ?? 'Nhà hàng LamSu';

    return Scaffold(
      backgroundColor: const Color(0xFF0F172A), // Dark elegant slate
      body: Stack(
        children: [
          // Background graphic
          Positioned(
            top: -100,
            right: -100,
            child: Container(
              width: 320,
              height: 320,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: context.primary.withValues(alpha: 0.15),
              ),
            ),
          ),
          Positioned(
            bottom: -80,
            left: -80,
            child: Container(
              width: 260,
              height: 260,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: const Color(0xFF10B981).withValues(alpha: 0.1),
              ),
            ),
          ),

          SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  // Top Row: Brand & Logout
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: context.primary.withValues(alpha: 0.2),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Icon(
                              Icons.restaurant_rounded,
                              color: context.primary,
                              size: 24,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'LAMSU RESTAURANT',
                                style: context.textNormal.bold
                                    .setColor(Colors.white)
                                    .setSize(16),
                              ),
                              Text(
                                branchName,
                                style: context.textSmall
                                    .setColor(Colors.white70)
                                    .setSize(12),
                              ),
                            ],
                          ),
                        ],
                      ),
                      IconButton(
                        onPressed: _showLogoutConfirmDialog,
                        icon: const Icon(
                          Icons.power_settings_new_rounded,
                          color: Colors.white54,
                          size: 22,
                        ),
                        tooltip: 'Đăng xuất thiết bị',
                      ),
                    ],
                  ),

                  // Center Content: Standby Banner
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 130,
                        height: 130,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: context.primary.withValues(alpha: 0.12),
                          border: Border.all(
                            color: context.primary.withValues(alpha: 0.4),
                            width: 2,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: context.primary.withValues(alpha: 0.25),
                              blurRadius: 30,
                              spreadRadius: 4,
                            ),
                          ],
                        ),
                        child: Center(
                          child: Icon(
                            Icons.table_restaurant_rounded,
                            size: 64,
                            color: context.primary,
                          ),
                        ),
                      ),
                      const SizedBox(height: 28),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.08),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: Colors.white24),
                        ),
                        child: Text(
                          'BÀN SỐ $tableNumber',
                          style: context.textNormal.bold
                              .setColor(Colors.white)
                              .setSize(18),
                        ),
                      ),
                      const SizedBox(height: 20),
                      Text(
                        'Kính Chào Quý Khách!',
                        style: context.textBig.bold
                            .setColor(Colors.white)
                            .setSize(26),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        'Vui lòng liên hệ nhân viên hoặc đợi quản lý tại quầy xếp bàn\nđể bắt đầu bữa ăn và gọi món.',
                        textAlign: TextAlign.center,
                        style: context.textSmall
                            .setColor(Colors.white70)
                            .setSize(14),
                      ),
                      const SizedBox(height: 28),
                      OutlinedButton.icon(
                        onPressed: () {
                          _pollTableStatus();
                          successSnackBar('Đang cập nhật trạng thái bàn...');
                        },
                        icon: const Icon(Icons.sync_rounded, size: 18, color: Colors.white70),
                        label: const Text('Kiểm tra ngay', style: TextStyle(color: Colors.white)),
                        style: OutlinedButton.styleFrom(
                          side: const BorderSide(color: Colors.white30),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                          ),
                          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                        ),
                      ),
                    ],
                  ),

                  // Bottom info
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: Color(0xFF10B981),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          'Bàn sẵn sàng nhận khách • Tự động kích hoạt khi có khách vào bàn',
                          style: context.textSmall
                              .setColor(Colors.white54)
                              .setSize(11.5),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 2. MÀN HÌNH ĐẶT MÓN & DÙNG BỮA (DINING SCREEN) - 2 CHẾ ĐỘ RÕ RÀNG
  // ===========================================================================
  Widget _buildDiningView() {
    final customerName = _table?.customerName ?? 'Quý khách';
    final tableNumber = _table?.tableNumber ?? 1;
    final customerCount = _table?.customerCount ?? 2;
    final checkInTime = _table?.customerCheckInTime;

    final filteredItems = _allMenuItems.where((item) {
      final matchCategory = _selectedCategory == 'Tất cả' ||
          (item.category != null && item.category!.trim() == _selectedCategory);
      final matchSearch = _searchQuery.isEmpty ||
          (item.name?.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false) ||
          (item.description?.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false);
      return matchCategory && matchSearch;
    }).toList();

    final orderItemCount = _activeOrder?.items.length ?? 0;
    final activeOrderTotal = _activeOrder?.finalAmount ?? 0;

    return Scaffold(
      backgroundColor: context.background,
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(74),
        child: Container(
          color: context.surface,
          child: SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          'Xin chào, $customerName! 👋',
                          style: context.textNormal.bold
                              .setColor(context.primary)
                              .setSize(18),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 3),
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(
                                color: context.primary.withValues(alpha: 0.1),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                'Bàn $tableNumber',
                                style: context.textSmall.bold
                                    .setColor(context.primary)
                                    .setSize(11),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              '$customerCount người • Vào bàn: ${_formatTime(checkInTime)}',
                              style: context.textSmall
                                  .setColor(context.hint)
                                  .setSize(12),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),

                  // Nút chuyển đổi nhanh giữa 2 màn hình
                  InkWell(
                    onTap: () {
                      setState(() {
                        _diningTabIndex = _diningTabIndex == 0 ? 1 : 0;
                      });
                    },
                    borderRadius: BorderRadius.circular(14),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      decoration: BoxDecoration(
                        color: _diningTabIndex == 1
                            ? context.primary
                            : context.primary.withValues(alpha: 0.08),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: context.primary.withValues(alpha: 0.3),
                        ),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            _diningTabIndex == 0 ? Icons.receipt_long_rounded : Icons.restaurant_menu_rounded,
                            size: 19,
                            color: _diningTabIndex == 1 ? Colors.white : context.primary,
                          ),
                          const SizedBox(width: 8),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                _diningTabIndex == 0 ? 'Bữa ăn ($orderItemCount)' : 'Gọi thêm món',
                                style: context.textSmall.bold
                                    .setColor(_diningTabIndex == 1 ? Colors.white : context.primary)
                                    .setSize(12),
                              ),
                              Text(
                                _formatMoney(activeOrderTotal),
                                style: context.textSmall.semiBold
                                    .setColor(_diningTabIndex == 1 ? Colors.white70 : context.text)
                                    .setSize(11),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(width: 6),
                  IconButton(
                    onPressed: _showLogoutConfirmDialog,
                    icon: Icon(Icons.power_settings_new_rounded, color: context.error, size: 22),
                    tooltip: 'Đăng xuất thiết bị',
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
      body: _diningTabIndex == 0
          ? _buildOrderMenuTab(filteredItems)
          : _buildBillAndPaymentTab(tableNumber, customerName),
      bottomNavigationBar: _buildDiningBottomBar(orderItemCount),
    );
  }

  // ===========================================================================
  // MÀN HÌNH 1: THỰC ĐƠN GỌI MÓN (MENU ORDER TAB)
  // ===========================================================================
  Widget _buildOrderMenuTab(List<MenuItemData> filteredItems) {
    return Stack(
      children: [
        Column(
          children: [
            // 1. Ô tìm kiếm
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
              child: TextField(
                controller: _searchController,
                onChanged: (val) => setState(() => _searchQuery = val.trim()),
                decoration: InputDecoration(
                  hintText: 'Tìm kiếm món ăn, đồ uống...',
                  hintStyle: context.textSmall.setColor(context.hint).setSize(13),
                  prefixIcon: Icon(Icons.search_rounded, size: 20, color: context.hint),
                  suffixIcon: _searchQuery.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear_rounded, size: 18),
                          onPressed: () {
                            _searchController.clear();
                            setState(() => _searchQuery = '');
                          },
                        )
                      : null,
                  filled: true,
                  fillColor: context.surface,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
            ),

            // 2. Danh mục món ăn
            SizedBox(
              height: 40,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _categories.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (context, idx) {
                  final cat = _categories[idx];
                  final isSelected = _selectedCategory == cat;
                  return InkWell(
                    onTap: () => setState(() => _selectedCategory = cat),
                    borderRadius: BorderRadius.circular(20),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(
                        color: isSelected ? context.primary : context.surface,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: isSelected ? context.boxShadow : null,
                      ),
                      child: Center(
                        child: Text(
                          cat,
                          style: context.textSmall.bold
                              .setColor(isSelected ? Colors.white : context.text)
                              .setSize(12.5),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 10),

            // 3. Danh sách món ăn
            Expanded(
              child: _isLoadingMenu
                  ? const Center(child: CircularProgressIndicator())
                  : filteredItems.isEmpty
                      ? Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.no_meals_rounded, size: 48, color: context.hint),
                              const SizedBox(height: 12),
                              Text(
                                'Không tìm thấy món ăn nào',
                                style: context.textNormal.semiBold.setColor(context.hint),
                              ),
                            ],
                          ),
                        )
                      : GridView.builder(
                          padding: EdgeInsets.fromLTRB(16, 6, 16, _cartTotalCount > 0 ? 90 : 20),
                          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            childAspectRatio: 0.72,
                            crossAxisSpacing: 12,
                            mainAxisSpacing: 12,
                          ),
                          itemCount: filteredItems.length,
                          itemBuilder: (context, index) {
                            final item = filteredItems[index];
                            return _buildMenuItemCard(item);
                          },
                        ),
            ),
          ],
        ),

        // 4. Thanh giỏ món tạm chọn nổi ở đáy (Floating Cart Island)
        if (_cartTotalCount > 0)
          Positioned(
            left: 16,
            right: 16,
            bottom: 12,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: context.surface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: context.primary.withValues(alpha: 0.35),
                  width: 1.5,
                ),
                boxShadow: context.boxShadow,
              ),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: context.primary.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(
                      Icons.restaurant_rounded,
                      color: context.primary,
                      size: 22,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Đã chọn $_cartTotalCount món mới',
                          style: context.textSmall.bold.setSize(13),
                        ),
                        Text(
                          _formatMoney(_cartTotalAmount),
                          style: context.textNormal.bold
                              .setColor(context.primary)
                              .setSize(15),
                        ),
                      ],
                    ),
                  ),
                  ElevatedButton.icon(
                    onPressed: _isSubmittingOrder ? null : _submitOrder,
                    icon: _isSubmittingOrder
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : const Icon(Icons.send_rounded, size: 18, color: Colors.white),
                    label: Text(
                      _isSubmittingOrder ? 'Đang gửi...' : 'Gọi món ngay',
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: context.primary,
                      minimumSize: const Size(0, 44),
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }

  // ===========================================================================
  // MÀN HÌNH 2: TỔNG HỢP BỮA ĂN & THANH TOÁN QR (BILL & PAYMENT TAB)
  // ===========================================================================
  Widget _buildBillAndPaymentTab(int tableNumber, String customerName) {
    final items = _activeOrder?.items ?? [];
    final totalAmount = _activeOrder?.totalAmount ?? 0;
    final discountAmount = _activeOrder?.discountAmount ?? 0;
    final finalAmount = _activeOrder?.finalAmount ?? 0;
    final orderId = _activeOrder?.idOrder;

    final encodedAddInfo = Uri.encodeComponent('BAN $tableNumber $customerName');
    final qrUrl =
        'https://img.vietqr.io/image/MB-0987654321-compact2.png?amount=${finalAmount.toInt()}&addInfo=$encodedAddInfo&accountName=NHA%20HANG%20LAMSU';

    if (items.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: context.primary.withValues(alpha: 0.1),
                ),
                child: Icon(Icons.receipt_long_outlined, size: 60, color: context.primary),
              ),
              const SizedBox(height: 16),
              Text(
                'Bữa ăn chưa có món nào',
                style: context.textNormal.bold.setSize(18),
              ),
              const SizedBox(height: 8),
              Text(
                'Hãy chuyển sang tab "Gọi món ăn" để chọn món cho bàn của bạn.',
                textAlign: TextAlign.center,
                style: context.textSmall.setColor(context.hint).setSize(14),
              ),
              const SizedBox(height: 20),
              ElevatedButton.icon(
                onPressed: () => setState(() => _diningTabIndex = 0),
                icon: const Icon(Icons.restaurant_menu_rounded, color: Colors.white),
                label: const Text('Xem thực đơn gọi món',
                    style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                style: ElevatedButton.styleFrom(
                  backgroundColor: context.primary,
                  minimumSize: const Size(0, 44),
                  padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
              ),
            ],
          ),
        ),
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 1. Thẻ tiêu đề đơn hàng
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius: BorderRadius.circular(18),
              boxShadow: context.boxShadow,
            ),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: context.primary.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(Icons.receipt_rounded, color: context.primary, size: 24),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Bàn $tableNumber • $customerName',
                        style: context.textNormal.bold.setSize(16),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        _activeOrder?.orderCode != null
                            ? 'Mã đơn: ${_activeOrder!.orderCode}'
                            : 'Đang phục vụ',
                        style: context.textSmall.setColor(context.hint).setSize(12),
                      ),
                    ],
                  ),
                ),
                OutlinedButton.icon(
                  onPressed: () => setState(() => _diningTabIndex = 0),
                  icon: const Icon(Icons.add_rounded, size: 16),
                  label: const Text('Gọi thêm món',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: context.primary,
                    side: BorderSide(color: context.primary.withValues(alpha: 0.4)),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 2. Danh sách món ăn đã gọi (cộng dồn các lần gọi)
          Text('Danh sách món đã gọi (${items.length} món)',
              style: context.textNormal.bold.setSize(15)),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius: BorderRadius.circular(18),
              boxShadow: context.boxShadow,
            ),
            child: ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: items.length,
              separatorBuilder: (_, _) => const Divider(height: 16),
              itemBuilder: (context, idx) {
                final item = items[idx];
                final subtotal = (item.price ?? 0) * item.quantity;

                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: context.primary.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        '${item.quantity}x',
                        style: context.textSmall.bold.setColor(context.primary).setSize(12),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(item.name ?? 'Món ăn', style: context.textSmall.bold.setSize(13.5)),
                          if (item.note != null && item.note!.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(top: 2),
                              child: Text('Ghi chú: ${item.note}',
                                  style: context.textSmall.italic
                                      .setColor(context.hint)
                                      .setSize(11.5)),
                            ),
                          const SizedBox(height: 4),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: item.statusColor.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              item.statusDisplay,
                              style: TextStyle(
                                  color: item.statusColor,
                                  fontSize: 10.5,
                                  fontWeight: FontWeight.bold),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Text(_formatMoney(subtotal), style: context.textSmall.bold.setSize(13)),
                  ],
                );
              },
            ),
          ),
          const SizedBox(height: 16),

          // 3. Tóm tắt chi phí
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius: BorderRadius.circular(18),
              boxShadow: context.boxShadow,
            ),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Tạm tính:', style: context.textSmall.setColor(context.hint).setSize(13)),
                    Text(_formatMoney(totalAmount), style: context.textSmall.bold.setSize(13)),
                  ],
                ),
                if (discountAmount > 0) ...[
                  const SizedBox(height: 6),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Giảm giá:',
                          style: context.textSmall.setColor(context.hint).setSize(13)),
                      Text('-${_formatMoney(discountAmount)}',
                          style: context.textSmall.bold.setColor(context.error).setSize(13)),
                    ],
                  ),
                ],
                const SizedBox(height: 8),
                Divider(color: context.divider.withValues(alpha: 0.5)),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Tổng thanh toán:', style: context.textNormal.bold.setSize(16)),
                    Text(_formatMoney(finalAmount),
                        style: context.textBig.bold.setColor(context.primary).setSize(19)),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          // 4. Khối VietQR thanh toán
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: context.surface,
              borderRadius: BorderRadius.circular(18),
              boxShadow: context.boxShadow,
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    const Icon(Icons.qr_code_2_rounded, size: 24, color: Color(0xFF10B981)),
                    const SizedBox(width: 8),
                    Text('Quét mã QR thanh toán nhanh',
                        style: context.textNormal.bold.setSize(15)),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  'Quét mã qua App Ngân hàng bất kỳ hoặc Ví điện tử',
                  style: context.textSmall.setColor(context.hint).setSize(12),
                ),
                const SizedBox(height: 14),
                Center(
                  child: Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: context.divider.withValues(alpha: 0.5)),
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(10),
                      child: Image.network(
                        qrUrl,
                        width: 220,
                        height: 220,
                        fit: BoxFit.contain,
                        errorBuilder: (_, _, _) => Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.qr_code_2_rounded, size: 60, color: Colors.black87),
                              const SizedBox(height: 6),
                              Text('MB Bank: 0987654321',
                                  style: context.textSmall.bold.setColor(Colors.black87)),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: context.field,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Ngân hàng:', style: context.textSmall.setColor(context.hint)),
                          const Text('MB Bank - 0987654321',
                              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Chủ tài khoản:', style: context.textSmall.setColor(context.hint)),
                          const Text('NHA HANG LAMSU',
                              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('Nội dung CK:', style: context.textSmall.setColor(context.hint)),
                          Text('BAN $tableNumber $customerName',
                              style: context.textSmall.bold.setColor(context.primary)),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _isPaying || orderId == null
                        ? null
                        : () async {
                            setState(() => _isPaying = true);
                            final res = await _remote.payOrder(orderId);
                            setState(() => _isPaying = false);

                            if (res is Success) {
                              _showPaymentSuccessDialog(customerName);
                            } else if (res is Failure) {
                              errorSnackBar(res.message.isNotEmpty
                                  ? res.message
                                  : 'Thanh toán thất bại, vui lòng thử lại.');
                            }
                          },
                    icon: _isPaying
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : const Icon(Icons.check_circle_outline_rounded, color: Colors.white),
                    label: Text(_isPaying ? 'Đang xác nhận...' : 'Xác nhận đã thanh toán',
                        style: const TextStyle(
                            color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15)),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // THANH ĐIỀU HƯỚNG 2 CHẾ ĐỘ DƯỚI CÙNG (DINING BOTTOM BAR)
  // ===========================================================================
  Widget _buildDiningBottomBar(int orderItemCount) {
    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
        boxShadow: context.boxShadowTop,
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: Row(
            children: [
              Expanded(
                child: InkWell(
                  onTap: () => setState(() => _diningTabIndex = 0),
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    decoration: BoxDecoration(
                      color: _diningTabIndex == 0
                          ? context.primary.withValues(alpha: 0.12)
                          : Colors.transparent,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.restaurant_menu_rounded,
                          color: _diningTabIndex == 0 ? context.primary : context.hint,
                          size: 20,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '1. Gọi món ăn',
                          style: context.textNormal.bold
                              .setColor(_diningTabIndex == 0 ? context.primary : context.hint)
                              .setSize(14),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: InkWell(
                  onTap: () => setState(() => _diningTabIndex = 1),
                  borderRadius: BorderRadius.circular(14),
                  child: Container(
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    decoration: BoxDecoration(
                      color: _diningTabIndex == 1
                          ? context.primary.withValues(alpha: 0.12)
                          : Colors.transparent,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Badge(
                          isLabelVisible: orderItemCount > 0,
                          label: Text('$orderItemCount'),
                          backgroundColor: context.primary,
                          child: Icon(
                            Icons.receipt_long_rounded,
                            color: _diningTabIndex == 1 ? context.primary : context.hint,
                            size: 20,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '2. Bữa ăn & Thanh toán',
                          style: context.textNormal.bold
                              .setColor(_diningTabIndex == 1 ? context.primary : context.hint)
                              .setSize(14),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ===========================================================================
  // 3. THẺ MÓN ĂN (MENU ITEM CARD)
  // ===========================================================================
  Widget _buildMenuItemCard(MenuItemData item) {
    final menuId = item.idMenu ?? '';
    final countInCart = _cart[menuId] ?? 0;
    final price = item.price ?? 0;
    final discountPrice = item.discountPrice;
    final hasDiscount = discountPrice != null && discountPrice > 0 && discountPrice < price;
    final finalPrice = hasDiscount ? discountPrice : price;

    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: context.boxShadow,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Ảnh món
          Expanded(
            flex: 5,
            child: ClipRRect(
              borderRadius: const BorderRadius.vertical(top: Radius.circular(18)),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  item.imageUrl != null && item.imageUrl!.isNotEmpty
                      ? Image.network(
                          MyK.resolveUrl(item.imageUrl!),
                          fit: BoxFit.cover,
                          errorBuilder: (_, _, _) => _buildPlaceholderImage(),
                        )
                      : _buildPlaceholderImage(),
                  if (item.isFeatured == true)
                    Positioned(
                      top: 8,
                      left: 8,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF59E0B),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Text(
                          'Bán chạy',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),

          // Chi tiết món
          Expanded(
            flex: 5,
            child: Padding(
              padding: const EdgeInsets.all(10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item.name ?? 'Món ăn',
                        style: context.textSmall.bold.setSize(13.5),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Row(
                        children: [
                          Text(
                            _formatMoney(finalPrice),
                            style: context.textSmall.bold
                                .setColor(context.primary)
                                .setSize(13),
                          ),
                          if (hasDiscount) ...[
                            const SizedBox(width: 6),
                            Text(
                              _formatMoney(price),
                              style: context.textSmall
                                  .setColor(context.hint)
                                  .setSize(10.5)
                                  .copyWith(decoration: TextDecoration.lineThrough),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),

                  // Nút thêm món / số lượng
                  countInCart == 0
                      ? SizedBox(
                          width: double.infinity,
                          child: OutlinedButton.icon(
                            onPressed: () => _updateCartItem(menuId, 1),
                            icon: const Icon(Icons.add_rounded, size: 16),
                            label: const Text('Chọn món'),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: context.primary,
                              side: BorderSide(color: context.primary.withValues(alpha: 0.5)),
                              padding: const EdgeInsets.symmetric(vertical: 6),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(10),
                              ),
                            ),
                          ),
                        )
                      : Container(
                          decoration: BoxDecoration(
                            color: context.primary.withValues(alpha: 0.1),
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              IconButton(
                                visualDensity: VisualDensity.compact,
                                padding: EdgeInsets.zero,
                                onPressed: () => _updateCartItem(menuId, -1),
                                icon: Icon(Icons.remove_rounded, size: 18, color: context.primary),
                              ),
                              Text(
                                '$countInCart',
                                style: context.textSmall.bold
                                    .setColor(context.primary)
                                    .setSize(13.5),
                              ),
                              IconButton(
                                visualDensity: VisualDensity.compact,
                                padding: EdgeInsets.zero,
                                onPressed: () => _updateCartItem(menuId, 1),
                                icon: Icon(Icons.add_rounded, size: 18, color: context.primary),
                              ),
                            ],
                          ),
                        ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPlaceholderImage() {
    return Container(
      color: context.primary.withValues(alpha: 0.08),
      child: Center(
        child: Icon(
          Icons.fastfood_rounded,
          size: 36,
          color: context.primary.withValues(alpha: 0.3),
        ),
      ),
    );
  }

  // ===========================================================================
  // 4. POPUP CẢM ƠN VÀ TỰ ĐỘNG VỀ MÀN HÌNH CHỜ
  // ===========================================================================
  void _showPaymentSuccessDialog(String customerName) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) {
        return AlertDialog(
          backgroundColor: context.surface,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const SizedBox(height: 10),
              Container(
                width: 70,
                height: 70,
                decoration: const BoxDecoration(
                  shape: BoxShape.circle,
                  color: Color(0xFF10B981),
                ),
                child: const Icon(
                  Icons.check_rounded,
                  color: Colors.white,
                  size: 40,
                ),
              ),
              const SizedBox(height: 18),
              Text(
                'Thanh toán thành công!',
                style: context.textNormal.bold.setSize(18),
              ),
              const SizedBox(height: 8),
              Text(
                'Cảm ơn Quý khách $customerName đã dùng bữa tại LamSu.\nChúc Quý khách một ngày tuyệt vời!',
                textAlign: TextAlign.center,
                style: context.textSmall.setColor(context.hint).setSize(13),
              ),
              const SizedBox(height: 20),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.pop(ctx);
                    setState(() {
                      _activeOrder = null;
                      _cart.clear();
                      _cartNotes.clear();
                      _diningTabIndex = 0;
                    });
                    _pollTableStatus(); // Cập nhật lại trạng thái bàn (sẽ về available -> màn hình chờ)
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: context.primary,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                    padding: const EdgeInsets.symmetric(vertical: 12),
                  ),
                  child: const Text(
                    'Hoàn tất',
                    style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  // ===========================================================================
  // 7. XÁC NHẬN ĐĂNG XUẤT THIẾT BỊ
  // ===========================================================================
  void _showLogoutConfirmDialog() {
    showDialog(
      context: context,
      builder: (ctx) {
        return AlertDialog(
          backgroundColor: context.surface,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
          title: const Text('Đăng xuất thiết bị?'),
          content: const Text(
            'Bạn có chắc chắn muốn đăng xuất tài khoản Tablet này khỏi bàn ăn không?',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Hủy'),
            ),
            ElevatedButton(
              onPressed: () async {
                Navigator.of(ctx).pop();
                await Storage.removeSecure(MyK.kTokenStorage);
                await Storage.removeSecure(MyK.kRefreshTokenStorage);
                await RoleManager.setCurrentRole('');
                pushNamedAndRemoveAll(AppRouter.login);
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: context.error,
                minimumSize: const Size(0, 40),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              ),
              child: const Text('Đăng xuất', style: TextStyle(color: Colors.white)),
            ),
          ],
        );
      },
    );
  }
}
