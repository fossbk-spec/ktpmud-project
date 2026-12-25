import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/change_password/data/model/model_change_password.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class ChangePasswordRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelChangePassword>> changePassword({
    required String oldPassword,
    required String newPassword,
  }) {
    return _service.put(
      endpoint: '/api/auth/me/change-password',
      data: {
        'oldPassword': oldPassword,
        'newPassword': newPassword,
      },
      fromJson: (json) => ModelChangePassword.fromJson(json),
      withToken: true,
    );
  }
}
