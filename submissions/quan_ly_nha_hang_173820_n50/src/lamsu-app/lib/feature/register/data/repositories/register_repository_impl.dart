// ignore_for_file: unused_import, unused_field
import 'package:lamsu_app/feature/register/data/datasource/register_remote.dart';
import 'package:lamsu_app/feature/register/data/model/model_register.dart';
import 'package:lamsu_app/feature/register/domain/entities/register_entity.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/register/domain/repositories/register_repository.dart';

@LazySingleton(as: RegisterRepository)
class RegisterRepositoryImpl implements RegisterRepository {
  final RegisterRemote _remote;

  const RegisterRepositoryImpl(this._remote);

  @override
  Future<Result<RegisterEntity>> registerAPI({
    String? email,
    String? password,
    String? username,
    String? phone,
    String? displayName,
    String? role,
    String? branchId,
    String? tableId,
  }) async {
    final remoteResult = await _remote.registerAPI(
        username: username,
        password: password,
        email: email,
        phone: phone,
        displayName: displayName,
        role: role,
        branchId: branchId,
        tableId: tableId
    );
    return remoteResult.toEntity();
  }


}
