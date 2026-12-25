import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';

part 'branch_state.freezed.dart';

@freezed
abstract class BranchState with _$BranchState {
  const factory BranchState({
    @Default([]) List<BranchItemEntity> branches,
    @Default('all') String statusFilter,
    @Default('') String searchQuery,
    @Default(false) bool isLoading,
    @Default(false) bool isActionLoading,
  }) = _BranchState;
}
