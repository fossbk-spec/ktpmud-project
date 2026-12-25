import 'package:flutter/material.dart';

class MyColor {
  /// LIGHT MODE
  static const text = Color(0xFF1D1617);
  static const hint = Color(0xFFADA4A5);
  static const icon = Color(0xFF7B6F72);
  static const field = Color(0xFFF7F8F8);
  static const divider = Color(0xFFDDDADA);
  static const background = Colors.white;
  static const surface = Colors.white;
  static const error = Color(0xFFE53935);
  static const shadow = Color(0x1A1D1617);

  static const primary = Color(0xFFC4694A);
  static const primaryLight = Color(0xFFDB8F6C);
  static const secondary = Color(0xFF9CAF88);
  static const secondaryLight = Color(0xFFB5C9AE);

  static const primaryGradient = LinearGradient(
    colors: [primary, primaryLight],
    begin: Alignment.centerLeft,
    end: Alignment.centerRight,
  );

  static const secondaryGradient = LinearGradient(
    colors: [secondary, secondaryLight],
    begin: Alignment.centerLeft,
    end: Alignment.centerRight,
  );

  /// DARK MODE
  static const darkBackground = Color(0xFF181616);
  static const darkSurface = Color(0xFF232020);
  static const darkField = Color(0xFF2C2828);
  static const darkText = Color(0xFFFDFBFB);
  static const darkHint = Color(0xFFA8A1A2);
  static const darkIcon = Color(0xFFB7AFB0);
  static const darkDivider = Color(0xFF3B3536);
  static const darkError = Color(0xFFEF5350);
  static const darkShadow = Color(0x66000000);

  static const darkPrimary = Color(0xFFDB8F6C);
  static const darkSecondary = Color(0xFFB5C9AE);
}