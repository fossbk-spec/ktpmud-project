import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/common/live_sync_bus.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/feature/guest_tablet/presentation/guest_tablet_view.dart';
import 'package:lamsu_app/feature/lamsu_layout/presentation/lamsu_layout_bloc.dart';
import 'package:lamsu_app/feature/lamsu_layout/presentation/lamsu_layout_state.dart';
import 'package:lamsu_app/res/my_assets.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/router/layout_registry.g.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';

class LamsuLayoutView extends BaseView {
  const LamsuLayoutView({super.key, super.args});

  @override
  State<LamsuLayoutView> createState() => _LamsuLayoutViewState();

  static Widget builder([Object? args]) => BlocProvider(
        create: (_) => getIt<LamsuLayoutBloc>(),
        child: LamsuLayoutView(args: args),
      );

  static Route router([RouteSettings? settings]) => MaterialPageRoute(
        settings: settings,
        builder: (_) => builder(settings?.arguments),
      );
}

class _LamsuLayoutViewState extends BaseViewState<LamsuLayoutView, LamsuLayoutBloc, LamsuLayoutState> {

  @override
  bool get enableListenBuilderError => false;

  @override
  bool get enableListenBuilderLoading => false;

  @override
  Widget buildSuccessView() {
    if (role.isGuest) {
      return const GuestTabletView();
    }

    final isBranchMode = role.viewBranchFeature;

    return Scaffold(
      backgroundColor: context.background,
      body: IndexedStack(
        index: state.pageIndex,
        children: [
          LayoutRegistry.takeOut(AppRouter.home),
          LayoutRegistry.takeOut(isBranchMode ? AppRouter.branch : AppRouter.table),
          LayoutRegistry.takeOut(AppRouter.staff),
          LayoutRegistry.takeOut(AppRouter.setting),
        ],
      ),
      bottomNavigationBar: _buildBottomNavigationBar,
    );
  }

  Widget get _buildBottomNavigationBar {
    final isBranchMode = role.viewBranchFeature;

    return Container(
      decoration: BoxDecoration(
        color: context.surface,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        boxShadow: context.boxShadowTop,
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildNavItem(
                index: 0,
                currentIndex: state.pageIndex,
                label: 'Home',
                icon: MyAssets.icHome,
                activeIcon: MyAssets.icHomeBold,
              ),
              _buildNavItem(
                index: 1,
                currentIndex: state.pageIndex,
                label: isBranchMode ? 'Chi nhánh' : 'Bàn ăn',
                icon: isBranchMode ? Icons.storefront_outlined : Icons.table_restaurant_outlined,
                activeIcon: isBranchMode ? Icons.storefront_rounded : Icons.table_restaurant_rounded,
              ),
              _buildNavItem(
                index: 2,
                currentIndex: state.pageIndex,
                label: 'Staff',
                icon: MyAssets.ic2user,
                activeIcon: MyAssets.ic2userBold,
              ),
              _buildNavItem(
                index: 3,
                currentIndex: state.pageIndex,
                label: 'Setting',
                icon: MyAssets.icSetting,
                activeIcon: MyAssets.icSettingBold,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem({
    required int index,
    required int currentIndex,
    required String label,
    required Object icon,
    required Object activeIcon,
  }) {
    final isSelected = currentIndex == index;
    return GestureDetector(
      onTap: () {
        emitEvent(SetPageIndexLamsuLayoutEvent(index));
        if (index == 0) {
          LiveSyncBus.notifyDashboard();
        } else if (index == 1) {
          LiveSyncBus.notifyTables();
        }
      },
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 250),
        curve: Curves.easeInOut,
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected
              ? context.primary.withValues(alpha: 0.12)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            LamsuIcon(
              icon: isSelected ? activeIcon : icon,
              size: 22,
              color: isSelected ? context.primary : context.hint,
            ),
            if (isSelected) ...[
              const SizedBox(width: 8),
              Text(
                label,
                style: context.textSmall.copyWith(
                  fontWeight: FontWeight.w600,
                  color: context.primary,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
