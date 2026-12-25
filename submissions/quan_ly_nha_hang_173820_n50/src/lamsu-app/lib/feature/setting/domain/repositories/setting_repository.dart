// ignore_for_file: unused_import
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';

abstract interface class SettingRepository {
  Future<Result<UserEntity>> infoAPI();
}
