class MenuItemEntity {
  final String? idMenu;
  final String? name;
  final String? description;
  final num? price;
  final num? discountPrice;
  final String? unit;
  final String? category;
  final String? imageUrl;
  final bool isAvailable;
  final bool isFeatured;
  final bool isDeleted;

  const MenuItemEntity({
    this.idMenu,
    this.name,
    this.description,
    this.price,
    this.discountPrice,
    this.unit,
    this.category,
    this.imageUrl,
    this.isAvailable = true,
    this.isFeatured = false,
    this.isDeleted = false,
  });

  bool get hasDiscount => discountPrice != null && discountPrice! > 0 && discountPrice! < (price ?? 0);
  num get effectivePrice => hasDiscount ? discountPrice! : (price ?? 0);
}

class MenuPaginationEntity {
  final int page;
  final int limit;
  final int total;
  final int totalPages;

  const MenuPaginationEntity({
    this.page = 1,
    this.limit = 20,
    this.total = 0,
    this.totalPages = 1,
  });
}

class MenuListEntity {
  final List<MenuItemEntity> items;
  final MenuPaginationEntity pagination;

  const MenuListEntity({
    this.items = const [],
    this.pagination = const MenuPaginationEntity(),
  });
}
