import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:lamsu_app/res/my_color.dart';

TextStyle textStyleDefault = GoogleFonts.poppins(
  fontSize: 14,
  color: MyColor.text,
  fontWeight: FontWeight.w400,
);

ThemeData themeLight = ThemeData(
  useMaterial3: true,
  scaffoldBackgroundColor: MyColor.background,
  appBarTheme: AppBarTheme(
    backgroundColor: MyColor.background,
    surfaceTintColor: Colors.transparent,
    elevation: 0,
    iconTheme: const IconThemeData(color: MyColor.text),
    titleTextStyle: textStyleDefault.copyWith(
      color: MyColor.text,
      fontSize: 18,
      fontWeight: FontWeight.w600,
    ),
  ),
  colorScheme: ColorScheme.fromSeed(
    seedColor: MyColor.primary,
    primary: MyColor.primary,
    onPrimary: Colors.white,
    secondary: MyColor.secondary,
    onSecondary: Colors.white,
    surface: MyColor.surface,
    onSurface: MyColor.text,
    error: MyColor.error,
    onError: Colors.white,
  ),
  progressIndicatorTheme: const ProgressIndicatorThemeData(
    color: MyColor.primary,
  ),
  textTheme: TextTheme(
    bodyLarge: textStyleDefault.copyWith(
      fontSize: 16,
      color: MyColor.text,
    ),
    bodyMedium: textStyleDefault.copyWith(
      fontSize: 14,
      color: MyColor.text,
    ),
    bodySmall: textStyleDefault.copyWith(
      fontSize: 12,
      color: MyColor.hint,
    ),
    titleLarge: textStyleDefault.copyWith(
      fontSize: 20,
      fontWeight: FontWeight.w700,
      color: MyColor.text,
    ),
    titleMedium: textStyleDefault.copyWith(
      fontSize: 16,
      fontWeight: FontWeight.w600,
      color: MyColor.text,
    ),
    titleSmall: textStyleDefault.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w600,
      color: MyColor.text,
    ),
    labelLarge: textStyleDefault.copyWith(
      fontSize: 16,
      fontWeight: FontWeight.w700,
      color: Colors.white,
    ),
    labelMedium: textStyleDefault.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: MyColor.primary,
    ),
    labelSmall: textStyleDefault.copyWith(
      fontSize: 12,
      fontWeight: FontWeight.w500,
      color: MyColor.hint,
    ),
  ),
  dividerTheme: const DividerThemeData(
    color: MyColor.divider,
    thickness: 1,
    space: 1,
  ),
  dividerColor: MyColor.divider,
  inputDecorationTheme: InputDecorationTheme(
    filled: true,
    fillColor: MyColor.field,
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: BorderSide.none,
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: BorderSide.none,
    ),
    focusedBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: const BorderSide(color: MyColor.primary, width: 1.2),
    ),
    errorBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: const BorderSide(color: MyColor.error, width: 1),
    ),
    focusedErrorBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: const BorderSide(color: MyColor.error, width: 1.2),
    ),
    disabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: BorderSide.none,
    ),
    hintStyle: textStyleDefault.copyWith(
      fontSize: 12,
      color: MyColor.hint,
    ),
    labelStyle: textStyleDefault.copyWith(
      fontSize: 12,
      color: MyColor.hint,
    ),
    prefixIconColor: MyColor.icon,
    suffixIconColor: MyColor.hint,
  ),
  elevatedButtonTheme: ElevatedButtonThemeData(
    style: ElevatedButton.styleFrom(
      backgroundColor: MyColor.primary,
      foregroundColor: Colors.white,
      minimumSize: const Size(double.infinity, 50),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(30),
      ),
      elevation: 0,
      textStyle: textStyleDefault.copyWith(
        fontSize: 16,
        fontWeight: FontWeight.w700,
      ),
    ),
  ),
  iconTheme: const IconThemeData(
    color: MyColor.icon,
    size: 20,
  ),
  popupMenuTheme: PopupMenuThemeData(
    color: MyColor.surface,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(14),
    ),
  ),
  textSelectionTheme: TextSelectionThemeData(
    cursorColor: MyColor.primary,
    selectionColor: MyColor.primaryLight.withValues(alpha: 0.3),
    selectionHandleColor: MyColor.primary,
  ),
  extensions: const [
    ThemeOther(
      shadow: MyColor.shadow,
      field: MyColor.field,
      divider: MyColor.divider,
      icon: MyColor.icon,
      primaryGradient: MyColor.primaryGradient,
      secondaryGradient: MyColor.secondaryGradient,
    ),
  ],
);

