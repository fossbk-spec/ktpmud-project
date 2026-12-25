// ignore_for_file: unused_import
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/lamsu_layout/domain/entities/roles_entity.dart';

abstract interface class LamsuLayoutRepository {

  Future<Result<RolesEntity>> getRolesAPI();

}
