import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:lamsu_app/feature/menu/domain/entities/menu_entity.dart';

part 'menu_state.freezed.dart';

@freezed
abstract class MenuState with _$MenuState {
  const factory MenuState({
    MenuListEntity? menuResponse,
    @Default([]) List<MenuItemEntity> items,
    @Default(['all']) List<String> categories,
    @Default('all') String selectedCategory,
    @Default('all') String availabilityFilter, // 'all', 'available', 'unavailable'
    @Default('') String searchKeyword,
    @Default(false) bool isLoading,
    @Default(false) bool isActionLoading,
  }) = _MenuState;
}
