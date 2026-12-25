import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/table/domain/entities/table_entity.dart';

part 'table_state.freezed.dart';

@freezed
abstract class TableState with _$TableState {
  const factory TableState({
    @Default([]) List<TableDataEntity> tables,
    @Default([]) List<TableDataEntity> filteredTables,
    @Default('all') String selectedStatus,
    int? selectedCapacity,
    @Default('') String searchKeyword,
    @Default(true) bool isGridView,
    @Default(false) bool isLoading,
    TableDataEntity? selectedTable,
    TableEntity? tableResponse,
  }) = _TableState;
}
