import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';
import 'package:lamsu_app/feature/branch/presentation/branch_bloc.dart';
import 'package:lamsu_app/feature/branch/presentation/branch_state.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/widget/lamsu_appbar.dart';
import 'package:lamsu_app/widget/lamsu_search_input.dart';

@RegisterLayout(AppRouter.branch)
class BranchView extends BaseView {
  const BranchView({super.key, super.args});

  @override
  State<BranchView> createState() => _BranchViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<BranchBloc>(),
        child: BranchView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _BranchViewState extends BaseViewState<BranchView, BranchBloc, BranchState> {
  @override
  bool get enableListenBuilderError => false;

  @override
  bool get enableListenBuilderLoading => false;

  @override
  Widget buildSuccessView() {
    final branches = state.branches;
    final activeCount = branches.where((b) => b.isActive).length;
    final inactiveCount = branches.length - activeCount;

    return Scaffold(
      backgroundColor: context.background,
      appBar: LamsuAppbar(
        title: 'Quản lý Chi nhánh',
        subtitle: 'Mạng lưới cơ sở toàn hệ thống',
        actions: [
          IconButton(
            onPressed: () => _showCreateBranchModal(context),
            icon: Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: context.primary.op(0.12),
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.add_business_rounded,
                size: 20,
                color: context.primary,
              ),
            ),
            tooltip: 'Thêm cơ sở mới',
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
              hintText: 'Tìm theo tên chi nhánh, mã CN, địa chỉ...',
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 10),
              onChanged: (val) => emitEvent(SearchBranchEvent(val)),
              onClear: () => emitEvent(const SearchBranchEvent('')),
            ),
            _buildStatusFilterChips(activeCount, inactiveCount),
            const SizedBox(height: 10),
            Expanded(
              child: WidgetListView(
                enablePullWidgetAppBar: true,
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
                onRefresh: () async => emitEvent(const LoadBranchesEvent(isRefresh: true)),
                children: [
                  _buildSummaryBanner(activeCount, branches.length),
                  const SizedBox(height: 16),
                  if (branches.isEmpty && !state.isLoading)
                    _buildEmptyState(context)
                  else
                    ...branches.map((b) => _buildBranchCard(context, b)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 1. SUMMARY BANNER (Thống kê số lượng cơ sở)
  // ===========================================================================
  Widget _buildSummaryBanner(int activeCount, int totalCount) {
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
          _buildSummaryItem('Tổng chi nhánh', '$totalCount cơ sở', context.primary),
          Container(width: 1, height: 28, color: context.divider),
          _buildSummaryItem('Đang mở cửa', '$activeCount cơ sở', const Color(0xFF10B981)),
          Container(width: 1, height: 28, color: context.divider),
          _buildSummaryItem('Tạm ngưng', '${totalCount - activeCount} cơ sở', context.hint),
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
  // 2. STATUS FILTER CHIPS
  // ===========================================================================
  Widget _buildStatusFilterChips(int activeCount, int inactiveCount) {
    final current = state.statusFilter;
    final filters = [
      {'key': 'all', 'label': 'Tất cả (${state.branches.length})'},
      {'key': 'active', 'label': 'Đang mở cửa ($activeCount)'},
      {'key': 'inactive', 'label': 'Tạm đóng ($inactiveCount)'},
    ];

    return SizedBox(
      height: 36,
      child: ListView.separated(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        scrollDirection: Axis.horizontal,
        itemCount: filters.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, idx) {
          final f = filters[idx];
          final isSelected = current == f['key'];
          return InkWell(
            onTap: () => emitEvent(FilterBranchStatusEvent(f['key']!)),
            borderRadius: BorderRadius.circular(18),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              decoration: BoxDecoration(
                color: isSelected ? context.primary : context.surface,
                borderRadius: BorderRadius.circular(18),
                boxShadow: isSelected
                    ? [
                        BoxShadow(
                          color: context.primary.op(0.35),
                          blurRadius: 6,
                          offset: const Offset(0, 2),
                        ),
                      ]
                    : null,
                border: Border.all(
                  color: isSelected ? context.primary : context.divider.op(0.6),
                ),
              ),
              child: Text(
                f['label']!,
                style: context.textSmall.semiBold
                    .setColor(isSelected ? Colors.white : context.text)
                    .setSize(12),
              ),
            ),
          );
        },
      ),
    );
  }

  // ===========================================================================
  // 3. BRANCH CARD
  // ===========================================================================
  Widget _buildBranchCard(BuildContext context, BranchItemEntity branch) {
    final isActive = branch.isActive;

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: BorderRadius.circular(20),
        boxShadow: context.boxShadow,
        border: Border.all(
          color: isActive ? context.divider.op(0.4) : context.error.op(0.2),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  color: context.primary.op(0.12),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Icon(
                  Icons.storefront_rounded,
                  size: 24,
                  color: context.primary,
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
                            branch.name ?? 'Chi nhánh',
                            style: context.textNormal.bold.setSize(15.5),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: context.primary.op(0.1),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            branch.branchCode ?? 'CN',
                            style: context.textSmall.bold
                                .setColor(context.primary)
                                .setSize(10.5),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Icon(Icons.location_on_outlined, size: 14, color: context.hint),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            branch.address ?? 'Hà Nội',
                            style: context.textSmall.setColor(context.hint).setSize(12),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 6),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  InkWell(
                    onTap: () => _showEditBranchModal(context, branch),
                    borderRadius: BorderRadius.circular(10),
                    child: Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: context.field,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Icon(
                        Icons.edit_outlined,
                        size: 17,
                        color: context.primary,
                      ),
                    ),
                  ),
                  const SizedBox(width: 4),
                  Switch.adaptive(
                    value: isActive,
                    activeTrackColor: const Color(0xFF10B981),
                    onChanged: (val) {
                      if (branch.idBranch != null) {
                        emitEvent(ToggleBranchStatusEvent(
                          branchId: branch.idBranch!,
                          currentStatus: branch.status ?? 'active',
                        ));
                      }
                    },
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 12),
          Divider(height: 1, color: context.divider.op(0.5)),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildInfoRow(
                  context,
                  icon: Icons.phone_outlined,
                  text: branch.phone ?? '1900 xxxx',
                ),
              ),
              Expanded(
                child: _buildInfoRow(
                  context,
                  icon: Icons.access_time_rounded,
                  text: '${branch.openingTime ?? "08:00"} - ${branch.closingTime ?? "23:00"}',
                ),
              ),
            ],
          ),
          if (branch.description != null && branch.description!.trim().isNotEmpty) ...[
            const SizedBox(height: 8),
            _buildInfoRow(
              context,
              icon: Icons.notes_rounded,
              text: branch.description!.trim(),
            ),
          ],
          const SizedBox(height: 10),
          if (branch.hasManager)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              decoration: BoxDecoration(
                color: const Color(0xFF10B981).withValues(alpha: 0.08),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: const Color(0xFF10B981).withValues(alpha: 0.25),
                ),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.manage_accounts_rounded,
                    size: 16,
                    color: Color(0xFF10B981),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Quản lý: ${branch.managerName ?? 'Đã phân công'}',
                          style: context.textSmall.bold
                              .setColor(context.text)
                              .setSize(12),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        if (branch.managerEmail != null &&
                            branch.managerEmail!.isNotEmpty &&
                            branch.managerEmail != branch.managerName)
                          Text(
                            branch.managerEmail!,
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
                  Material(
                    color: context.error.op(0.1),
                    borderRadius: BorderRadius.circular(9),
                    child: InkWell(
                      onTap: () => _confirmRemoveManager(branch),
                      borderRadius: BorderRadius.circular(9),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(9),
                          border: Border.all(color: context.error.op(0.28)),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.person_remove_outlined,
                              size: 14,
                              color: context.error,
                            ),
                            const SizedBox(width: 4),
                            Text(
                              'Gỡ',
                              style: context.textSmall.bold
                                  .setColor(context.error)
                                  .setSize(11.5),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            )
          else
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              decoration: BoxDecoration(
                color: context.primary.op(0.07),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: context.primary.op(0.25)),
              ),
              child: Row(
                children: [
                  Icon(
                    Icons.person_off_outlined,
                    size: 16,
                    color: context.primary,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Chưa có tài khoản quản lý',
                      style: context.textSmall.semiBold
                          .setColor(context.text.op(0.85))
                          .setSize(12),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  InkWell(
                    onTap: () => _showCreateManagerModal(context, branch),
                    borderRadius: BorderRadius.circular(10),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: context.primary,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.person_add_alt_1_rounded,
                            size: 13,
                            color: Colors.white,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            'Tạo quản lý',
                            style: context.textSmall.bold
                                .setColor(Colors.white)
                                .setSize(11.5),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () {
                    Navigator.pushNamed(
                      context,
                      AppRouter.staff,
                      arguments: branch,
                    );
                  },
                  icon: const Icon(Icons.people_outline_rounded, size: 16),
                  label: const Text('Nhân sự cơ sở'),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: context.text,
                    side: BorderSide(color: context.divider),
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: () {
                    successSnackBar('Chi nhánh ${branch.name} hoạt động bình thường');
                  },
                  icon: const Icon(Icons.analytics_outlined, size: 16, color: Colors.white),
                  label: const Text('Xem báo cáo', style: TextStyle(color: Colors.white)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: context.primary,
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(BuildContext context, {required IconData icon, required String text}) {
    return Row(
      children: [
        Icon(icon, size: 14, color: context.hint),
        const SizedBox(width: 6),
        Flexible(
          child: Text(
            text,
            style: context.textSmall.setColor(context.text.op(0.85)).setSize(12),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }

  Widget _buildEmptyState(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 40),
        child: Column(
          children: [
            Icon(Icons.storefront_outlined, size: 54, color: context.hint.op(0.5)),
            const SizedBox(height: 12),
            Text(
              'Không tìm thấy chi nhánh phù hợp',
              style: context.textNormal.semiBold.setSize(14),
            ),
            const SizedBox(height: 4),
            Text(
              'Hãy thử đổi từ khóa tìm kiếm hoặc lọc trạng thái khác',
              style: context.textSmall.setColor(context.hint).setSize(12),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // 4. CREATE BRANCH MODAL BOTTOM SHEET
  // ===========================================================================
  void _showCreateBranchModal(BuildContext context) {
    final codeCtrl = TextEditingController();
    final nameCtrl = TextEditingController();
    final addressCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final openCtrl = TextEditingController(text: '08:00');
    final closeCtrl = TextEditingController(text: '23:00');

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(bottom: MediaQuery.of(ctx).viewInsets.bottom),
        child: Container(
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(
            color: context.surface,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: SafeArea(
            child: SingleChildScrollView(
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
                    'Thêm Chi Nhánh Mới',
                    style: context.textNormal.bold.setSize(18),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Khai báo thông tin cơ sở mới trong chuỗi nhà hàng',
                    style: context.textSmall.setColor(context.hint).setSize(12),
                  ),
                  const SizedBox(height: 18),
                  _buildModalTextField('Mã chi nhánh *', 'Ví dụ: CN03', codeCtrl),
                  const SizedBox(height: 12),
                  _buildModalTextField('Tên chi nhánh *', 'Ví dụ: Chi nhánh Ba Đình', nameCtrl),
                  const SizedBox(height: 12),
                  _buildModalTextField('Địa chỉ cơ sở *', 'Ví dụ: 88 Kim Mã, Ba Đình, Hà Nội', addressCtrl),
                  const SizedBox(height: 12),
                  _buildModalTextField('Hotline liên hệ', 'Ví dụ: 0912345678', phoneCtrl),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(child: _buildModalTextField('Giờ mở', '08:00', openCtrl)),
                      const SizedBox(width: 12),
                      Expanded(child: _buildModalTextField('Giờ đóng', '23:00', closeCtrl)),
                    ],
                  ),
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: () {
                        if (codeCtrl.text.isEmpty || nameCtrl.text.isEmpty || addressCtrl.text.isEmpty) {
                          errorSnackBar('Vui lòng điền đủ Mã chi nhánh, Tên và Địa chỉ');
                          return;
                        }
                        Navigator.pop(ctx);
                        emitEvent(CreateBranchSubmitEvent(
                          branchCode: codeCtrl.text.trim().toUpperCase(),
                          name: nameCtrl.text.trim(),
                          address: addressCtrl.text.trim(),
                          phone: phoneCtrl.text.trim(),
                          openingTime: openCtrl.text.trim(),
                          closingTime: closeCtrl.text.trim(),
                        ));
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: context.primary,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      child: const Text(
                        'Xác nhận tạo chi nhánh',
                        style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  void _confirmRemoveManager(BranchItemEntity branch) {
    final branchId = branch.idBranch;
    if (branchId == null || branchId.isEmpty) {
      errorSnackBar('Không xác định được mã chi nhánh');
      return;
    }
    final managerLabel = branch.managerName ?? 'quản lý hiện tại';
    final branchLabel = branch.name ?? 'chi nhánh này';

    showDialog<void>(
      context: context,
      builder: (dialogCtx) => AlertDialog(
        backgroundColor: context.surface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        insetPadding: const EdgeInsets.symmetric(horizontal: 24),
        title: Text(
          'Gỡ tài khoản quản lý',
          style: context.textNormal.bold.setSize(16.5),
        ),
        content: Text(
          'Bạn có chắc chắn muốn gỡ "$managerLabel" khỏi "$branchLabel" không? Tài khoản quản lý này sẽ bị thu hồi để bạn cấp tài khoản quản lý mới.',
          style: context.textSmall.setColor(context.text.op(0.85)).setSize(13),
        ),
        actionsPadding: const EdgeInsets.fromLTRB(20, 0, 20, 18),
        actions: [
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.pop(dialogCtx),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: context.text,
                    side: BorderSide(color: context.divider),
                    minimumSize: const Size(0, 44),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text(
                    'Hủy',
                    style: TextStyle(fontWeight: FontWeight.w600),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton(
                  onPressed: () {
                    Navigator.pop(dialogCtx);
                    emitEvent(RemoveBranchManagerEvent(
                      branchId: branchId,
                      managerName: branch.managerName,
                    ));
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: context.error,
                    minimumSize: const Size(0, 44),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: const Text(
                    'Gỡ quản lý',
                    style: TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // 5. EDIT BRANCH MODAL BOTTOM SHEET (Admin sửa thông tin chi nhánh)
  // ===========================================================================
  void _showEditBranchModal(BuildContext context, BranchItemEntity branch) {
    final branchId = branch.idBranch;
    if (branchId == null || branchId.isEmpty) {
      errorSnackBar('Không xác định được mã chi nhánh');
      return;
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _EditBranchBottomSheet(
        branch: branch,
        onSubmit: ({
          required String branchCode,
          required String name,
          required String address,
          String? phone,
          String? province,
          String? ward,
          String? openingTime,
          String? closingTime,
          String? description,
          required String status,
          required VoidCallback onSuccess,
          required void Function(String message) onError,
        }) {
          emitEvent(UpdateBranchSubmitEvent(
            branchId: branchId,
            branchCode: branchCode,
            name: name,
            address: address,
            phone: phone,
            province: province,
            ward: ward,
            openingTime: openingTime,
            closingTime: closingTime,
            description: description,
            status: status,
            onSuccess: onSuccess,
            onError: onError,
          ));
        },
      ),
    );
  }

  // ===========================================================================
  // 6. CREATE MANAGER MODAL BOTTOM SHEET (Cấp tài khoản Manager cho chi nhánh)
  // ===========================================================================
  void _showCreateManagerModal(BuildContext context, BranchItemEntity branch) {
    final branchId = branch.idBranch;
    if (branchId == null || branchId.isEmpty) {
      errorSnackBar('Không xác định được mã chi nhánh');
      return;
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => _CreateManagerBottomSheet(
        branch: branch,
        onSubmit: ({
          required String displayName,
          required String email,
          required String password,
          String? phone,
          required VoidCallback onSuccess,
          required void Function(String message) onError,
        }) {
          emitEvent(CreateBranchManagerEvent(
            branchId: branchId,
            displayName: displayName,
            email: email,
            password: password,
            phone: phone,
            onSuccess: onSuccess,
            onError: onError,
          ));
        },
      ),
    );
  }

  Widget _buildModalTextField(
    String label,
    String hint,
    TextEditingController ctrl, {
    TextInputType? keyboardType,
    bool obscureText = false,
    Widget? suffixIcon,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: context.textSmall.bold.setSize(12)),
        const SizedBox(height: 6),
        TextField(
          controller: ctrl,
          keyboardType: keyboardType,
          obscureText: obscureText,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: context.textSmall.setColor(context.hint).setSize(12.5),
            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            filled: true,
            fillColor: context.background,
            suffixIcon: suffixIcon,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider.op(0.6)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.primary),
            ),
          ),
        ),
      ],
    );
  }
}

class _CreateManagerBottomSheet extends StatefulWidget {
  final BranchItemEntity branch;
  final void Function({
    required String displayName,
    required String email,
    required String password,
    String? phone,
    required VoidCallback onSuccess,
    required void Function(String message) onError,
  }) onSubmit;

  const _CreateManagerBottomSheet({
    required this.branch,
    required this.onSubmit,
  });

  @override
  State<_CreateManagerBottomSheet> createState() =>
      _CreateManagerBottomSheetState();
}

class _CreateManagerBottomSheetState extends State<_CreateManagerBottomSheet> {
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _confirmPasswordCtrl = TextEditingController();

  bool _isSubmitting = false;
  bool _obscurePassword = true;
  bool _obscureConfirm = true;
  String? _errorMessage;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _phoneCtrl.dispose();
    _passwordCtrl.dispose();
    _confirmPasswordCtrl.dispose();
    super.dispose();
  }

  void _handleSubmit() {
    final displayName = _nameCtrl.text.trim();
    final email = _emailCtrl.text.trim();
    final phone = _phoneCtrl.text.trim();
    final password = _passwordCtrl.text;
    final confirmPassword = _confirmPasswordCtrl.text;

    if (displayName.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập họ và tên quản lý');
      return;
    }
    if (email.isEmpty ||
        !RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(email)) {
      setState(() => _errorMessage = 'Vui lòng nhập email hợp lệ');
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
      displayName: displayName,
      email: email,
      password: password,
      phone: phone.isEmpty ? null : phone,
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

  Widget _buildField({
    required String label,
    required String hint,
    required TextEditingController controller,
    TextInputType? keyboardType,
    bool obscureText = false,
    Widget? suffixIcon,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: context.textSmall.bold.setSize(12)),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          keyboardType: keyboardType,
          obscureText: obscureText,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: context.textSmall.setColor(context.hint).setSize(12.5),
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            filled: true,
            fillColor: context.background,
            suffixIcon: suffixIcon,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider.op(0.6)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.primary),
            ),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final branch = widget.branch;

    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Container(
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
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
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(9),
                      decoration: BoxDecoration(
                        color: context.primary.op(0.12),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(
                        Icons.manage_accounts_rounded,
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
                            'Tạo tài khoản Quản lý',
                            style: context.textNormal.bold.setSize(17.5),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Chi nhánh: ${branch.name ?? ''}${branch.branchCode != null ? ' (${branch.branchCode})' : ''}',
                            style: context.textSmall
                                .setColor(context.hint)
                                .setSize(12),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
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
                _buildField(
                  label: 'Họ và tên quản lý *',
                  hint: 'Ví dụ: Nguyễn Văn B',
                  controller: _nameCtrl,
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Email đăng nhập *',
                  hint: 'Ví dụ: manager.cn1@lamsu.vn',
                  controller: _emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Số điện thoại',
                  hint: 'Ví dụ: 0987654321',
                  controller: _phoneCtrl,
                  keyboardType: TextInputType.phone,
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Mật khẩu *',
                  hint: 'Ít nhất 6 ký tự',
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
                _buildField(
                  label: 'Xác nhận mật khẩu *',
                  hint: 'Nhập lại mật khẩu',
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
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _isSubmitting ? null : _handleSubmit,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: context.primary,
                      disabledBackgroundColor: context.primary.op(0.6),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: _isSubmitting
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2.2,
                              color: Colors.white,
                            ),
                          )
                        : const Text(
                            'Cấp tài khoản Quản lý',
                            style: TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 14,
                            ),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _EditBranchBottomSheet extends StatefulWidget {
  final BranchItemEntity branch;
  final void Function({
    required String branchCode,
    required String name,
    required String address,
    String? phone,
    String? province,
    String? ward,
    String? openingTime,
    String? closingTime,
    String? description,
    required String status,
    required VoidCallback onSuccess,
    required void Function(String message) onError,
  }) onSubmit;

  const _EditBranchBottomSheet({
    required this.branch,
    required this.onSubmit,
  });

  @override
  State<_EditBranchBottomSheet> createState() => _EditBranchBottomSheetState();
}

class _EditBranchBottomSheetState extends State<_EditBranchBottomSheet> {
  late final TextEditingController _codeCtrl;
  late final TextEditingController _nameCtrl;
  late final TextEditingController _addressCtrl;
  late final TextEditingController _provinceCtrl;
  late final TextEditingController _wardCtrl;
  late final TextEditingController _phoneCtrl;
  late final TextEditingController _openCtrl;
  late final TextEditingController _closeCtrl;
  late final TextEditingController _descCtrl;

  late bool _isActive;
  bool _isSubmitting = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    final b = widget.branch;
    _codeCtrl = TextEditingController(text: b.branchCode ?? '');
    _nameCtrl = TextEditingController(text: b.name ?? '');
    _addressCtrl = TextEditingController(text: b.address ?? '');
    _provinceCtrl = TextEditingController(text: b.province ?? '');
    _wardCtrl = TextEditingController(text: b.ward ?? '');
    _phoneCtrl = TextEditingController(text: b.phone ?? '');
    _openCtrl = TextEditingController(text: b.openingTime ?? '08:00');
    _closeCtrl = TextEditingController(text: b.closingTime ?? '23:00');
    _descCtrl = TextEditingController(text: b.description ?? '');
    _isActive = b.isActive;
  }

  @override
  void dispose() {
    _codeCtrl.dispose();
    _nameCtrl.dispose();
    _addressCtrl.dispose();
    _provinceCtrl.dispose();
    _wardCtrl.dispose();
    _phoneCtrl.dispose();
    _openCtrl.dispose();
    _closeCtrl.dispose();
    _descCtrl.dispose();
    super.dispose();
  }

  void _handleSubmit() {
    final code = _codeCtrl.text.trim().toUpperCase();
    final name = _nameCtrl.text.trim();
    final address = _addressCtrl.text.trim();

    if (code.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập mã chi nhánh');
      return;
    }
    if (name.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập tên chi nhánh');
      return;
    }
    if (address.isEmpty) {
      setState(() => _errorMessage = 'Vui lòng nhập địa chỉ cơ sở');
      return;
    }

    setState(() {
      _errorMessage = null;
      _isSubmitting = true;
    });

    widget.onSubmit(
      branchCode: code,
      name: name,
      address: address,
      phone: _phoneCtrl.text.trim(),
      province: _provinceCtrl.text.trim(),
      ward: _wardCtrl.text.trim(),
      openingTime: _openCtrl.text.trim().isEmpty ? '08:00' : _openCtrl.text.trim(),
      closingTime: _closeCtrl.text.trim().isEmpty ? '23:00' : _closeCtrl.text.trim(),
      description: _descCtrl.text.trim(),
      status: _isActive ? 'active' : 'inactive',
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

  Widget _buildField({
    required String label,
    required String hint,
    required TextEditingController controller,
    TextInputType? keyboardType,
    int maxLines = 1,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: context.textSmall.bold.setSize(12)),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          keyboardType: keyboardType,
          maxLines: maxLines,
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: context.textSmall.setColor(context.hint).setSize(12.5),
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            filled: true,
            fillColor: context.background,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.divider.op(0.6)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: context.primary),
            ),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Container(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.of(context).size.height * 0.88,
        ),
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(
          color: context.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: SafeArea(
          child: SingleChildScrollView(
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
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(9),
                      decoration: BoxDecoration(
                        color: context.primary.op(0.12),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(
                        Icons.edit_location_alt_outlined,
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
                            'Chỉnh sửa Chi Nhánh',
                            style: context.textNormal.bold.setSize(17.5),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Cập nhật tên, mã cơ sở, địa chỉ, hotline và giờ hoạt động',
                            style: context.textSmall
                                .setColor(context.hint)
                                .setSize(12),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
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
                _buildField(
                  label: 'Mã chi nhánh *',
                  hint: 'Ví dụ: CN01',
                  controller: _codeCtrl,
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Tên chi nhánh *',
                  hint: 'Ví dụ: Chi nhánh Cầu Giấy',
                  controller: _nameCtrl,
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Địa chỉ cơ sở *',
                  hint: 'Số nhà, tên đường...',
                  controller: _addressCtrl,
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: _buildField(
                        label: 'Phường / Xã',
                        hint: 'Ví dụ: Dịch Vọng',
                        controller: _wardCtrl,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _buildField(
                        label: 'Tỉnh / Thành phố',
                        hint: 'Ví dụ: Hà Nội',
                        controller: _provinceCtrl,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Hotline liên hệ',
                  hint: 'Ví dụ: 0912345678',
                  controller: _phoneCtrl,
                  keyboardType: TextInputType.phone,
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: _buildField(
                        label: 'Giờ mở cửa',
                        hint: '08:00',
                        controller: _openCtrl,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _buildField(
                        label: 'Giờ đóng cửa',
                        hint: '23:00',
                        controller: _closeCtrl,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                _buildField(
                  label: 'Mô tả / Ghi chú',
                  hint: 'Thông tin thêm về cơ sở (chỗ đỗ xe, sức chứa...)',
                  controller: _descCtrl,
                  maxLines: 2,
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: context.background,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: context.divider.op(0.5)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Trạng thái hoạt động',
                            style: context.textSmall.bold.setSize(12.5),
                          ),
                          Text(
                            _isActive ? 'Đang mở cửa phục vụ' : 'Tạm ngưng hoạt động',
                            style: context.textSmall
                                .setColor(_isActive
                                    ? const Color(0xFF10B981)
                                    : context.hint)
                                .setSize(11),
                          ),
                        ],
                      ),
                      Switch.adaptive(
                        value: _isActive,
                        activeTrackColor: const Color(0xFF10B981),
                        onChanged: (val) => setState(() => _isActive = val),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _isSubmitting ? null : _handleSubmit,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: context.primary,
                      disabledBackgroundColor: context.primary.op(0.6),
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    child: _isSubmitting
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2.2,
                              color: Colors.white,
                            ),
                          )
                        : const Text(
                            'Lưu thay đổi chi nhánh',
                            style: TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 14,
                            ),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
