import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/menu/domain/entities/menu_entity.dart';

class ModelMenuResponse {
  String? status;
  String? message;
  MenuData? data;

  ModelMenuResponse({this.status, this.message, this.data});

  ModelMenuResponse.fromJson(Map<String, dynamic> json) {
    status = json['status']?.toString();
    message = json['message']?.toString();
    if (json['data'] is Map<String, dynamic>) {
      data = MenuData.fromJson(json['data']);
    }
  }

  MenuListEntity toEntity() => data?.toEntity() ?? const MenuListEntity();
}

class MenuData {
  List<MenuItemData>? items;
  PaginationData? pagination;

  MenuData({this.items, this.pagination});

  MenuData.fromJson(Map<String, dynamic> json) {
    if (json['items'] is List) {
      items = (json['items'] as List).map((v) => MenuItemData.fromJson(v)).toList();
    }
    if (json['pagination'] is Map<String, dynamic>) {
      pagination = PaginationData.fromJson(json['pagination']);
    }
  }

  MenuListEntity toEntity() => MenuListEntity(
        items: items?.map((e) => e.toEntity()).toList() ?? [],
        pagination: pagination?.toEntity() ?? const MenuPaginationEntity(),
      );
}

class MenuItemData {
  String? idMenu;
  String? name;
  String? description;
  num? price;
  num? discountPrice;
  String? unit;
  String? category;
  String? imageUrl;
  bool? isAvailable;
  bool? isFeatured;
  bool? isDeleted;

  MenuItemData({
    this.idMenu,
    this.name,
    this.description,
    this.price,
    this.discountPrice,
    this.unit,
    this.category,
    this.imageUrl,
    this.isAvailable,
    this.isFeatured,
    this.isDeleted,
  });

  MenuItemData.fromJson(Map<String, dynamic> json) {
    idMenu = (json['idMenu'] ?? json['_id'])?.toString();
    name = json['name']?.toString();
    description = json['description']?.toString();
    price = json['price'];
    discountPrice = json['discountPrice'];
    unit = json['unit']?.toString();
    category = json['category']?.toString();
    imageUrl = json['imageUrl']?.toString();
    isAvailable = json['isAvailable'] == true;
    isFeatured = json['isFeatured'] == true;
    isDeleted = json['isDeleted'] == true;
  }

  MenuItemEntity toEntity() => MenuItemEntity(
        idMenu: idMenu,
        name: name,
        description: description,
        price: price,
        discountPrice: discountPrice,
        unit: unit,
        category: category,
        imageUrl: imageUrl,
        isAvailable: isAvailable ?? true,
        isFeatured: isFeatured ?? false,
        isDeleted: isDeleted ?? false,
      );
}

class PaginationData {
  int? page;
  int? limit;
  int? total;
  int? totalPages;

  PaginationData({this.page, this.limit, this.total, this.totalPages});

  PaginationData.fromJson(Map<String, dynamic> json) {
    page = json['page'] is int ? json['page'] : int.tryParse(json['page']?.toString() ?? '1');
    limit = json['limit'] is int ? json['limit'] : int.tryParse(json['limit']?.toString() ?? '20');
    total = json['total'] is int ? json['total'] : int.tryParse(json['total']?.toString() ?? '0');
    totalPages = json['totalPages'] is int ? json['totalPages'] : int.tryParse(json['totalPages']?.toString() ?? '1');
  }

  MenuPaginationEntity toEntity() => MenuPaginationEntity(
        page: page ?? 1,
        limit: limit ?? 20,
        total: total ?? 0,
        totalPages: totalPages ?? 1,
      );
}

class ModelCategoryResponse {
  String? status;
  String? message;
  List<String>? data;

  ModelCategoryResponse({this.status, this.message, this.data});

  ModelCategoryResponse.fromJson(Map<String, dynamic> json) {
    status = json['status']?.toString();
    message = json['message']?.toString();
    if (json['data'] is List) {
      data = (json['data'] as List).map((e) => e.toString()).toList();
    }
  }

  List<String> toCategoryList() => data ?? [];
}

extension ResultModelMenuResponseExtension on Future<Result<ModelMenuResponse>> {
  Future<Result<MenuListEntity>> toEntity() async =>
      (await this).map((model) => model.toEntity());
}

extension ResultModelCategoryResponseExtension on Future<Result<ModelCategoryResponse>> {
  Future<Result<List<String>>> toEntity() async =>
      (await this).map((model) => model.toCategoryList());
}
