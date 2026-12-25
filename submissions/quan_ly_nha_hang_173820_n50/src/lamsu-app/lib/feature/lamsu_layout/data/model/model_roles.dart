import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/roles_entity.dart';

class ModelRoles {
  String? status;
  String? message;
  List<Data>? data;
  @entityField
  List<String>? roles;

  ModelRoles({this.status, this.message, this.data, this.roles});

  ModelRoles.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] != null) {
      data = <Data>[];
      json['data'].forEach((v) {
        data!.add(Data.fromJson(v));
      });
    }
    roles = json['roles'].cast<String>();
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['status'] = status;
    data['message'] = message;
    if (this.data != null) {
      data['data'] = this.data!.map((v) => v.toJson()).toList();
    }
    data['roles'] = roles;
    return data;
  }
}

class Data {
  String? id;
  String? name;

  Data({this.id, this.name});

  Data.fromJson(Map<String, dynamic> json) {
    id = json['id'];
    name = json['name'];
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['id'] = id;
    data['name'] = name;
    return data;
  }
}

extension ModelRolesEntityExtension on ModelRoles {
  RolesEntity toEntity() {
    return RolesEntity(
      roles: roles,
    );
  }
}

extension ResultModelRolesEntityExtension on Result<ModelRoles> {
  Result<RolesEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelRolesEntityExtension on Future<Result<ModelRoles>> {
  Future<Result<RolesEntity>> toEntity() async => (await this).toEntity();
}

extension ListModelRolesEntityExtension on List<ModelRoles> {
  List<RolesEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListModelRolesEntityExtension on Result<List<ModelRoles>> {
  Result<List<RolesEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListModelRolesEntityExtension on Future<Result<List<ModelRoles>>> {
  Future<Result<List<RolesEntity>>> toEntity() async => (await this).toEntity();
}
