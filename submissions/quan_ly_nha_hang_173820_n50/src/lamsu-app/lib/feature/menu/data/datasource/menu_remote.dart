import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/menu/data/model/model_menu_response.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class MenuRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelMenuResponse>> getMenus({
    int page = 1,
    int limit = 50,
    String? category,
    String? search,
    bool? isAvailable,
    bool? isFeatured,
  }) {
    return _service.get(
      endpoint: '/api/menu',
      query: {
        'page': page,
        'limit': limit,
        if (category != null && category.isNotEmpty && category != 'all') 'category': category,
        if (search != null && search.isNotEmpty) 'search': search,
        'isAvailable': ?isAvailable,
        'isFeatured': ?isFeatured,
      },
      fromJson: (json) => ModelMenuResponse.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelCategoryResponse>> getCategories() {
    return _service.get(
      endpoint: '/api/menu/categories',
      fromJson: (json) => ModelCategoryResponse.fromJson(json),
      withToken: true,
    );
  }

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
    return _service.post(
      endpoint: '/api/menu',
      data: {
        'name': name,
        'price': price,
        'category': category,
        'discountPrice': ?discountPrice,
        'unit': (unit != null && unit.isNotEmpty) ? unit : 'phần',
        'description': description ?? '',
        'imageUrl': imageUrl ?? '',
        'isAvailable': isAvailable,
        'isFeatured': isFeatured,
      },
      withToken: true,
    );
  }

  Future<Result<dynamic>> updateMenu({
    required String idMenu,
    required Map<String, dynamic> data,
  }) {
    return _service.put(
      endpoint: '/api/menu/$idMenu',
      data: data,
      withToken: true,
    );
  }

  Future<Result<dynamic>> updateMenuStatus({
    required String idMenu,
    required bool isAvailable,
  }) {
    return _service.patch(
      endpoint: '/api/menu/$idMenu/status',
      data: {
        'isAvailable': isAvailable,
      },
      withToken: true,
    );
  }

  Future<Result<dynamic>> deleteMenu(String idMenu) {
    return _service.delete(
      endpoint: '/api/menu/$idMenu',
      withToken: true,
    );
  }

  Future<Result<String>> uploadImage({
    required String dataUri,
    required String fileName,
  }) {
    return _service.post<String>(
      endpoint: '/api/upload',
      data: {
        'dataUri': dataUri,
        'fileName': fileName,
      },
      fromJson: (json) {
        if (json is Map && json['data'] != null && json['data']['url'] != null) {
          return json['data']['url'].toString();
        }
        return '';
      },
      withToken: true,
    );
  }
}
