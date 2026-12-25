import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/staff/data/datasource/staff_remote.dart';
import 'package:lamsu_app/feature/staff/data/model/model_staff.dart';
import 'package:lamsu_app/feature/staff/data/model/model_staff_position.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';
import 'package:lamsu_app/feature/staff/domain/repositories/staff_repository.dart';

@LazySingleton(as: StaffRepository)
class StaffRepositoryImpl implements StaffRepository {
  final StaffRemote _remote;

  const StaffRepositoryImpl(this._remote);

  @override
  Future<Result<StaffEntity>> getStaffList({
    String? status,
    String? branchId,
    String? position,
    String? search,
  }) {
    return _remote.getStaffList(
      status: status,
      branchId: branchId,
      position: position,
      search: search,
    ).toEntity();
  }

  @override
  Future<Result<List<StaffPositionEntity>>> getStaffPositions() {
    return _remote.getStaffPositions().toEntity();
  }
}
