import 'package:flutter/material.dart';
import 'package:lamsu_app/common/extension.dart';

class LamsuSearchInput extends StatefulWidget {
  final TextEditingController? controller;
  final String hintText;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final VoidCallback? onClear;
  final Widget? trailing;
  final bool autoFocus;
  final bool enabled;
  final EdgeInsetsGeometry padding;

  const LamsuSearchInput({
    super.key,
    this.controller,
    this.hintText = 'Tìm kiếm...',
    this.onChanged,
    this.onSubmitted,
    this.onClear,
    this.trailing,
    this.autoFocus = false,
    this.enabled = true,
    this.padding = EdgeInsets.zero,
  });

  @override
  State<LamsuSearchInput> createState() => _LamsuSearchInputState();
}

class _LamsuSearchInputState extends State<LamsuSearchInput> {
  late TextEditingController _controller;
  bool _isLocalController = false;
  bool _hasText = false;

  @override
  void initState() {
    super.initState();
    if (widget.controller != null) {
      _controller = widget.controller!;
    } else {
      _controller = TextEditingController();
      _isLocalController = true;
    }
    _hasText = _controller.text.isNotEmpty;
    _controller.addListener(_handleTextChange);
  }

  @override
  void didUpdateWidget(covariant LamsuSearchInput oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.controller != oldWidget.controller) {
      if (_isLocalController) {
        _controller.removeListener(_handleTextChange);
        _controller.dispose();
        _isLocalController = false;
      } else {
        oldWidget.controller?.removeListener(_handleTextChange);
      }

      if (widget.controller != null) {
        _controller = widget.controller!;
      } else {
        _controller = TextEditingController();
        _isLocalController = true;
      }
      _controller.addListener(_handleTextChange);
      _hasText = _controller.text.isNotEmpty;
    }
  }

  void _handleTextChange() {
    final hasText = _controller.text.isNotEmpty;
    if (hasText != _hasText) {
      setState(() {
        _hasText = hasText;
      });
    }
  }

  void _clear() {
    _controller.clear();
    widget.onChanged?.call('');
    widget.onClear?.call();
  }

  @override
  void dispose() {
    _controller.removeListener(_handleTextChange);
    if (_isLocalController) {
      _controller.dispose();
    }
    super.dispose();
  }

  static final _border = OutlineInputBorder(
    borderRadius: BorderRadius.circular(12),
    borderSide: BorderSide.none,
  );

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: widget.padding,
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _controller,
              autofocus: widget.autoFocus,
              enabled: widget.enabled,
              style: context.textNormal.setSize(14),
              textAlignVertical: TextAlignVertical.center,
              onChanged: widget.onChanged,
              onSubmitted: widget.onSubmitted,
              decoration: InputDecoration(
                isCollapsed: true,
                filled: true,
                border: _border,
                focusedBorder: _border,
                enabledBorder: _border,
                errorBorder: _border,
                disabledBorder: _border,
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 14,
                ),
                hintText: widget.hintText,
                hintStyle: context.textNormal
                    .setColor(context.hint)
                    .setSize(14),
                prefixIcon: Padding(
                  padding: const EdgeInsets.only(left: 14, right: 10),
                  child: Icon(
                    Icons.search_rounded,
                    color: context.hint,
                    size: 22,
                  ),
                ),
                prefixIconConstraints: const BoxConstraints(
                  minWidth: 46,
                  minHeight: 22,
                ),
                suffixIcon: _hasText
                    ? GestureDetector(
                  onTap: _clear,
                  behavior: HitTestBehavior.opaque,
                  child: Padding(
                    padding: const EdgeInsets.only(right: 12),
                    child: Icon(
                      Icons.cancel_rounded,
                      size: 18,
                      color: context.hint,
                    ),
                  ),
                )
                    : null,
                suffixIconConstraints: const BoxConstraints(
                  minWidth: 36,
                  minHeight: 20,
                ),
              ),
            ),
          ),
          if (widget.trailing != null) ...[
            const SizedBox(width: 10),
            widget.trailing!,
          ],
        ],
      ),
    );
  }
}
