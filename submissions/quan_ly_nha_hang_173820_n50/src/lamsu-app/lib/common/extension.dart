import 'package:flutter/material.dart';
import 'package:lamsu_app/common/theme_config.dart';
import 'package:lamsu_app/res/my_color.dart';
import 'package:lamsu_app/res/my_shadow.dart';

extension Extension on BuildContext {

  TextStyle get _textStyle => TextStyle();

  TextStyle get textNormal =>
      Theme.of(this).textTheme.bodyMedium ?? _textStyle;

  TextStyle get textSmall {
    return Theme.of(this).textTheme.bodyMedium!.copyWith(
        fontSize: 12
    );
  }

  TextStyle get textBig {
    return (Theme.of(this).textTheme.bodyMedium ?? textStyleDefault).copyWith(
      fontSize: 20,
    );
  }


  // ===========================================================================
  // Theme & Colors (Tự động thích ứng Light / Dark mode theo Theme)
  // ===========================================================================
  ThemeData get _theme => Theme.of(this);
  ColorScheme get _colorScheme => _theme.colorScheme;
  ThemeOther? get _themeOther => _theme.extension<ThemeOther>();

  bool get isDark => _theme.brightness == Brightness.dark;

  Color get background => _theme.scaffoldBackgroundColor;
  Color get surface => _colorScheme.surface;
  Color get text => _colorScheme.onSurface;
  Color get hint => _theme.inputDecorationTheme.hintStyle?.color ?? (isDark ? MyColor.darkHint : MyColor.hint);
  Color get icon => _themeOther?.icon ?? _theme.iconTheme.color ?? (isDark ? MyColor.darkIcon : MyColor.icon);
  Color get field => _themeOther?.field ?? _theme.inputDecorationTheme.fillColor ?? (isDark ? MyColor.darkField : MyColor.field);
  Color get divider => _theme.dividerColor;
  Color get error => _colorScheme.error;
  Color get shadow => _themeOther?.shadow ?? (isDark ? MyColor.darkShadow : MyColor.shadow);

  Color get primary => _colorScheme.primary;
  Color get primaryLight => MyColor.primaryLight;
  Color get secondary => _colorScheme.secondary;
  Color get secondaryLight => MyColor.secondaryLight;

  LinearGradient get primaryGradient => _themeOther?.primaryGradient ?? MyColor.primaryGradient;
  LinearGradient get secondaryGradient => _themeOther?.secondaryGradient ?? MyColor.secondaryGradient;

  // ===========================================================================
  // Box Shadow (Quy chuẩn đổ bóng tối giản cho toàn app)
  // ===========================================================================
  List<BoxShadow> get boxShadow => MyShadow.boxShadow(this);
  List<BoxShadow> get boxShadowTop => MyShadow.top(this);
}

extension StyleCustom on TextStyle {

  TextStyle get light => copyWith(fontWeight: FontWeight.w300);

  TextStyle get regular => copyWith(fontWeight: FontWeight.w400);

  TextStyle get medium => copyWith(fontWeight: FontWeight.w500);

  TextStyle get semiBold => copyWith(fontWeight: FontWeight.w600);

  TextStyle get bold => copyWith(fontWeight: FontWeight.w700);

  TextStyle get italic {
    return copyWith(fontStyle: FontStyle.italic);
  }

  TextStyle setColor(Color? color) {
    return copyWith(color: color);
  }

  TextStyle setSize(double size) => copyWith(fontSize: size);

  TextStyle underline({Color color = MyColor.hint, double thickness = 1}) {
    return copyWith(
      decoration: TextDecoration.underline,
      decorationColor: color,
      decorationThickness: thickness,
    );
  }
//
// TextStyle lineThrough({Color color = Colors.black, double thickness = 0.5}) {
//   return copyWith(
//     decoration: TextDecoration.lineThrough,
//     decorationColor: color,
//     decorationThickness: thickness,
//   );
// }
}
