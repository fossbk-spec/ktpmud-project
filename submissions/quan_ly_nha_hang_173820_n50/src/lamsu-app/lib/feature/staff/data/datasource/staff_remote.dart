import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/staff/data/model/model_staff.dart';
import 'package:lamsu_app/feature/staff/data/model/model_staff_position.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class StaffRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelStaff>> getStaffList({
    String? status,
    String? branchId,
    String? position,
    String? search,
  }) {
    return _service.get(
      endpoint: '/api/staff',
      query: {
        if (status != null && status.isNotEmpty && status != 'all') 'status': status,
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
        if (position != null && position.isNotEmpty && position != 'all') 'position': position,
        if (search != null && search.isNotEmpty) 'search': search,
      },
      fromJson: (json) => ModelStaff.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelStaffPosition>> getStaffPositions() {
    return _service.get(
      endpoint: '/api/staff/positions',
      fromJson: (json) => ModelStaffPosition.fromJson(json),
      withToken: true,
    );
  }
}
