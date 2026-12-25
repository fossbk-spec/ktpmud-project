// ignore_for_file: unused_import, unused_field
import 'package:lamsu_app/feature/lamsu_layout/data/datasource/lamsu_layout_remote.dart';
import 'package:lamsu_app/feature/lamsu_layout/data/model/model_roles.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/lamsu_layout/domain/entities/roles_entity.dart';
import 'package:lamsu_app/feature/lamsu_layout/domain/repositories/lamsu_layout_repository.dart';

@LazySingleton(as: LamsuLayoutRepository)
class LamsuLayoutRepositoryImpl implements LamsuLayoutRepository {
  final LamsuLayoutRemote _remote;

  const LamsuLayoutRepositoryImpl(this._remote);

  @override
  Future<Result<RolesEntity>> getRolesAPI() async {
    final result = await _remote.getRolesAPI();
    return result.toEntity();
  }
}
