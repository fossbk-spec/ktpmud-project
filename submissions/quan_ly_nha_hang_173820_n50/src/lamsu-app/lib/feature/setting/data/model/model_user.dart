import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/user_entity.dart';
class ModelUser {
  String? status;
  String? message;
  Data? data;

  ModelUser({this.status, this.message, this.data});

  ModelUser.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    data = json['data'] != null ? Data.fromJson(json['data']) : null;
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['status'] = status;
    data['message'] = message;
    if (this.data != null) {
      data['data'] = this.data!.toJson();
    }
    return data;
  }
}

class Data {
  @entityField
  String? email;
  @entityField
  String? displayName;
  @entityField
  String? numberPhone;
  @entityField
  String? role;
  @entityField
  String? branchId;
  @entityField
  String? status;
  @entityField
  String? createdAt;
  String? updatedAt;
  @entityField
  String? idUser;

  Data(
      {this.email,
        this.displayName,
        this.numberPhone,
        this.role,
        this.branchId,
        this.status,
        this.createdAt,
        this.updatedAt,
        this.idUser});

  Data.fromJson(Map<String, dynamic> json) {
    email = json['email'];
    displayName = json['displayName'];
    numberPhone = json['numberPhone'];
    role = json['role'];
    branchId = json['branchId'];
    status = json['status'];
    createdAt = json['createdAt'];
    updatedAt = json['updatedAt'];
    idUser = json['idUser'];
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['email'] = email;
    data['displayName'] = displayName;
    data['numberPhone'] = numberPhone;
    data['role'] = role;
    data['branchId'] = branchId;
    data['status'] = status;
    data['createdAt'] = createdAt;
    data['updatedAt'] = updatedAt;
    data['idUser'] = idUser;
    return data;
  }
}

extension DataEntityExtension on Data {
  UserEntity toEntity() {
    return UserEntity(
      email: email,
      displayName: displayName,
      numberPhone: numberPhone,
      role: role,
      branchId: branchId,
      status: status,
      createdAt: createdAt,
      idUser: idUser,
    );
  }
}

extension ResultDataEntityExtension on Result<Data> {
  Result<UserEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultDataEntityExtension on Future<Result<Data>> {
  Future<Result<UserEntity>> toEntity() async => (await this).toEntity();
}

extension ListDataEntityExtension on List<Data> {
  List<UserEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListDataEntityExtension on Result<List<Data>> {
  Result<List<UserEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListDataEntityExtension on Future<Result<List<Data>>> {
  Future<Result<List<UserEntity>>> toEntity() async => (await this).toEntity();
}

extension ModelUserEntityExtension on ModelUser {
  UserEntity toEntity() => data?.toEntity() ?? const UserEntity();
}

extension ResultModelUserEntityExtension on Result<ModelUser> {
  Result<UserEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelUserEntityExtension on Future<Result<ModelUser>> {
  Future<Result<UserEntity>> toEntity() async => (await this).toEntity();
}
