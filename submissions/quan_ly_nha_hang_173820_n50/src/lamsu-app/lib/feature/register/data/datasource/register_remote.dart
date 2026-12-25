import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/register/data/model/model_register.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class RegisterRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelRegister>> registerAPI({
    String? email,
    String? password,
    String? username,
    String? phone,
    String? displayName,
    String? role,
    String? branchId,
    String? tableId,
  }) {
    return _service.post(
      endpoint: '/api/auth/register',
      data: {
        "password": password,
        "email": email,
        "username": username,
        "numberPhone": phone,
        "role": role,
        "branchId": branchId,
        "tableId": tableId,
        "displayName": displayName
      },
      fromJson: (json) => ModelRegister.fromJson(json),
    );
  }
}
