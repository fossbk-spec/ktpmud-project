import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/branch/data/model/model_branch_response.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class BranchRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelBranchResponse>> getBranches({String? status, String? search}) {
    return _service.get(
      endpoint: '/api/branch',
      query: {
        if (status != null && status.isNotEmpty && status != 'all') 'status': status,
        if (search != null && search.isNotEmpty) 'search': search,
      },
      fromJson: (json) => ModelBranchResponse.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<dynamic>> createBranch({
    required String branchCode,
    required String name,
    required String address,
    String? phone,
    String? openingTime,
    String? closingTime,
    String? description,
  }) {
    return _service.post(
      endpoint: '/api/branch',
      data: {
        'branchCode': branchCode,
        'name': name,
        'address': address,
        if (phone != null && phone.isNotEmpty) 'phone': phone,
        if (openingTime != null && openingTime.isNotEmpty) 'openingTime': openingTime,
        if (closingTime != null && closingTime.isNotEmpty) 'closingTime': closingTime,
        if (description != null && description.isNotEmpty) 'description': description,
        'status': 'active',
      },
      withToken: true,
    );
  }

  Future<Result<dynamic>> updateBranchStatus({
    required String branchId,
    required String status,
  }) {
    return _service.put(
      endpoint: '/api/branch/$branchId/status',
      data: {
        'status': status,
      },
      withToken: true,
    );
  }

  Future<Result<dynamic>> updateBranch({
    required String branchId,
    required Map<String, dynamic> body,
  }) {
    return _service.put(
      endpoint: '/api/branch/$branchId',
      data: body,
      withToken: true,
    );
  }

  Future<Result<dynamic>> createBranchManager({
    required String branchId,
    required String displayName,
    required String email,
    required String password,
    String? phone,
  }) {
    return _service.post(
      endpoint: '/api/auth/register',
      data: {
        'role': 'manager',
        'branchId': branchId,
        'displayName': displayName,
        'email': email,
        'password': password,
        if (phone != null && phone.isNotEmpty) 'numberPhone': phone,
      },
      withToken: true,
    );
  }

  Future<Result<dynamic>> removeBranchManager(String branchId) {
    return _service.delete(
      endpoint: '/api/branch/$branchId/manager',
      withToken: true,
    );
  }
}
