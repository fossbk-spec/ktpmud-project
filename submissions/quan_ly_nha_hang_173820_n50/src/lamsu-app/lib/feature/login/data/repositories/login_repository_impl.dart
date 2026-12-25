import 'package:lamsu_app/feature/login/data/datasource/login_remote.dart';
import 'package:lamsu_app/feature/login/data/model/model_login.dart';
import 'package:lamsu_app/feature/login/domain/entities/login_entity.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/login/domain/repositories/login_repository.dart';

@LazySingleton(as: LoginRepository)
class LoginRepositoryImpl implements LoginRepository {
  final LoginRemote _remote;

  const LoginRepositoryImpl(this._remote);

  @override
  Future<Result<LoginEntity>> loginAPI({
    String? email,
    String? password,
    String? username,
    String? phone
  }) async {
    final remoteResult = await _remote.loginAPI(
      username: username,
      password: password,
      email: email,
      phone: phone
    );
    return remoteResult.toEntity();
  }
}