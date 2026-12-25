import 'package:freezed_annotation/freezed_annotation.dart';

part 'change_password_state.freezed.dart';

/// ===========================================================================
/// How to update this Freezed State:
/// ===========================================================================
/// 1. Add fields into the factory constructor, e.g.:
///    const factory ChangePasswordState({
///      @Default('') String id,
///      @Default(false) bool isLoading,
///      String? errorMessage,
///    }) = _ChangePasswordState;
///
/// 2. Run build_runner to regenerate .freezed.dart:
///    - Fast / Target this module only:
///      dart run build_runner build --build-filter="lib/feature/change_password/presentation/**"
///
///    - Watch mode (auto-regenerates on save):
///      dart run build_runner watch --delete-conflicting-outputs
///
///    - Full project rebuild:
///      dart run build_runner build --delete-conflicting-outputs
/// ===========================================================================
@freezed
abstract class ChangePasswordState with _$ChangePasswordState {
  const factory ChangePasswordState({
    @Default(false) bool isShowOldPassword,
    @Default(false) bool isShowNewPassword,
    @Default(false) bool isShowConfirmPassword,
    String? errorOldPassword,
    String? errorNewPassword,
    String? errorConfirmPassword,
    @Default(false) bool isSuccess,
  }) = _ChangePasswordState;
}
