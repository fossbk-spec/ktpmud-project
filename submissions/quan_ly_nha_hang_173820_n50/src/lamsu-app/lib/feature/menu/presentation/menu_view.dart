import 'dart:convert';
import 'dart:typed_data';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/common/image_isolate_service.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/menu/domain/entities/menu_entity.dart';
import 'package:lamsu_app/feature/menu/presentation/menu_bloc.dart';
import 'package:lamsu_app/feature/menu/presentation/menu_state.dart';
import 'package:lamsu_app/res/my_k.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_button.dart';
import 'package:lamsu_app/widget/lamsu_search_input.dart';

@RegisterLayout(AppRouter.menu)
class MenuView extends BaseView {
  const MenuView({super.key, super.args});

  @override
  State<MenuView> createState() => _MenuItemViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<MenuBloc>(),
        child: MenuView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _MenuItemViewState extends BaseViewState<MenuView, MenuBloc, MenuState> {
  @override
  bool get enableListenBuilderError => false;

  @override
  bool get enableListenBuilderLoading => false;

  String _formatMoney(num? amount) {
    if (amount == null) return '0 ₫';
    final parts = amount.toInt().toString().replaceAllMapped(
          RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
          (Match m) => '${m[1]}.',
        );
    return '$parts ₫';
  }

  @override
  Widget buildSuccessView() {
    final items = state.items;
    final totalCount = items.length;
    final availableCount = items.where((i) => i.isAvailable).length;
    final unavailableCount = totalCount - availableCount;

    return Scaffold(
      backgroundColor: context.background,
      appBar: LamsuAppbar(
        title: 'Quản lý Thực đơn',
        subtitle: 'Món ăn, giá bán & tình trạng phục vụ',
        actions: [
          IconButton(
            onPressed: () => _showAddMenuModal(context),
            icon: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: context.primary.op(0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.add_rounded,
                size: 22,
                color: context.primary,
              ),
            ),
            tooltip: 'Thêm món ăn mới',
          ),
        ],
      ),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            CoreAppBarListIntermediateSpace(),
            LamsuSearchInput(
              controller: bloc.searchController,
              hintText: 'Tìm món ăn theo tên, nguyên liệu, phân loại...',
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 8),
              onChanged: (val) => emitEvent(SearchMenuEvent(val)),
              onClear: () => emitEvent(const SearchMenuEvent('')),
            ),
            _buildCategoryTabs(),
            const SizedBox(height: 6),
            _buildAvailabilityFilterChips(totalCount, availableCount, unavailableCount),
            const SizedBox(height: 10),
            Expanded(
              child: WidgetListView(
                enablePullWidgetAppBar: true,
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 30),
                onRefresh: () async => emitEvent(const RefreshMenuEvent()),
                children: [
                  _buildSummaryBanner(totalCount, availableCount, unavailableCount),
                  const SizedBox(height: 16),
                  if (items.isEmpty && !state.isLoading)
                    _buildEmptyState(context)
                  else
                    ...items.map((item) => _buildMenuItemCard(context, item)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 1. SUMMARY BANNER (Thống kê món ăn)
  // ===========================================================================
  Widget _buildSummaryBanner(int totalCount, int availableCount, int unavailableCount) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _buildSummaryItem('Tổng món', '$totalCount món', context.primary),
          Container(width: 1, height: 28, color: context.divider),
          _buildSummaryItem('Đang phục vụ', '$availableCount món', const Color(0xFF10B981)),
          Container(width: 1, height: 28, color: context.divider),
          _buildSummaryItem('Hết món', '$unavailableCount món', const Color(0xFFEF4444)),
        ],
      ),
    );
  }

  Widget _buildSummaryItem(String label, String value, Color color) {
    return Column(
      children: [
        Text(
          label,
          style: context.textSmall.setColor(context.hint).setSize(11.5),
        ),
        const SizedBox(height: 3),
        Text(
          value,
          style: context.textNormal.bold.setColor(color).setSize(14),
        ),
      ],
    );
  }

