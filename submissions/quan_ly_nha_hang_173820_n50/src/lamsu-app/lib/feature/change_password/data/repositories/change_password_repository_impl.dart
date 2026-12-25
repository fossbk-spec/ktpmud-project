import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/change_password/data/datasource/change_password_remote.dart';
import 'package:lamsu_app/feature/change_password/data/model/model_change_password.dart';
import 'package:lamsu_app/feature/change_password/domain/entities/change_password_entity.dart';
import 'package:lamsu_app/feature/change_password/domain/repositories/change_password_repository.dart';

@LazySingleton(as: ChangePasswordRepository)
class ChangePasswordRepositoryImpl implements ChangePasswordRepository {
  final ChangePasswordRemote _remote;

  const ChangePasswordRepositoryImpl(this._remote);

  @override
  Future<Result<ChangePasswordEntity>> changePassword({
    required String oldPassword,
    required String newPassword,
  }) {
    return _remote
        .changePassword(
          oldPassword: oldPassword,
          newPassword: newPassword,
        )
        .toEntity();
  }
}
