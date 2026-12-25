import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/router/app_router.dart';

class LamsuAppbar extends StatelessWidget implements PreferredSizeWidget {
  final String title;
  final String? subtitle;
  final TextStyle? titleStyle;
  final TextStyle? subtitleStyle;
  final Color? backgroundColor;
  final Widget? leading;
  final double? toolbarHeight;
  final List<Widget>? actions;
  final double? leadingWidth;
  final bool? centerTitle;
  final bool automaticallyImplyLeading;
  final PullProgressCubit? pullProgress;
  final VoidCallback? onBack;

  const LamsuAppbar({
    super.key,
    required this.title,
    this.subtitle,
    this.titleStyle,
    this.subtitleStyle,
    this.backgroundColor,
    this.leading,
    this.toolbarHeight,
    this.actions,
    this.leadingWidth,
    this.centerTitle,
    this.automaticallyImplyLeading = true,
    this.pullProgress,
    this.onBack,
  });

  bool get _hasSubtitle => subtitle != null && subtitle!.trim().isNotEmpty;

  double get _effectiveToolbarHeight =>
      toolbarHeight ?? (_hasSubtitle ? 65 : kToolbarHeight);

  @override
  Size get preferredSize => Size.fromHeight(_effectiveToolbarHeight);

  @override
  Widget build(BuildContext context) {
    final hasSubtitle = _hasSubtitle;
    final effectiveHeight = _effectiveToolbarHeight;

    final defaultTitleStyle = hasSubtitle
        ? context.textBig.bold
        : context.textNormal.bold;
    final defaultSubtitleStyle = context.textNormal.setColor(context.hint);

    Widget titleWidget;
    if (hasSubtitle) {
      titleWidget = Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: centerTitle == true
            ? CrossAxisAlignment.center
            : CrossAxisAlignment.start,
        children: [
          Text(
            subtitle!,
            style: subtitleStyle ?? defaultSubtitleStyle,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 2),
          Text(
            title,
            style: titleStyle ?? defaultTitleStyle,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      );
    } else {
      titleWidget = Text(
        title,
        style: titleStyle ?? defaultTitleStyle,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
      );
    }

    final routeName = ModalRoute.of(context)?.settings.name;
    final isInsideLayout = routeName == AppRouter.lamsuLayout;
    final canPop = (ModalRoute.of(context)?.canPop ?? false) && !isInsideLayout;
    final bool showDefaultLeading =
        leading == null && automaticallyImplyLeading && canPop;

    Widget? effectiveLeading = leading;
    if (showDefaultLeading) {
      effectiveLeading = GestureDetector(
        onTap: onBack ?? () => Navigator.maybePop(context),
        child: Center(
          child: Container(
            width: 44,
            height: 44,
            margin: const EdgeInsets.only(left: 20),
            decoration: BoxDecoration(
              color: context.field,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Center(
              child: Icon(
                Icons.arrow_back_ios_new_rounded,
                size: 18,
                color: context.icon,
              ),
            ),
          ),
        ),
      );
    }

    return WidgetAppbar(
      backgroundColor: backgroundColor,
      toolbarHeight: effectiveHeight,
      title: titleWidget,
      leading: effectiveLeading,
      leadingWidth: leadingWidth ?? (showDefaultLeading ? 76 : null),
      actions: actionWidgets(actions),
      centerTitle: centerTitle,
      automaticallyImplyLeading: automaticallyImplyLeading,
      pullProgress: pullProgress,
    );
  }

  List<Widget>? actionWidgets(List<Widget>? list) {
    if (list == null) return null;
    return [
      ...list,
      const SizedBox(width: 10),
    ];
  }
}
