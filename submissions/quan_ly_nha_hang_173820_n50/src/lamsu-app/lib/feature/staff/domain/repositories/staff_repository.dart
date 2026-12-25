import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';

abstract interface class StaffRepository {
  Future<Result<StaffEntity>> getStaffList({
    String? status,
    String? branchId,
    String? position,
    String? search,
  });

  Future<Result<List<StaffPositionEntity>>> getStaffPositions();
}
