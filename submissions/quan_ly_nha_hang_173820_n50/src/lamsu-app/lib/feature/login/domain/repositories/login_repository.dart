import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/login/domain/entities/login_entity.dart';

abstract interface class LoginRepository {
  Future<Result<LoginEntity>> loginAPI({
    String? email,
    String? password,
    String? username,
    String? phone
  });
}