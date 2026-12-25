import 'package:core_bloc/widget/widget_wait.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';
import 'package:lamsu_app/res/my_color.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';

class LamsuButton extends StatelessWidget {
  final String? label;
  final Widget? child;
  final Object? icon;
  final VoidCallback? onTap;
  final bool isLoading;
  final double height;
  final double? width;
  final BorderRadius? borderRadius;
  final Gradient? gradient;
  final Color? color;
  final TextStyle? textStyle;
  final List<BoxShadow>? boxShadow;
  final bool enabled;

  const LamsuButton({
    super.key,
    this.label,
    this.child,
    this.icon,
    this.onTap,
    this.isLoading = false,
    this.height = 60,
    this.width = double.infinity,
    this.borderRadius,
    this.gradient,
    this.color,
    this.textStyle,
    this.boxShadow,
    this.enabled = true,
  });

  @override
  Widget build(BuildContext context) {
    final effectiveRadius = borderRadius ?? BorderRadius.circular(30);
    final isInteractive = enabled && !isLoading && onTap != null;

    return Container(
      height: height,
      width: width,
      decoration: BoxDecoration(
        color: color,
        gradient: color == null ? (gradient ?? MyColor.primaryGradient) : null,
        borderRadius: effectiveRadius,
        boxShadow: boxShadow ?? context.boxShadow,
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: effectiveRadius,
          onTap: isInteractive ? onTap : null,
          child: Center(
            child: _buildContent(context),
          ),
        ),
      ),
    );
  }

  Widget _buildContent(BuildContext context) {
    if (isLoading) {
      return child ?? const WidgetWait(color: Colors.white, size: 24, strokeWidth: 2.5);
    }

    if (child != null) {
      return child!;
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (icon != null) ...[
          _buildIcon(context),
          if (label != null) const SizedBox(width: 10),
        ],
        if (label != null)
          Text(
            label!,
            style: textStyle ??
                const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
          ),
      ],
    );
  }

  Widget _buildIcon(BuildContext context) {
    if (icon == null) return const SizedBox.shrink();
    if (icon is Widget) return icon as Widget;
    if (icon is IconData || icon is String) {
      return LamsuIcon(icon: icon!, size: 20, color: Colors.white);
    }
    return const SizedBox.shrink();
  }
}