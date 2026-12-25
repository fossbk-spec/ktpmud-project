import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/add_staff/domain/entities/add_staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';

part 'add_staff_state.freezed.dart';

@freezed
abstract class AddStaffState with _$AddStaffState {
  const factory AddStaffState({
    @Default('waiter') String selectedPosition,
    @Default('active') String selectedStatus,
    @Default([]) List<StaffPositionEntity> positions,
    DateTime? hireDate,
    DateTime? dateOfBirth,
    String? errorFullName,
    String? errorNumberPhone,
    String? errorEmail,
    String? errorCccd,
    String? errorSalary,
    @Default(false) bool isSubmitting,
    @Default(false) bool isSuccess,
    @Default(false) bool isEditMode,
    String? staffId,
    String? branchId,
    String? branchName,
    AddStaffEntity? createdStaff,
  }) = _AddStaffState;
}
