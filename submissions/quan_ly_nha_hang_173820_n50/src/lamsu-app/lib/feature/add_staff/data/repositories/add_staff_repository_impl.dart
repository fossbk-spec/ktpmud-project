import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/add_staff/data/datasource/add_staff_remote.dart';
import 'package:lamsu_app/feature/add_staff/data/model/model_add_staff.dart';
import 'package:lamsu_app/feature/add_staff/domain/entities/add_staff_entity.dart';
import 'package:lamsu_app/feature/add_staff/domain/repositories/add_staff_repository.dart';
import 'package:lamsu_app/feature/staff/data/model/model_staff_position.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';

@LazySingleton(as: AddStaffRepository)
class AddStaffRepositoryImpl implements AddStaffRepository {
  final AddStaffRemote _remote;

  const AddStaffRepositoryImpl(this._remote);

  @override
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
  }) {
    return _remote.createStaff(
      fullName: fullName,
      numberPhone: numberPhone,
      email: email,
      branchId: branchId,
      position: position,
      salary: salary,
      cccd: cccd,
      address: address,
      dateOfBirth: dateOfBirth,
      status: status,
      notes: notes,
      hireDate: hireDate,
    ).toEntity();
  }

  @override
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
  }) {
    return _remote.updateStaff(
      idStaff: idStaff,
      fullName: fullName,
      numberPhone: numberPhone,
      email: email,
      branchId: branchId,
      position: position,
      salary: salary,
      cccd: cccd,
      address: address,
      dateOfBirth: dateOfBirth,
      status: status,
      notes: notes,
      hireDate: hireDate,
    ).toEntity();
  }

  @override
  Future<Result<List<StaffPositionEntity>>> getStaffPositions() {
    return _remote.getStaffPositions().toEntity();
  }
}
