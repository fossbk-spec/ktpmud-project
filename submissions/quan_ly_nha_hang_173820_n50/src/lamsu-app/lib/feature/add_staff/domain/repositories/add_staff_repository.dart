import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/add_staff/domain/entities/add_staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';

abstract interface class AddStaffRepository {
  Future<Result<AddStaffEntity>> createStaff({
    required String fullName,
    required String numberPhone,
    String? email,
    String? branchId,
    String? position,
    num? salary,
    String? cccd,
    String? address,
    String? dateOfBirth,
    String? status,
    String? notes,
    String? hireDate,
  });

  Future<Result<AddStaffEntity>> updateStaff({
    required String idStaff,
    required String fullName,
    required String numberPhone,
    String? email,
    String? branchId,
    String? position,
    num? salary,
    String? cccd,
    String? address,
    String? dateOfBirth,
    String? status,
    String? notes,
    String? hireDate,
  });

  Future<Result<List<StaffPositionEntity>>> getStaffPositions();
}
