import 'package:flutter/material.dart';
import 'package:flutter_svg/svg.dart';

class LamsuIcon extends StatelessWidget {
  final Object icon;
  final double size;
  final Color? color;

  const LamsuIcon({
    super.key,
    required this.icon,
    this.color,
    this.size = 24,
  })  : assert(
  icon is IconData || icon is String,
  'icon phải là kiểu String hoặc IconData',
  );

  @override
  Widget build(BuildContext context) {
    final iconColor = Theme.of(context).iconTheme.color;

    Widget child;

    if (icon is IconData) {
      child = Icon(icon as IconData, size: size, color: color ?? iconColor);
    } else if (icon is String && (icon as String).endsWith('.svg')) {
      child = SvgPicture.asset(
        icon as String,
        width: size,
        height: size,
        colorFilter: ColorFilter.mode(color ?? iconColor ?? Colors.black, BlendMode.srcIn),
      );
    } else if (icon is String) {
      child = Image.asset(
        icon as String,
        width: size,
        height: size,
        color: color ?? iconColor,
        colorBlendMode: BlendMode.srcIn,
      );
    } else {
      return const SizedBox.shrink();
    }
    return child;
  }
}