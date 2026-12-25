import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/register_entity.dart';

class ModelRegister {
  @entityField
  String? status;
  String? message;
  @entityField
  String? accessToken;
  @entityField
  String? refreshToken;
  @entityField
  Data? data;

  ModelRegister(
      {this.status,
        this.message,
        this.accessToken,
        this.refreshToken,
        this.data});

  ModelRegister.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    accessToken = json['access_token'];
    refreshToken = json['refresh_token'];
    data = json['data'] != null ? Data.fromJson(json['data']) : null;
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['status'] = status;
    data['message'] = message;
    data['access_token'] = accessToken;
    data['refresh_token'] = refreshToken;
    if (this.data != null) {
      data['data'] = this.data!.toJson();
    }
    return data;
  }
}

class Data {
  String? email;
  String? displayName;
  String? numberPhone;
  String? role;
  String? status;
  String? createdAt;
  String? updatedAt;
  String? idUser;

  Data(
      {this.email,
        this.displayName,
        this.numberPhone,
        this.role,
        this.status,
        this.createdAt,
        this.updatedAt,
        this.idUser});

  Data.fromJson(Map<String, dynamic> json) {
    email = json['email'];
    displayName = json['displayName'];
    numberPhone = json['numberPhone'];
    role = json['role'];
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
    data['status'] = status;
    data['createdAt'] = createdAt;
    data['updatedAt'] = updatedAt;
    data['idUser'] = idUser;
    return data;
  }
}

extension RegisterEntityExtension on ModelRegister {
  RegisterEntity toEntity() {
    return RegisterEntity(
      status: status,
      accessToken: accessToken,
      refreshToken: refreshToken,
      data: data?.toEntity(),
    );
  }
}

extension ResultRegisterEntityExtension on Result<ModelRegister> {
  Result<RegisterEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultRegisterEntityExtension on Future<Result<ModelRegister>> {
  Future<Result<RegisterEntity>> toEntity() async => (await this).toEntity();
}

extension ListRegisterEntityExtension on List<ModelRegister> {
  List<RegisterEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListRegisterEntityExtension on Result<List<ModelRegister>> {
  Result<List<RegisterEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListRegisterEntityExtension on Future<Result<List<ModelRegister>>> {
  Future<Result<List<RegisterEntity>>> toEntity() async => (await this).toEntity();
}

extension DataEntityExtension on Data {
  DataEntity toEntity() {
    return DataEntity(
      email: email,
      displayName: displayName,
      numberPhone: numberPhone,
      role: role,
      status: status,
      createdAt: createdAt,
      updatedAt: updatedAt,
      idUser: idUser,
    );
  }
}

extension ResultDataEntityExtension on Result<Data> {
  Result<DataEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultDataEntityExtension on Future<Result<Data>> {
  Future<Result<DataEntity>> toEntity() async => (await this).toEntity();
}

extension ListDataEntityExtension on List<Data> {
  List<DataEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListDataEntityExtension on Result<List<Data>> {
  Result<List<DataEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListDataEntityExtension on Future<Result<List<Data>>> {
  Future<Result<List<DataEntity>>> toEntity() async => (await this).toEntity();
}
