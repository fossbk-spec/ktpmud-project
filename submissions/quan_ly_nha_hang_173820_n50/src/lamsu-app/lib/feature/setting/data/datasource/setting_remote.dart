import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/setting/data/model/model_user.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class SettingRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelUser>> infoAPI() {
    return _service.get(
      endpoint: '/api/auth/me',
      fromJson: (json) => ModelUser.fromJson(json),
      withToken: true
    );
  }
}
