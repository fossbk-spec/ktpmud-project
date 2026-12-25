import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';

abstract interface class BranchRepository {
  Future<Result<List<BranchItemEntity>>> getBranches({String? status, String? search});

  Future<Result<dynamic>> createBranch({
    required String branchCode,
    required String name,
    required String address,
    String? phone,
    String? openingTime,
    String? closingTime,
    String? description,
  });

  Future<Result<dynamic>> updateBranchStatus({
    required String branchId,
    required String status,
  });

  Future<Result<dynamic>> updateBranch({
    required String branchId,
    required Map<String, dynamic> body,
  });

  Future<Result<dynamic>> createBranchManager({
    required String branchId,
    required String displayName,
    required String email,
    required String password,
    String? phone,
  });

  Future<Result<dynamic>> removeBranchManager(String branchId);
}
