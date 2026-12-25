import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/menu/data/datasource/menu_remote.dart';
import 'package:lamsu_app/feature/menu/data/model/model_menu_response.dart';
import 'package:lamsu_app/feature/menu/domain/entities/menu_entity.dart';
import 'package:lamsu_app/feature/menu/domain/repositories/menu_repository.dart';

@LazySingleton(as: MenuRepository)
class MenuRepositoryImpl implements MenuRepository {
  final MenuRemote _remote;

  MenuRepositoryImpl(this._remote);

  @override
  Future<Result<MenuListEntity>> getMenus({
    int page = 1,
    int limit = 50,
    String? category,
    String? search,
    bool? isAvailable,
    bool? isFeatured,
  }) {
    return _remote
        .getMenus(
          page: page,
          limit: limit,
          category: category,
          search: search,
          isAvailable: isAvailable,
          isFeatured: isFeatured,
        )
        .toEntity();
  }

  @override
  Future<Result<List<String>>> getCategories() {
    return _remote.getCategories().toEntity();
  }

  @override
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
  }) {
    return _remote.createMenu(
      name: name,
      price: price,
      category: category,
      discountPrice: discountPrice,
      unit: unit,
      description: description,
      imageUrl: imageUrl,
      isAvailable: isAvailable,
      isFeatured: isFeatured,
    );
  }

  @override
  Future<Result<dynamic>> updateMenu({
    required String idMenu,
    required Map<String, dynamic> data,
  }) {
    return _remote.updateMenu(idMenu: idMenu, data: data);
  }

  @override
  Future<Result<dynamic>> updateMenuStatus({
    required String idMenu,
    required bool isAvailable,
  }) {
    return _remote.updateMenuStatus(idMenu: idMenu, isAvailable: isAvailable);
  }

  @override
  Future<Result<dynamic>> deleteMenu(String idMenu) {
    return _remote.deleteMenu(idMenu);
  }

  @override
  Future<Result<String>> uploadImage({
    required String dataUri,
    required String fileName,
  }) {
    return _remote.uploadImage(dataUri: dataUri, fileName: fileName);
  }
}
