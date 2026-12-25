import 'package:freezed_annotation/freezed_annotation.dart';

part 'login_state.freezed.dart';

/// ===========================================================================
/// How to update this Freezed State:
/// ===========================================================================
/// 1. Add fields into the factory constructor, e.g.:
///    const factory LoginState({
///      @Default('') String id,
///      @Default(false) bool isLoading,
///      String? errorMessage,
///    }) = _LoginState;
///
/// 2. Run build_runner to regenerate .freezed.dart:
///    - Fast / Target this module only:
///      dart run build_runner build --build-filter="lib/feature/login/presentation/**"
///
///    - Watch mode (auto-regenerates on save):
///      dart run build_runner watch --delete-conflicting-outputs
///
///    - Full project rebuild:
///      dart run build_runner build --delete-conflicting-outputs
/// ===========================================================================
@freezed
abstract class LoginState with _$LoginState {
  const factory LoginState({
    @Default(false) bool isShowPassword,
    @Default(null) String? errorUsername,
    @Default(null) String? errorPassword,
}) = _LoginState;
}
