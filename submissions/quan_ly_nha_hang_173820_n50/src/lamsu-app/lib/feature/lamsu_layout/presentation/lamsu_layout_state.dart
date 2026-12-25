import 'package:freezed_annotation/freezed_annotation.dart';

part 'lamsu_layout_state.freezed.dart';

/// ===========================================================================
/// How to update this Freezed State:
/// ===========================================================================
/// 1. Add fields into the factory constructor, e.g.:
///    const factory LamsuLayoutState({
///      @Default('') String id,
///      @Default(false) bool isLoading,
///      String? errorMessage,
///    }) = _LamsuLayoutState;
///
/// 2. Run build_runner to regenerate .freezed.dart:
///    - Fast / Target this module only:
///      dart run build_runner build --build-filter="lib/feature/lamsu_layout/presentation/**"
///
///    - Watch mode (auto-regenerates on save):
///      dart run build_runner watch --delete-conflicting-outputs
///
///    - Full project rebuild:
///      dart run build_runner build --delete-conflicting-outputs
/// ===========================================================================
@freezed
abstract class LamsuLayoutState with _$LamsuLayoutState {
  const factory LamsuLayoutState({
    @Default(0) int pageIndex
  }) = _LamsuLayoutState;
}
