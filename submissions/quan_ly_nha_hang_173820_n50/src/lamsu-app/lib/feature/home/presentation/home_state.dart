import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/home/domain/entities/dashboard_entity.dart';
import 'package:lamsu_app/feature/home/domain/entities/list_branch_entity.dart';

part 'home_state.freezed.dart';

@freezed
abstract class HomeState with _$HomeState {
  const factory HomeState({
    ListBranchEntity? branch,
    DashboardOverviewEntity? overview,
    List<PeakHourEntity>? peakHours,
    List<BestSellerEntity>? bestSellers,
    List<OperationalAlertEntity>? alerts,
    String? selectedBranchId,
    @Default(false) bool isLoading,
  }) = _HomeState;
}
