part of 'menu_bloc.dart';

sealed class MenuEvent {
  const MenuEvent();
}

final class LoadMenuEvent extends MenuEvent {
  final String? category;
  final String? search;
  final String? availability;
  final bool isLoading;
  final bool isRefresh;

  const LoadMenuEvent({
    this.category,
    this.search,
    this.availability,
    this.isLoading = true,
    this.isRefresh = false,
  });
}

final class LoadCategoriesEvent extends MenuEvent {
  const LoadCategoriesEvent();
}

final class RefreshMenuEvent extends MenuEvent {
  const RefreshMenuEvent();
}

final class SearchMenuEvent extends MenuEvent {
  final String query;
  const SearchMenuEvent(this.query);
}

final class FilterCategoryMenuEvent extends MenuEvent {
  final String category;
  const FilterCategoryMenuEvent(this.category);
}

final class FilterAvailabilityMenuEvent extends MenuEvent {
  final String availability; // 'all', 'available', 'unavailable'
  const FilterAvailabilityMenuEvent(this.availability);
}

final class ToggleMenuStatusEvent extends MenuEvent {
  final MenuItemEntity item;
  final bool isAvailable;
  const ToggleMenuStatusEvent({
    required this.item,
    required this.isAvailable,
  });
}

final class DeleteMenuEvent extends MenuEvent {
  final String idMenu;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const DeleteMenuEvent({
    required this.idMenu,
    this.onSuccess,
    this.onError,
  });
}

final class CreateMenuSubmitEvent extends MenuEvent {
  final String name;
  final num price;
  final String category;
  final num? discountPrice;
  final String? unit;
  final String? description;
  final String? imageUrl;
  final ProcessedImageData? localImage;
  final bool isAvailable;
  final bool isFeatured;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const CreateMenuSubmitEvent({
    required this.name,
    required this.price,
    required this.category,
    this.discountPrice,
    this.unit,
    this.description,
    this.imageUrl,
    this.localImage,
    this.isAvailable = true,
    this.isFeatured = false,
    this.onSuccess,
    this.onError,
  });
}

final class UpdateMenuSubmitEvent extends MenuEvent {
  final String idMenu;
  final Map<String, dynamic> data;
  final ProcessedImageData? localImage;
  final VoidCallback? onSuccess;
  final void Function(String message)? onError;

  const UpdateMenuSubmitEvent({
    required this.idMenu,
    required this.data,
    this.localImage,
    this.onSuccess,
    this.onError,
  });
}
