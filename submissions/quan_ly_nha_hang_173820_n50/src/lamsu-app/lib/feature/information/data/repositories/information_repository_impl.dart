import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/information/data/datasource/information_remote.dart';
import 'package:lamsu_app/feature/information/domain/repositories/information_repository.dart';
import 'package:lamsu_app/feature/setting/data/model/model_user.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';

@LazySingleton(as: InformationRepository)
class InformationRepositoryImpl implements InformationRepository {
  final InformationRemote _remote;

  const InformationRepositoryImpl(this._remote);

  @override
  Future<Result<UserEntity>> updateInformation({
    required String displayName,
    required String numberPhone,
    String? role,
    String? status,
  }) {
    return _remote
        .updateInformation(
          displayName: displayName,
          numberPhone: numberPhone,
          role: role,
          status: status,
        )
        .toEntity();
  }
}
