import 'package:freezed_annotation/freezed_annotation.dart';

part 'register_state.freezed.dart';

@freezed
abstract class RegisterState with _$RegisterState {
  const factory RegisterState({
    @Default(false) bool isShowPassword,
    @Default(false) bool isShowConfirmPassword,
    @Default(null) String? errorUsername,
    @Default(null) String? errorDisplayName,
    @Default(null) String? errorEmail,
    @Default(null) String? errorNumberPhone,
    @Default(null) String? errorPassword,
    @Default(null) String? errorConfirmPassword,
  }) = _RegisterState;
}
