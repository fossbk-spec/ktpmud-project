import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/branch/data/datasource/branch_remote.dart';
import 'package:lamsu_app/feature/branch/data/model/model_branch_response.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';
import 'package:lamsu_app/feature/branch/domain/repositories/branch_repository.dart';

@LazySingleton(as: BranchRepository)
class BranchRepositoryImpl implements BranchRepository {
  final BranchRemote _remote;

  BranchRepositoryImpl(this._remote);

  @override
  Future<Result<List<BranchItemEntity>>> getBranches({String? status, String? search}) {
    return _remote.getBranches(status: status, search: search).toEntity();
  }

  @override
  Future<Result<dynamic>> createBranch({
    required String branchCode,
    required String name,
    required String address,
    String? phone,
    String? openingTime,
    String? closingTime,
    String? description,
  }) {
    return _remote.createBranch(
      branchCode: branchCode,
      name: name,
      address: address,
      phone: phone,
      openingTime: openingTime,
      closingTime: closingTime,
      description: description,
    );
  }

  @override
  Future<Result<dynamic>> updateBranchStatus({
    required String branchId,
    required String status,
  }) {
    return _remote.updateBranchStatus(branchId: branchId, status: status);
  }

  @override
  Future<Result<dynamic>> updateBranch({
    required String branchId,
    required Map<String, dynamic> body,
  }) {
    return _remote.updateBranch(branchId: branchId, body: body);
  }

  @override
  Future<Result<dynamic>> createBranchManager({
    required String branchId,
    required String displayName,
    required String email,
    required String password,
    String? phone,
  }) {
    return _remote.createBranchManager(
      branchId: branchId,
      displayName: displayName,
      email: email,
      password: password,
      phone: phone,
    );
  }

  @override
  Future<Result<dynamic>> removeBranchManager(String branchId) {
    return _remote.removeBranchManager(branchId);
  }
}
