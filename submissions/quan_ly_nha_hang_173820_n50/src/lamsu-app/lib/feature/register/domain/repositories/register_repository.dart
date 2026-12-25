// ignore_for_file: unused_import
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/register/domain/entities/register_entity.dart';

abstract interface class RegisterRepository {
  Future<Result<RegisterEntity>> registerAPI({
    String? email,
    String? password,
    String? username,
    String? phone,
    String? displayName,
    String? role,
    String? tableId,
    String? branchId
  });
}