ThemeData themeDark = themeLight.copyWith(
  brightness: Brightness.dark,
  scaffoldBackgroundColor: MyColor.darkBackground,
  appBarTheme: AppBarTheme(
    backgroundColor: MyColor.darkBackground,
    surfaceTintColor: Colors.transparent,
    elevation: 0,
    iconTheme: const IconThemeData(color: MyColor.darkText),
    titleTextStyle: textStyleDefault.copyWith(
      color: MyColor.darkText,
      fontSize: 18,
      fontWeight: FontWeight.w600,
    ),
  ),
  colorScheme: const ColorScheme.dark(
    primary: MyColor.darkPrimary,
    onPrimary: Colors.black,
    secondary: MyColor.darkSecondary,
    onSecondary: Colors.black,
    surface: MyColor.darkSurface,
    onSurface: MyColor.darkText,
    error: MyColor.darkError,
    onError: Colors.black,
  ),
  progressIndicatorTheme: const ProgressIndicatorThemeData(
    color: MyColor.darkPrimary,
  ),
  textTheme: themeLight.textTheme.apply(
    bodyColor: MyColor.darkText,
    displayColor: MyColor.darkText,
  ).copyWith(
    bodySmall: themeLight.textTheme.bodySmall?.copyWith(
      color: MyColor.darkHint,
    ),
    labelSmall: themeLight.textTheme.labelSmall?.copyWith(
      color: MyColor.darkHint,
    ),
  ),
  dividerTheme: const DividerThemeData(
    color: MyColor.darkDivider,
    thickness: 1,
    space: 1,
  ),
  dividerColor: MyColor.darkDivider,
  inputDecorationTheme: themeLight.inputDecorationTheme.copyWith(
    fillColor: MyColor.darkField,
    hintStyle: textStyleDefault.copyWith(
      fontSize: 12,
      color: MyColor.darkHint,
    ),
    labelStyle: textStyleDefault.copyWith(
      fontSize: 12,
      color: MyColor.darkHint,
    ),
    prefixIconColor: MyColor.darkIcon,
    suffixIconColor: MyColor.darkHint,
    focusedBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(14),
      borderSide: const BorderSide(color: MyColor.darkPrimary, width: 1.2),
    ),
  ),
  elevatedButtonTheme: ElevatedButtonThemeData(
    style: ElevatedButton.styleFrom(
      backgroundColor: MyColor.darkPrimary,
      foregroundColor: Colors.black,
      minimumSize: const Size(double.infinity, 50),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(30),
      ),
      elevation: 0,
      textStyle: textStyleDefault.copyWith(
        fontSize: 16,
        fontWeight: FontWeight.w700,
      ),
    ),
  ),
  iconTheme: const IconThemeData(
    color: MyColor.darkIcon,
    size: 20,
  ),
  popupMenuTheme: PopupMenuThemeData(
    color: MyColor.darkSurface,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(14),
    ),
  ),
  textSelectionTheme: TextSelectionThemeData(
    cursorColor: MyColor.darkPrimary,
    selectionColor: MyColor.darkPrimary.withValues(alpha: 0.3),
    selectionHandleColor: MyColor.darkPrimary,
  ),
  extensions: const [
    ThemeOther(
      shadow: MyColor.darkShadow,
      field: MyColor.darkField,
      divider: MyColor.darkDivider,
      icon: MyColor.darkIcon,
      primaryGradient: MyColor.primaryGradient,
      secondaryGradient: MyColor.secondaryGradient,
    ),
  ],
);

@immutable
class ThemeOther extends ThemeExtension<ThemeOther> {
  final Color shadow;
  final Color field;
  final Color divider;
  final Color icon;
  final LinearGradient primaryGradient;
  final LinearGradient secondaryGradient;

  const ThemeOther({
    required this.shadow,
    required this.field,
    required this.divider,
    required this.icon,
    required this.primaryGradient,
    required this.secondaryGradient,
  });

  @override
  ThemeOther copyWith({
    Color? shadow,
    Color? field,
    Color? divider,
    Color? icon,
    LinearGradient? primaryGradient,
    LinearGradient? secondaryGradient,
  }) {
    return ThemeOther(
      shadow: shadow ?? this.shadow,
      field: field ?? this.field,
      divider: divider ?? this.divider,
      icon: icon ?? this.icon,
      primaryGradient: primaryGradient ?? this.primaryGradient,
      secondaryGradient: secondaryGradient ?? this.secondaryGradient,
    );
  }

  @override
  ThemeOther lerp(
    ThemeExtension<ThemeOther>? other,
    double t,
  ) {
    if (other is! ThemeOther) return this;
    return ThemeOther(
      shadow: Color.lerp(shadow, other.shadow, t)!,
      field: Color.lerp(field, other.field, t)!,
      divider: Color.lerp(divider, other.divider, t)!,
      icon: Color.lerp(icon, other.icon, t)!,
      primaryGradient: (Gradient.lerp(primaryGradient, other.primaryGradient, t) as LinearGradient?) ?? primaryGradient,
      secondaryGradient: (Gradient.lerp(secondaryGradient, other.secondaryGradient, t) as LinearGradient?) ?? secondaryGradient,
    );
  }
}

extension BuildContextThemeExtension on BuildContext {
  ThemeOther get themeOther => Theme.of(this).extension<ThemeOther>()!;
}
