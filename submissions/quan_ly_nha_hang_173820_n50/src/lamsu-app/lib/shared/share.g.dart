// GENERATED CODE - DO NOT MODIFY BY HAND
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart'
    as public_type_0;
import 'package:flutter/foundation.dart';
import 'package:core_bloc/share/share.dart';

final publicApi = AppPublicApi();

class AppPublicApi {
  final _user = PublicValue<public_type_0.UserEntity?>();
  public_type_0.UserEntity? get user => _user.value;
  Stream<public_type_0.UserEntity?> get userStream => _user.stream;
  ValueListenable<public_type_0.UserEntity?> get userListenable => _user;
  Object? _ownerSettingBloc;
  void bindSettingBloc(Object owner) {
    if (_ownerSettingBloc != null) {
      throw StateError("SettingBloc already active");
    }
    _ownerSettingBloc = owner;
  }

  void publishSettingBloc(
    Object owner, {
    required public_type_0.UserEntity? user,
  }) {
    if (!identical(_ownerSettingBloc, owner)) return;
    _user.publish(user);
  }

  void unbindSettingBloc(Object owner) {
    if (!identical(_ownerSettingBloc, owner)) return;
    _ownerSettingBloc = null;
    _user.disconnect();
  }
}
