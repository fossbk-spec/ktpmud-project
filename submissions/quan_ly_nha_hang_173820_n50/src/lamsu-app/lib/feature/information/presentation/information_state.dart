import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';

part 'information_state.freezed.dart';

@freezed
abstract class InformationState with _$InformationState {
  const factory InformationState({
    UserEntity? user,
    @Default('staff') String role,
    @Default('active') String status,
    String? errorDisplayName,
    String? errorNumberPhone,
    String? errorRole,
    String? errorStatus,
    @Default(false) bool isSuccess,
  }) = _InformationState;
}
