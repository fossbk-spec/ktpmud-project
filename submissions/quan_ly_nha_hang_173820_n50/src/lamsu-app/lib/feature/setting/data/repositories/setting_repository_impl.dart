// ignore_for_file: unused_import, unused_field
import 'package:lamsu_app/feature/setting/data/datasource/setting_remote.dart';
import 'package:lamsu_app/feature/setting/data/model/model_user.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';
import 'package:lamsu_app/feature/setting/domain/repositories/setting_repository.dart';

@LazySingleton(as: SettingRepository)
class SettingRepositoryImpl implements SettingRepository {
  final SettingRemote _remote;

  const SettingRepositoryImpl(this._remote);

  @override
  Future<Result<UserEntity>> infoAPI() async {
    final result = await _remote.infoAPI();
    return result.toEntity();
  }
}
