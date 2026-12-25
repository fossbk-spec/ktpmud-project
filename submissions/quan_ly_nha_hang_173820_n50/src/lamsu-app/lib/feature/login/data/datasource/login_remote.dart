import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/login/data/model/model_login.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class LoginRemote {

  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelLogin>> loginAPI({
    String? email,
    String? password,
    String? username,
    String? phone
  }) {
    return _service.post(
      endpoint: '/api/auth/login',
      data: {
        "password": password,
        "email": email,
        "username": username,
        "numberPhone": phone
      },
      fromJson: (json) => ModelLogin.fromJson(json),
    );
  }
}