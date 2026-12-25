import 'package:flutter/material.dart';
import 'package:lamsu_app/res/my_color.dart';
import 'package:lamsu_app/widget/lamsu_icon.dart';

class LamsuInput extends StatelessWidget {
  final TextEditingController? controller;
  final bool autoSelectAll;
  final Object? prefixIcon;
  final Widget? suffixIcon;
  final String? errorText;
  final String? hintText;
  final TextInputType? keyboardType;
  final bool obscureText, enabled;
  final Color? fillColor;
  final int? maxLines;
  final bool autofocus;
  final String? title;
  final ValueChanged<String>? onChanged;
  final VoidCallback? onEditingComplete;

  const LamsuInput({
    super.key,
    this.controller,
    this.autoSelectAll = false,
    this.prefixIcon,
    this.suffixIcon,
    this.errorText,
    this.title,
    this.hintText,
    this.keyboardType,
    this.obscureText = false,
    this.fillColor,
    this.maxLines = 1,
    this.autofocus = false,
    this.onChanged,
    this.enabled = true,
    this.onEditingComplete,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if(title != null) Text(title!, style: TextStyle(
          fontWeight: FontWeight.w600,
          color: Theme.of(context).textTheme.bodySmall?.color,
        )),
        TextField(
          controller: controller,
          onChanged: onChanged,
          onEditingComplete: onEditingComplete,
          autofocus: autofocus,
          obscureText: obscureText,
          keyboardType: keyboardType,
          maxLines: maxLines,
          enabled: enabled,
          onTap: autoSelectAll
              ? () => controller?.selection = TextSelection(
            baseOffset: 0,
            extentOffset: controller?.text.length ?? 0,
          ) : null,
          decoration: InputDecoration(
            hintText: hintText,
            fillColor: fillColor,
            errorText: errorText,
            errorStyle: TextStyle(height: 1, color: MyColor.error),
            prefixIcon: prefixIcon != null
                ? Padding(
              padding: const EdgeInsets.all(14.0),
              child: LamsuIcon(icon: prefixIcon!, size: 20),
            ) : null,
            suffixIcon: suffixIcon,
          ),
        ),
      ],
    );
  }
}

class SuffixIcon extends StatelessWidget {
  final Object icon;
  final Color? color;
  final VoidCallback? onPressed;

  const SuffixIcon({
    super.key,
    required this.icon,
    this.color,
    this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return IconButton(
      icon: LamsuIcon(icon: icon, color: color, size: 20),
      onPressed: onPressed,
    );
  }
}

