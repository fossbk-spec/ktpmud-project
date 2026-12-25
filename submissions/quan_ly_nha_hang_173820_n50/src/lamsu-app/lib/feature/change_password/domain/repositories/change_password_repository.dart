import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/change_password/domain/entities/change_password_entity.dart';

abstract interface class ChangePasswordRepository {
  Future<Result<ChangePasswordEntity>> changePassword({
    required String oldPassword,
    required String newPassword,
  });
}
