import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/setting/data/model/model_user.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class InformationRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelUser>> updateInformation({
    required String displayName,
    required String numberPhone,
    String? role,
    String? status,
  }) {
    return _service.put(
      endpoint: '/api/auth/me',
      data: {
        'displayName': displayName,
        'numberPhone': numberPhone,
        'role': ?role,
        'status': ?status,
      },
      fromJson: (json) => ModelUser.fromJson(json),
      withToken: true,
    );
  }
}
