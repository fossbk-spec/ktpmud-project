import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/menu/domain/entities/menu_entity.dart';

abstract interface class MenuRepository {
  Future<Result<MenuListEntity>> getMenus({
    int page = 1,
    int limit = 50,
    String? category,
    String? search,
    bool? isAvailable,
    bool? isFeatured,
  });

  Future<Result<List<String>>> getCategories();

  Future<Result<dynamic>> createMenu({
    required String name,
    required num price,
    required String category,
    num? discountPrice,
    String? unit,
    String? description,
    String? imageUrl,
    bool isAvailable = true,
    bool isFeatured = false,
  });

  Future<Result<dynamic>> updateMenu({
    required String idMenu,
    required Map<String, dynamic> data,
  });

  Future<Result<dynamic>> updateMenuStatus({
    required String idMenu,
    required bool isAvailable,
  });

  Future<Result<dynamic>> deleteMenu(String idMenu);

  Future<Result<String>> uploadImage({
    required String dataUri,
    required String fileName,
  });
}