  // ===========================================================================
  // 2. CATEGORY TABS (Phân loại: Lẩu, Món chính, Khai vị, Đồ uống...)
  // ===========================================================================
  Widget _buildCategoryTabs() {
    final categories = state.categories;
    final selectedCategory = state.selectedCategory;

    return SizedBox(
      height: 38,
      child: ListView.separated(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        scrollDirection: Axis.horizontal,
        itemCount: categories.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, idx) {
          final cat = categories[idx];
          final isSelected = cat == selectedCategory;
          final displayName = cat == 'all' ? 'Tất cả danh mục' : cat;

          return InkWell(
            onTap: () => emitEvent(FilterCategoryMenuEvent(cat)),
            borderRadius: BorderRadius.circular(20),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                color: isSelected ? context.primary : context.surface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: isSelected ? context.primary : context.divider.op(0.4),
                  width: 1,
                ),
                boxShadow: isSelected
                    ? [
                        BoxShadow(
                          color: context.primary.op(0.25),
                          blurRadius: 6,
                          offset: const Offset(0, 2),
                        )
                      ]
                    : null,
              ),
              child: Center(
                child: Text(
                  displayName,
                  style: context.textSmall.copyWith(
                    fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
                    color: isSelected ? Colors.white : context.text,
                    fontSize: 12.5,
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  // ===========================================================================
  // 3. AVAILABILITY FILTER CHIPS (Tất cả, Đang mở bán, Tạm ngưng)
  // ===========================================================================
  Widget _buildAvailabilityFilterChips(int total, int available, int unavailable) {
    final current = state.availabilityFilter;
    final filters = [
      {'key': 'all', 'label': 'Tất cả ($total)'},
      {'key': 'available', 'label': 'Đang phục vụ ($available)'},
      {'key': 'unavailable', 'label': 'Tạm hết ($unavailable)'},
    ];

    return SizedBox(
      height: 32,
      child: ListView.separated(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        scrollDirection: Axis.horizontal,
        itemCount: filters.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, idx) {
          final filter = filters[idx];
          final isSelected = filter['key'] == current;

          return InkWell(
            onTap: () => emitEvent(FilterAvailabilityMenuEvent(filter['key'] as String)),
            borderRadius: BorderRadius.circular(16),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: isSelected ? context.primary.op(0.12) : context.surface.op(0.5),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: isSelected ? context.primary : context.divider.op(0.3),
                  width: 1,
                ),
              ),
              child: Center(
                child: Text(
                  filter['label'] as String,
                  style: context.textSmall.copyWith(
                    fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                    color: isSelected ? context.primary : context.hint,
                    fontSize: 11.5,
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  // ===========================================================================
  // 4. MENU ITEM CARD (Card món ăn chuẩn mực với ảnh, giá, toggle, sửa, xóa)
  // ===========================================================================
  Widget _buildMenuItemCard(BuildContext context, MenuItemEntity item) {
    final hasDiscount = item.hasDiscount;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: context.boxShadow,
        border: Border.all(
          color: item.isAvailable ? Colors.transparent : context.divider.op(0.4),
          width: 1,
        ),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Dish Image Thumbnail
                Stack(
                  children: [
                    _buildDishImage(
                      imageUrl: item.imageUrl,
                      width: 88,
                      height: 88,
                      radius: 12,
                    ),
                    if (item.isFeatured)
                      Positioned(
                        top: 4,
                        left: 4,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: const Color(0xFFF59E0B),
                            borderRadius: BorderRadius.circular(8),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.op(0.2),
                                blurRadius: 4,
                              ),
                            ],
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.star_rounded, size: 11, color: Colors.white),
                              SizedBox(width: 2),
                              Text(
                                'Nổi bật',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 9.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(width: 12),

                // Dish Info
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Name & Category Tag
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Text(
                              item.name ?? 'Chưa đặt tên',
                              style: context.textNormal.bold.setSize(15),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: context.primary.op(0.08),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              item.category ?? 'Món',
                              style: context.textSmall.semiBold
                                  .setColor(context.primary)
                                  .setSize(10.5),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),

                      // Unit & Description
                      if (item.description != null && item.description!.isNotEmpty)
                        Text(
                          item.description!,
                          style: context.textSmall.setColor(context.hint).setSize(12),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      const SizedBox(height: 6),

                      // Price and Unit
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.baseline,
                        textBaseline: TextBaseline.alphabetic,
                        children: [
                          Text(
                            _formatMoney(item.effectivePrice),
                            style: context.textNormal.bold.copyWith(
                              color: hasDiscount ? const Color(0xFFEF4444) : context.primary,
                              fontSize: 15,
                            ),
                          ),
                          if (hasDiscount) ...[
                            const SizedBox(width: 6),
                            Text(
                              _formatMoney(item.price),
                              style: TextStyle(
                                decoration: TextDecoration.lineThrough,
                                color: context.hint,
                                fontSize: 11.5,
                              ),
                            ),
                          ],
                          const SizedBox(width: 6),
                          Text(
                            '/ ${item.unit ?? 'phần'}',
                            style: context.textSmall.setColor(context.hint).setSize(11.5),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Divider
          Divider(height: 1, thickness: 0.6, color: context.divider.op(0.3)),

          // Bottom Bar: Switch Availability + Edit/Delete Buttons
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 6, 8, 6),
            child: Row(
              children: [
                // Availability switch
                Transform.scale(
                  scale: 0.8,
                  alignment: Alignment.centerLeft,
                  child: Switch.adaptive(
                    value: item.isAvailable,
                    activeTrackColor: const Color(0xFF10B981),
                    onChanged: (val) {
                      emitEvent(ToggleMenuStatusEvent(item: item, isAvailable: val));
                    },
                  ),
                ),
                Text(
                  item.isAvailable ? 'Đang phục vụ' : 'Tạm hết món',
                  style: context.textSmall.copyWith(
                    fontWeight: FontWeight.w600,
                    color: item.isAvailable ? const Color(0xFF10B981) : context.hint,
                    fontSize: 12,
                  ),
                ),
                const Spacer(),

                // Edit Button
                IconButton(
                  icon: Icon(
                    Icons.edit_outlined,
                    size: 19,
                    color: context.primary,
                  ),
                  tooltip: 'Chỉnh sửa món',
                  onPressed: () => _showEditMenuModal(context, item),
                  constraints: const BoxConstraints(),
                  padding: const EdgeInsets.all(8),
                ),
                const SizedBox(width: 4),

                // Delete Button
                IconButton(
                  icon: const Icon(
                    Icons.delete_outline_rounded,
                    size: 19,
                    color: Color(0xFFEF4444),
                  ),
                  tooltip: 'Xóa món ăn',
                  onPressed: () => _showDeleteConfirmation(context, item),
                  constraints: const BoxConstraints(),
                  padding: const EdgeInsets.all(8),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildImageFallback({double width = 88, double height = 88, double radius = 12}) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: context.primary.op(0.08),
        borderRadius: BorderRadius.circular(radius),
      ),
      child: Center(
        child: Icon(
          Icons.restaurant_menu_rounded,
          color: context.primary.op(0.5),
          size: width * 0.4,
        ),
      ),
    );
  }

  // ===========================================================================
  // 5. EMPTY STATE
  // ===========================================================================
  Widget _buildEmptyState(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 40),
      child: Center(
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: context.primary.op(0.08),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.restaurant_menu_rounded,
                size: 52,
                color: context.primary.op(0.6),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'Không tìm thấy món ăn nào',
              style: context.textNormal.bold.setSize(16),
            ),
            const SizedBox(height: 6),
            Text(
              'Thử tìm từ khóa khác hoặc thêm món mới vào thực đơn',
              style: context.textSmall.setColor(context.hint),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 20),
            ElevatedButton.icon(
              onPressed: () => _showAddMenuModal(context),
              icon: const Icon(Icons.add, size: 18),
              label: const Text('Thêm món mới ngay'),
              style: ElevatedButton.styleFrom(
                backgroundColor: context.primary,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 6. MODAL THÊM MÓN ĂN MỚI
  // ===========================================================================
  void _showAddMenuModal(BuildContext context) {
    final formKey = GlobalKey<FormState>();
    final nameCtrl = TextEditingController();
    final priceCtrl = TextEditingController();
    final discountPriceCtrl = TextEditingController();
    final unitCtrl = TextEditingController(text: 'phần');
    final descCtrl = TextEditingController();

    ProcessedImageData? pickedImage;
    bool isProcessingImage = false;

    String selectedCategory = state.categories.firstWhere(
      (c) => c != 'all',
      orElse: () => 'Món chính',
    );
    bool isAvailable = true;
    bool isFeatured = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (modalContext) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Container(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
                left: 20,
                right: 20,
                top: 20,
              ),
              constraints: BoxConstraints(
                maxHeight: MediaQuery.of(ctx).size.height * 0.9,
              ),
              decoration: BoxDecoration(
                color: context.surface,
                borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
              ),
              child: SingleChildScrollView(
                child: Form(
                  key: formKey,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Header
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: context.primary.op(0.1),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Icon(Icons.restaurant_menu_rounded, color: context.primary, size: 22),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('Thêm món vào thực đơn', style: context.textNormal.bold.setSize(17)),
                                Text('Thiết lập giá bán & phân loại món ăn', style: context.textSmall.setColor(context.hint)),
                              ],
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.close_rounded),
                            onPressed: () => Navigator.pop(modalContext),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),

                      // Ảnh món ăn từ thiết bị (Tối ưu Isolate)
                      _buildImagePickerBox(
                        context: context,
                        localImage: pickedImage,
                        currentImageUrl: '',
                        isProcessing: isProcessingImage,
                        onPickTap: () => _showImageSourcePicker(
                          context: context,
                          onLoading: (val) => setModalState(() => isProcessingImage = val),
                          onImageProcessed: (data) => setModalState(() => pickedImage = data),
                        ),
                        onRemoveTap: () => setModalState(() => pickedImage = null),
                      ),
                      const SizedBox(height: 16),

                      // Tên món ăn
                      _buildTextField(
                        controller: nameCtrl,
                        label: 'Tên món ăn *',
                        hint: 'VD: Lẩu Bò Nhúng Dấm, Trà Đào Cam Sả...',
                        validator: (val) => (val == null || val.trim().isEmpty) ? 'Vui lòng nhập tên món' : null,
                      ),
                      const SizedBox(height: 14),

                      // Phân loại
                      Text('Danh mục món ăn *', style: context.textSmall.bold),
                      const SizedBox(height: 8),
                      _buildCategorySelector(
                        context: context,
                        selectedCategory: selectedCategory,
                        onSelected: (cat) => setModalState(() => selectedCategory = cat),
                      ),
                      const SizedBox(height: 14),

                      // Giá bán & Đơn vị tính
                      Row(
                        children: [
                          Expanded(
                            flex: 2,
                            child: _buildTextField(
                              controller: priceCtrl,
                              label: 'Giá bán (VND) *',
                              hint: 'VD: 150000',
                              keyboardType: TextInputType.number,
                              validator: (val) {
                                if (val == null || val.trim().isEmpty) return 'Nhập giá bán';
                                if (num.tryParse(val.replaceAll('.', '').trim()) == null) return 'Giá không hợp lệ';
                                return null;
                              },
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            flex: 1,
                            child: _buildTextField(
                              controller: unitCtrl,
                              label: 'Đơn vị tính',
                              hint: 'phần, nồi...',
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),

                      // Giá khuyến mãi
                      _buildTextField(
                        controller: discountPriceCtrl,
                        label: 'Giá ưu đãi (nếu có)',
                        hint: 'VD: 120000 (Để trống nếu không giảm)',
                        keyboardType: TextInputType.number,
                      ),
                      const SizedBox(height: 14),

                      // Mô tả món ăn
                      _buildTextField(
                        controller: descCtrl,
                        label: 'Mô tả món ăn',
                        hint: 'Thành phần, định lượng, ghi chú khi phục vụ...',
                        maxLines: 2,
                      ),
                      const SizedBox(height: 16),

                      // Toggles: Mở bán & Nổi bật
                      Row(
                        children: [
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              decoration: BoxDecoration(
                                color: context.background,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: context.divider.op(0.4)),
                              ),
                              child: Row(
                                children: [
                                  Expanded(
                                    child: Text('Đang mở bán', style: context.textSmall.semiBold),
                                  ),
                                  Switch.adaptive(
                                    value: isAvailable,
                                    activeTrackColor: const Color(0xFF10B981),
                                    onChanged: (val) => setModalState(() => isAvailable = val),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              decoration: BoxDecoration(
                                color: context.background,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: context.divider.op(0.4)),
                              ),
                              child: Row(
                                children: [
                                  Expanded(
                                    child: Text('Món nổi bật', style: context.textSmall.semiBold),
                                  ),
                                  Switch.adaptive(
                                    value: isFeatured,
                                    activeTrackColor: const Color(0xFFF59E0B),
                                    onChanged: (val) => setModalState(() => isFeatured = val),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 24),

                      // Nút Lưu
                      LamsuButton(
                        label: 'Tạo món ăn mới',
                        icon: Icons.check_circle_outline_rounded,
                        height: 52,
                        onTap: () {
                          if (formKey.currentState?.validate() ?? false) {
                            final price = num.tryParse(priceCtrl.text.replaceAll('.', '').trim()) ?? 0;
                            final discountPrice = num.tryParse(discountPriceCtrl.text.replaceAll('.', '').trim());

                            emitEvent(CreateMenuSubmitEvent(
                              name: nameCtrl.text.trim(),
                              price: price,
                              category: selectedCategory,
                              discountPrice: discountPrice,
                              unit: unitCtrl.text.trim().isNotEmpty ? unitCtrl.text.trim() : 'phần',
                              description: descCtrl.text.trim(),
                              imageUrl: pickedImage != null ? null : '',
                              localImage: pickedImage,
                              isAvailable: isAvailable,
                              isFeatured: isFeatured,
                              onSuccess: () {
                                Navigator.pop(modalContext);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('Đã thêm món ăn vào thực đơn thành công!'),
                                    backgroundColor: Color(0xFF10B981),
                                  ),
                                );
                              },
                              onError: (msg) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text('Lỗi: $msg'),
                                    backgroundColor: const Color(0xFFEF4444),
                                  ),
                                );
                              },
                            ));
                          }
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
  // 7. MODAL CHỈNH SỬA MÓN ĂN
  // ===========================================================================
  void _showEditMenuModal(BuildContext context, MenuItemEntity item) {
    final formKey = GlobalKey<FormState>();
    final nameCtrl = TextEditingController(text: item.name);
    final priceCtrl = TextEditingController(text: item.price?.toInt().toString() ?? '');
    final discountPriceCtrl = TextEditingController(
      text: item.discountPrice != null && item.discountPrice! > 0
          ? item.discountPrice!.toInt().toString()
          : '',
    );
    final unitCtrl = TextEditingController(text: item.unit ?? 'phần');
    final descCtrl = TextEditingController(text: item.description ?? '');

    ProcessedImageData? pickedImage;
    bool isProcessingImage = false;
    String currentImageUrl = item.imageUrl ?? '';

    String selectedCategory = item.category ?? 'Món chính';
    bool isAvailable = item.isAvailable;
    bool isFeatured = item.isFeatured;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (modalContext) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Container(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
                left: 20,
                right: 20,
                top: 20,
              ),
              constraints: BoxConstraints(
                maxHeight: MediaQuery.of(ctx).size.height * 0.9,
              ),
              decoration: BoxDecoration(
                color: context.surface,
                borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
              ),
              child: SingleChildScrollView(
                child: Form(
                  key: formKey,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Header
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: context.primary.op(0.1),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Icon(Icons.edit_note_rounded, color: context.primary, size: 22),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('Chỉnh sửa món ăn', style: context.textNormal.bold.setSize(17)),
                                Text('Cập nhật giá bán, trạng thái món', style: context.textSmall.setColor(context.hint)),
                              ],
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.close_rounded),
                            onPressed: () => Navigator.pop(modalContext),
                          ),
                        ],
                      ),
                      const SizedBox(height: 20),

                      // Ảnh món ăn từ thiết bị (Tối ưu Isolate)
                      _buildImagePickerBox(
                        context: context,
                        localImage: pickedImage,
                        currentImageUrl: currentImageUrl,
                        isProcessing: isProcessingImage,
                        onPickTap: () => _showImageSourcePicker(
                          context: context,
                          onLoading: (val) => setModalState(() => isProcessingImage = val),
                          onImageProcessed: (data) => setModalState(() => pickedImage = data),
                        ),
                        onRemoveTap: () => setModalState(() {
                          pickedImage = null;
                          currentImageUrl = '';
                        }),
                      ),
                      const SizedBox(height: 16),

                      // Tên món ăn
                      _buildTextField(
                        controller: nameCtrl,
                        label: 'Tên món ăn *',
                        validator: (val) => (val == null || val.trim().isEmpty) ? 'Vui lòng nhập tên món' : null,
                      ),
                      const SizedBox(height: 14),

                      // Phân loại
                      Text('Danh mục món ăn *', style: context.textSmall.bold),
                      const SizedBox(height: 8),
                      _buildCategorySelector(
                        context: context,
                        selectedCategory: selectedCategory,
                        onSelected: (cat) => setModalState(() => selectedCategory = cat),
                      ),
                      const SizedBox(height: 14),

                      // Giá bán & Đơn vị tính
                      Row(
                        children: [
                          Expanded(
                            flex: 2,
                            child: _buildTextField(
                              controller: priceCtrl,
                              label: 'Giá bán (VND) *',
                              keyboardType: TextInputType.number,
                              validator: (val) {
                                if (val == null || val.trim().isEmpty) return 'Nhập giá bán';
                                if (num.tryParse(val.replaceAll('.', '').trim()) == null) return 'Giá không hợp lệ';
                                return null;
                              },
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            flex: 1,
                            child: _buildTextField(
                              controller: unitCtrl,
                              label: 'Đơn vị tính',
                              hint: 'phần, nồi...',
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),

                      // Giá ưu đãi
                      _buildTextField(
                        controller: discountPriceCtrl,
                        label: 'Giá ưu đãi (nếu có)',
                        keyboardType: TextInputType.number,
                      ),
                      const SizedBox(height: 14),

                      // Mô tả món ăn
                      _buildTextField(
                        controller: descCtrl,
                        label: 'Mô tả món ăn',
                        maxLines: 2,
                      ),
                      const SizedBox(height: 16),

                      // Toggles
                      Row(
                        children: [
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              decoration: BoxDecoration(
                                color: context.background,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: context.divider.op(0.4)),
                              ),
                              child: Row(
                                children: [
                                  Expanded(
                                    child: Text('Đang mở bán', style: context.textSmall.semiBold),
                                  ),
                                  Switch.adaptive(
                                    value: isAvailable,
                                    activeTrackColor: const Color(0xFF10B981),
                                    onChanged: (val) => setModalState(() => isAvailable = val),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              decoration: BoxDecoration(
                                color: context.background,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: context.divider.op(0.4)),
                              ),
                              child: Row(
                                children: [
                                  Expanded(
                                    child: Text('Món nổi bật', style: context.textSmall.semiBold),
                                  ),
                                  Switch.adaptive(
                                    value: isFeatured,
                                    activeTrackColor: const Color(0xFFF59E0B),
                                    onChanged: (val) => setModalState(() => isFeatured = val),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 24),

                      // Nút Cập nhật
                      LamsuButton(
                        label: 'Cập nhật món ăn',
                        icon: Icons.save_outlined,
                        height: 52,
                        onTap: () {
                          if (formKey.currentState?.validate() ?? false) {
                            final price = num.tryParse(priceCtrl.text.replaceAll('.', '').trim()) ?? 0;
                            final discountVal = discountPriceCtrl.text.replaceAll('.', '').trim();
                            final discountPrice = discountVal.isNotEmpty ? num.tryParse(discountVal) : 0;

                            final updateData = <String, dynamic>{
                              'name': nameCtrl.text.trim(),
                              'price': price,
                              'category': selectedCategory,
                              'discountPrice': discountPrice,
                              'unit': unitCtrl.text.trim().isNotEmpty ? unitCtrl.text.trim() : 'phần',
                              'description': descCtrl.text.trim(),
                              if (pickedImage == null) 'imageUrl': currentImageUrl,
                              'isAvailable': isAvailable,
                              'isFeatured': isFeatured,
                            };

                            emitEvent(UpdateMenuSubmitEvent(
                              idMenu: item.idMenu!,
                              data: updateData,
                              localImage: pickedImage,
                              onSuccess: () {
                                Navigator.pop(modalContext);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text('Đã cập nhật món ăn thành công!'),
                                    backgroundColor: Color(0xFF10B981),
                                  ),
                                );
                              },
                              onError: (msg) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text('Lỗi: $msg'),
                                    backgroundColor: const Color(0xFFEF4444),
                                  ),
                                );
                              },
                            ));
                          }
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
  // 8. DIALOG XÁC NHẬN XÓA MÓN ĂN
  // ===========================================================================
  void _showDeleteConfirmation(BuildContext context, MenuItemEntity item) {
    showDialog(
      context: context,
      builder: (dialogCtx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        backgroundColor: context.surface,
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: const Color(0xFFEF4444).op(0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.delete_forever_rounded, color: Color(0xFFEF4444), size: 24),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                'Xác nhận xóa món',
                style: context.textNormal.bold.setSize(16),
              ),
            ),
          ],
        ),
        content: Text(
          'Bạn có chắc chắn muốn xóa món "${item.name}" khỏi thực đơn không? Thao tác này không thể hoàn tác.',
          style: context.textSmall.setColor(context.text).setSize(13),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogCtx),
            child: Text('Hủy', style: TextStyle(color: context.hint)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFFEF4444),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
            ),
            onPressed: () {
              Navigator.pop(dialogCtx);
              emitEvent(DeleteMenuEvent(
                idMenu: item.idMenu!,
                onSuccess: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text('Đã xóa món "${item.name}" khỏi thực đơn'),
                      backgroundColor: const Color(0xFF10B981),
                    ),
                  );
                },
                onError: (msg) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text('Lỗi xóa món: $msg'),
                      backgroundColor: const Color(0xFFEF4444),
                    ),
                  );
                },
              ));
            },
            child: const Text('Xóa món', style: TextStyle(fontWeight: FontWeight.w600)),
          ),
        ],
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    String? hint,
    TextInputType? keyboardType,
    int maxLines = 1,
    Widget? suffixIcon,
    String? Function(String?)? validator,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: context.textSmall.bold),
        const SizedBox(height: 6),
        TextFormField(
          controller: controller,
          keyboardType: keyboardType,
          maxLines: maxLines,
          validator: validator,
          style: context.textNormal.setSize(14),
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: context.textSmall.setColor(context.hint),
            filled: true,
            fillColor: context.background,
            suffixIcon: suffixIcon,
            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider.op(0.4)),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider.op(0.4)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.primary, width: 1.5),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildCategorySelector({
    required BuildContext context,
    required String selectedCategory,
    required ValueChanged<String> onSelected,
  }) {
    final categories = ['Lẩu', 'Món chính', 'Khai vị', 'Đồ uống', 'Tráng miệng'];
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: categories.map((cat) {
        final isSelected = selectedCategory == cat;
        return InkWell(
          onTap: () => onSelected(cat),
          borderRadius: BorderRadius.circular(20),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 180),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(
              color: isSelected ? context.primary : context.background,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: isSelected ? context.primary : context.divider.op(0.4),
                width: 1,
              ),
              boxShadow: isSelected
                  ? [
                      BoxShadow(
                        color: context.primary.op(0.25),
                        blurRadius: 6,
                        offset: const Offset(0, 2),
                      )
                    ]
                  : null,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (isSelected) ...[
                  const Icon(Icons.check_rounded, size: 14, color: Colors.white),
                  const SizedBox(width: 4),
                ],
                Text(
                  cat,
                  style: context.textSmall.copyWith(
                    fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
                    color: isSelected ? Colors.white : context.text.op(0.85),
                    fontSize: 12.5,
                  ),
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }

  // ===========================================================================
  // 9. IMAGE HELPERS (Isolate Picker, Smart Image Renderer, Fallback)
  // ===========================================================================

  Widget _buildDishImage({
    required String? imageUrl,
    Uint8List? localBytes,
    double width = 88,
    double height = 88,
    double radius = 12,
  }) {
    Widget content;
    if (localBytes != null && localBytes.isNotEmpty) {
      content = Image.memory(
        localBytes,
        width: width,
        height: height,
        fit: BoxFit.cover,
        errorBuilder: (_, _, _) => _buildImageFallback(width: width, height: height, radius: radius),
      );
    } else if (imageUrl != null && imageUrl.isNotEmpty) {
      if (imageUrl.startsWith('data:image')) {
        try {
          final base64Content = imageUrl.split(',').last;
          final bytes = base64Decode(base64Content);
          content = Image.memory(
            bytes,
            width: width,
            height: height,
            fit: BoxFit.cover,
            errorBuilder: (_, _, _) => _buildImageFallback(width: width, height: height, radius: radius),
          );
        } catch (_) {
          content = _buildImageFallback(width: width, height: height, radius: radius);
        }
      } else {
        final fullUrl = MyK.resolveUrl(imageUrl);
        content = Image.network(
          fullUrl,
          width: width,
          height: height,
          fit: BoxFit.cover,
          errorBuilder: (_, _, _) => _buildImageFallback(width: width, height: height, radius: radius),
          loadingBuilder: (context, child, loadingProgress) {
            if (loadingProgress == null) return child;
            return Container(
              width: width,
              height: height,
              color: context.divider.op(0.15),
              child: const Center(
                child: SizedBox(
                  width: 20,
                  height: 20,
                  child: CircularProgressIndicator(strokeWidth: 2),
                ),
              ),
            );
          },
        );
      }
    } else {
      content = _buildImageFallback(width: width, height: height, radius: radius);
    }

    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: content,
    );
  }

  Future<void> _showImageSourcePicker({
    required BuildContext context,
    required Function(ProcessedImageData) onImageProcessed,
    required ValueChanged<bool> onLoading,
  }) async {
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (sheetCtx) => Container(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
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
              const SizedBox(height: 16),
              Text(
                'Chọn nguồn ảnh món ăn',
                style: context.textNormal.bold.setSize(16),
              ),
              const SizedBox(height: 6),
              Text(
                'Ảnh được đọc và mã hóa qua Background Isolate giúp máy mượt mà',
                style: context.textSmall.setColor(context.hint).setSize(12),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 18),
              ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: context.primary.op(0.1),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(Icons.camera_alt_rounded, color: context.primary, size: 22),
                ),
                title: Text('Chụp ảnh từ Camera', style: context.textNormal.semiBold),
                subtitle: Text('Chụp trực tiếp món ăn tại nhà hàng', style: context.textSmall.setColor(context.hint)),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                onTap: () => Navigator.pop(sheetCtx, ImageSource.camera),
              ),
              const SizedBox(height: 8),
              ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: const Color(0xFF3B82F6).op(0.1),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.photo_library_rounded, color: Color(0xFF3B82F6), size: 22),
                ),
                title: Text('Chọn từ Thư viện (Gallery)', style: context.textNormal.semiBold),
                subtitle: Text('Chọn ảnh có sẵn trong máy', style: context.textSmall.setColor(context.hint)),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                onTap: () => Navigator.pop(sheetCtx, ImageSource.gallery),
              ),
            ],
          ),
        ),
      ),
    );

    if (source == null) return;

    try {
      final picker = ImagePicker();
      final xFile = await picker.pickImage(
        source: source,
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
      );

      if (xFile != null) {
        onLoading(true);
        final processed = await ImageIsolateService.processXFile(xFile);
        onLoading(false);
        onImageProcessed(processed);
      }
    } catch (e) {
      onLoading(false);
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Lỗi xử lý ảnh: $e'),
            backgroundColor: const Color(0xFFEF4444),
          ),
        );
      }
    }
  }

  Widget _buildImagePickerBox({
    required BuildContext context,
    required ProcessedImageData? localImage,
    required String currentImageUrl,
    required bool isProcessing,
    required VoidCallback onPickTap,
    required VoidCallback onRemoveTap,
  }) {
    final hasImage = localImage != null || currentImageUrl.isNotEmpty;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Hình ảnh món ăn *', style: context.textSmall.bold),
            if (localImage != null)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981).op(0.12),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: const Color(0xFF10B981).op(0.3)),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.bolt_rounded, size: 13, color: Color(0xFF10B981)),
                    const SizedBox(width: 3),
                    Text(
                      'Isolate: ${localImage.readableSize}',
                      style: const TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF10B981),
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
        InkWell(
          onTap: isProcessing ? null : onPickTap,
          borderRadius: BorderRadius.circular(16),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            height: 150,
            width: double.infinity,
            decoration: BoxDecoration(
              color: context.background,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(
                color: hasImage ? context.primary.op(0.5) : context.divider.op(0.4),
                width: hasImage ? 1.5 : 1,
              ),
            ),
            child: isProcessing
                ? const Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(strokeWidth: 2.5),
                        ),
                        SizedBox(height: 10),
                        Text(
                          'Đang xử lý ảnh trong Isolate...',
                          style: TextStyle(fontSize: 12, color: Colors.grey),
                        ),
                      ],
                    ),
                  )
                : hasImage
                    ? Stack(
                        fit: StackFit.expand,
                        children: [
                          _buildDishImage(
                            imageUrl: localImage == null ? currentImageUrl : null,
                            localBytes: localImage?.bytes,
                            width: double.infinity,
                            height: 150,
                            radius: 15,
                          ),
                          Positioned(
                            bottom: 8,
                            right: 8,
                            child: Row(
                              children: [
                                ElevatedButton.icon(
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.black.op(0.7),
                                    foregroundColor: Colors.white,
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                  ),
                                  onPressed: onPickTap,
                                  icon: const Icon(Icons.swap_horiz_rounded, size: 16),
                                  label: const Text('Đổi ảnh', style: TextStyle(fontSize: 12)),
                                ),
                                const SizedBox(width: 6),
                                InkWell(
                                  onTap: onRemoveTap,
                                  borderRadius: BorderRadius.circular(8),
                                  child: Container(
                                    padding: const EdgeInsets.all(7),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFEF4444).op(0.85),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: const Icon(Icons.delete_outline_rounded, color: Colors.white, size: 16),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      )
                    : Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: context.primary.op(0.1),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(Icons.add_photo_alternate_outlined, color: context.primary, size: 28),
                            ),
                            const SizedBox(height: 8),
                            Text(
                              'Nhấn để chọn ảnh từ thiết bị',
                              style: context.textNormal.bold.setSize(13.5),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              'Chụp Camera hoặc chọn từ Thư viện (Tối ưu Isolate)',
                              style: context.textSmall.setColor(context.hint).setSize(11.5),
                            ),
                          ],
                        ),
                      ),
          ),
        ),
      ],
    );
  }
}
