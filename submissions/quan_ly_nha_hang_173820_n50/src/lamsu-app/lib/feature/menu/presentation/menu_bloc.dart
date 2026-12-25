import 'dart:async';
import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/image_isolate_service.dart';
import 'package:lamsu_app/feature/menu/domain/entities/menu_entity.dart';
import 'package:lamsu_app/feature/menu/domain/repositories/menu_repository.dart';
import 'package:lamsu_app/feature/menu/presentation/menu_state.dart';

part 'menu_event.dart';

@injectable
class MenuBloc extends BaseBloc<MenuEvent, MenuState> {
  final MenuRepository _repository;
  final TextEditingController searchController = TextEditingController();
  Timer? _searchDebounce;

  MenuBloc(this._repository) : super(const MenuState()) {
    on<LoadMenuEvent>(_onLoadMenu);
    on<LoadCategoriesEvent>(_onLoadCategories);
    on<RefreshMenuEvent>(_onRefreshMenu);
    on<SearchMenuEvent>(_onSearchMenu);
    on<FilterCategoryMenuEvent>(_onFilterCategory);
    on<FilterAvailabilityMenuEvent>(_onFilterAvailability);
    on<ToggleMenuStatusEvent>(_onToggleMenuStatus);
    on<DeleteMenuEvent>(_onDeleteMenu);
    on<CreateMenuSubmitEvent>(_onCreateMenuSubmit);
    on<UpdateMenuSubmitEvent>(_onUpdateMenuSubmit);

    add(const LoadCategoriesEvent());
    add(const LoadMenuEvent());
  }

