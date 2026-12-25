import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';

abstract interface class InformationRepository {

  Future<Result<UserEntity>> updateInformation({
    required String displayName,
    required String numberPhone,
    String? role,
    String? status,
  });
}
