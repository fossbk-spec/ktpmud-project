import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';

class MyShadow {
  /// Đổ bóng chuẩn duy nhất cho mọi Card, Box, Dialog, Container trong toàn app
  static List<BoxShadow> boxShadow(
    BuildContext context, {
    Color? color,
    Offset offset = const Offset(0, 4),
    double blurRadius = 16,
  }) =>
      [
        BoxShadow(
          color: color ?? context.shadow,
          blurRadius: blurRadius,
          offset: offset,
        ),
      ];

  /// Đổ bóng hắt lên trên dành cho BottomNavigationBar / BottomSheet
  static List<BoxShadow> top(BuildContext context) => [
        BoxShadow(
          color: context.shadow,
          blurRadius: 16,
          offset: const Offset(0, -4),
        ),
      ];
}