  Future<void> _fetchMenus({
    required Emitter<MenuState> emit,
    String? category,
    String? search,
    String? availability,
    bool isLoading = true,
  }) async {
    final targetCategory = category ?? state.selectedCategory;
    final targetSearch = search ?? state.searchKeyword;
    final targetAvailability = availability ?? state.availabilityFilter;

    bool? isAvailableBool;
    if (targetAvailability == 'available') {
      isAvailableBool = true;
    } else if (targetAvailability == 'unavailable') {
      isAvailableBool = false;
    }

    emit(state.copyWith(
      selectedCategory: targetCategory,
      searchKeyword: targetSearch,
      availabilityFilter: targetAvailability,
      isLoading: isLoading,
    ));

    await runNetworkCatching<MenuListEntity>(
      action: () => _repository.getMenus(
        page: 1,
        limit: 100,
        category: targetCategory == 'all' ? null : targetCategory,
        search: targetSearch.trim().isEmpty ? null : targetSearch.trim(),
        isAvailable: isAvailableBool,
      ),
      loadingType: isLoading ? LoadingNetworkType.normal : LoadingNetworkType.none,
      onSuccess: (data) {
        emit(state.copyWith(
          menuResponse: data,
          items: data.items,
          isLoading: false,
        ));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isLoading: false));
      },
    );
  }

  Future<void> _onLoadMenu(
    LoadMenuEvent event,
    Emitter<MenuState> emit,
  ) async {
    await _fetchMenus(
      emit: emit,
      category: event.category,
      search: event.search,
      availability: event.availability,
      isLoading: event.isLoading,
    );
  }

  Future<void> _onLoadCategories(
    LoadCategoriesEvent event,
    Emitter<MenuState> emit,
  ) async {
    await runNetworkCatching<List<String>>(
      action: () => _repository.getCategories(),
      loadingType: LoadingNetworkType.none,
      onSuccess: (cats) {
        final uniqueCats = <String>['all'];
        for (final c in cats) {
          if (c.trim().isNotEmpty && !uniqueCats.contains(c.trim())) {
            uniqueCats.add(c.trim());
          }
        }
        emit(state.copyWith(categories: uniqueCats));
      },
    );
  }

  Future<void> _onRefreshMenu(
    RefreshMenuEvent event,
    Emitter<MenuState> emit,
  ) async {
    add(const LoadCategoriesEvent());
    await _fetchMenus(emit: emit, isLoading: false);
  }

  void _onSearchMenu(
    SearchMenuEvent event,
    Emitter<MenuState> emit,
  ) {
    _searchDebounce?.cancel();
    final query = event.query;
    emit(state.copyWith(searchKeyword: query));
    _searchDebounce = Timer(const Duration(milliseconds: 350), () {
      add(LoadMenuEvent(search: query, isLoading: false));
    });
  }

  Future<void> _onFilterCategory(
    FilterCategoryMenuEvent event,
    Emitter<MenuState> emit,
  ) async {
    await _fetchMenus(
      emit: emit,
      category: event.category,
      isLoading: false,
    );
  }

  Future<void> _onFilterAvailability(
    FilterAvailabilityMenuEvent event,
    Emitter<MenuState> emit,
  ) async {
    await _fetchMenus(
      emit: emit,
      availability: event.availability,
      isLoading: false,
    );
  }

  Future<void> _onToggleMenuStatus(
    ToggleMenuStatusEvent event,
    Emitter<MenuState> emit,
  ) async {
    final currentItems = List<MenuItemEntity>.from(state.items);
    final targetId = event.item.idMenu;
    if (targetId == null) return;

    // Optimistic UI update
    final index = currentItems.indexWhere((it) => it.idMenu == targetId);
    if (index != -1) {
      final updatedItem = MenuItemEntity(
        idMenu: event.item.idMenu,
        name: event.item.name,
        description: event.item.description,
        price: event.item.price,
        discountPrice: event.item.discountPrice,
        unit: event.item.unit,
        category: event.item.category,
        imageUrl: event.item.imageUrl,
        isAvailable: event.isAvailable,
        isFeatured: event.item.isFeatured,
        isDeleted: event.item.isDeleted,
      );
      currentItems[index] = updatedItem;
      emit(state.copyWith(items: currentItems));
    }

    await runNetworkCatching<dynamic>(
      action: () => _repository.updateMenuStatus(
        idMenu: targetId,
        isAvailable: event.isAvailable,
      ),
      loadingType: LoadingNetworkType.none,
      onFailure: (code, message, res) {
        // Revert on failure
        add(const LoadMenuEvent(isLoading: false));
      },
    );
  }

  Future<void> _onDeleteMenu(
    DeleteMenuEvent event,
    Emitter<MenuState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));
    await runNetworkCatching<dynamic>(
      action: () => _repository.deleteMenu(event.idMenu),
      loadingType: LoadingNetworkType.normal,
      onSuccess: (_) {
        emit(state.copyWith(
          isActionLoading: false,
          items: state.items.where((it) => it.idMenu != event.idMenu).toList(),
        ));
        event.onSuccess?.call();
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        event.onError?.call(message);
      },
    );
  }

  Future<void> _onCreateMenuSubmit(
    CreateMenuSubmitEvent event,
    Emitter<MenuState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));
    String? finalImageUrl = event.imageUrl;

    if (event.localImage != null) {
      final uploadRes = await _repository.uploadImage(
        dataUri: event.localImage!.dataUri,
        fileName: event.localImage!.fileName,
      );
      if (uploadRes is Success<String> && uploadRes.value.isNotEmpty) {
        finalImageUrl = uploadRes.value;
      } else {
        finalImageUrl = event.localImage!.dataUri;
      }
    }

    await runNetworkCatching<dynamic>(
      action: () => _repository.createMenu(
        name: event.name,
        price: event.price,
        category: event.category,
        discountPrice: event.discountPrice,
        unit: event.unit,
        description: event.description,
        imageUrl: finalImageUrl,
        isAvailable: event.isAvailable,
        isFeatured: event.isFeatured,
      ),
      loadingType: LoadingNetworkType.normal,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        event.onSuccess?.call();
        add(const LoadCategoriesEvent());
        add(const LoadMenuEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        event.onError?.call(message);
      },
    );
  }

  Future<void> _onUpdateMenuSubmit(
    UpdateMenuSubmitEvent event,
    Emitter<MenuState> emit,
  ) async {
    emit(state.copyWith(isActionLoading: true));
    final updateData = Map<String, dynamic>.from(event.data);

    if (event.localImage != null) {
      final uploadRes = await _repository.uploadImage(
        dataUri: event.localImage!.dataUri,
        fileName: event.localImage!.fileName,
      );
      if (uploadRes is Success<String> && uploadRes.value.isNotEmpty) {
        updateData['imageUrl'] = uploadRes.value;
      } else {
        updateData['imageUrl'] = event.localImage!.dataUri;
      }
    }

    await runNetworkCatching<dynamic>(
      action: () => _repository.updateMenu(
        idMenu: event.idMenu,
        data: updateData,
      ),
      loadingType: LoadingNetworkType.normal,
      onSuccess: (_) {
        emit(state.copyWith(isActionLoading: false));
        event.onSuccess?.call();
        add(const LoadCategoriesEvent());
        add(const LoadMenuEvent(isLoading: false));
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isActionLoading: false));
        event.onError?.call(message);
      },
    );
  }

  @override
  Future<void> close() {
    _searchDebounce?.cancel();
    searchController.dispose();
    return super.close();
  }
}
