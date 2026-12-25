
import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';

part 'staff_state.freezed.dart';

@freezed
abstract class StaffState with _$StaffState {
  const factory StaffState({
    StaffEntity? staffResponse,
    @Default([]) List<DataEntity> staffs,
    @Default([]) List<DataEntity> filteredStaffs,
    @Default([]) List<StaffPositionEntity> positions,
    @Default('') String searchKeyword,
    @Default('all') String selectedPosition,
    @Default('all') String selectedStatus,
    String? selectedBranchId,
    String? selectedBranchName,
  }) = _StaffState;
}
