import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/lamsu_layout/data/model/model_roles.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class LamsuLayoutRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelRoles>> getRolesAPI() {
    return _service.get(
      endpoint: "/api/auth/roles",
      withToken: true,
      fromJson: (json) => ModelRoles.fromJson(json),
    );
  }
}
