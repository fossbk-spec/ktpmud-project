import 'package:core_bloc/annotations/share.dart';
import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';

part 'setting_state.freezed.dart';

/// ===========================================================================
/// How to update this Freezed State:
/// ===========================================================================
/// 1. Add fields into the factory constructor, e.g.:
///    const factory SettingState({
///      @Default('') String id,
///      @Default(false) bool isLoading,
///      String? errorMessage,
///    }) = _SettingState;
///
/// 2. Run build_runner to regenerate .freezed.dart:
///    - Fast / Target this module only:
///      dart run build_runner build --build-filter="lib/feature/setting/presentation/**"
///
///    - Watch mode (auto-regenerates on save):
///      dart run build_runner watch --delete-conflicting-outputs
///
///    - Full project rebuild:
///      dart run build_runner build --delete-conflicting-outputs
/// ===========================================================================
@freezed
abstract class SettingState with _$SettingState {
  const factory SettingState({
    @PublicState() UserEntity? user
  }) = _SettingState;
}
