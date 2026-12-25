import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/list_branch_entity.dart';
class ModelListBranch {
  String? status;
  String? message;
  List<Data>? data;

  ModelListBranch({this.status, this.message, this.data});

  ModelListBranch.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    if (json['data'] != null) {
      data = <Data>[];
      json['data'].forEach((v) {
        data!.add(Data.fromJson(v));
      });
    }
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['status'] = status;
    data['message'] = message;
    if (this.data != null) {
      data['data'] = this.data!.map((v) => v.toJson()).toList();
    }
    return data;
  }
}

class Data {
  Location? location;
  String? branchCode;
  @entityField
  String? name;
  @entityField
  String? phone;
  @entityField
  String? address;
  String? province;
  String? ward;
  String? openingTime;
  String? closingTime;
  String? managerId;
  String? description;
  @entityField
  String? status;
  String? createdAt;
  String? updatedAt;
  @entityField
  String? idBranch;
  Manager? manager;

  Data(
      {this.location,
        this.branchCode,
        this.name,
        this.phone,
        this.address,
        this.province,
        this.ward,
        this.openingTime,
        this.closingTime,
        this.managerId,
        this.description,
        this.status,
        this.createdAt,
        this.updatedAt,
        this.idBranch,
        this.manager});

  Data.fromJson(Map<String, dynamic> json) {
    location = json['location'] != null
        ? Location.fromJson(json['location'])
        : null;
    branchCode = json['branchCode'];
    name = json['name'];
    phone = json['phone'];
    address = json['address'];
    province = json['province'];
    ward = json['ward'];
    openingTime = json['openingTime'];
    closingTime = json['closingTime'];
    managerId = json['managerId'];
    description = json['description'];
    status = json['status'];
    createdAt = json['createdAt'];
    updatedAt = json['updatedAt'];
    idBranch = json['idBranch'];
    manager =
    json['manager'] != null ? Manager.fromJson(json['manager']) : null;
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    if (location != null) {
      data['location'] = location!.toJson();
    }
    data['branchCode'] = branchCode;
    data['name'] = name;
    data['phone'] = phone;
    data['address'] = address;
    data['province'] = province;
    data['ward'] = ward;
    data['openingTime'] = openingTime;
    data['closingTime'] = closingTime;
    data['managerId'] = managerId;
    data['description'] = description;
    data['status'] = status;
    data['createdAt'] = createdAt;
    data['updatedAt'] = updatedAt;
    data['idBranch'] = idBranch;
    if (manager != null) {
      data['manager'] = manager!.toJson();
    }
    return data;
  }
}

class Location {
  double? latitude;
  double? longitude;

  Location({this.latitude, this.longitude});

  Location.fromJson(Map<String, dynamic> json) {
    latitude = json['latitude'];
    longitude = json['longitude'];
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['latitude'] = latitude;
    data['longitude'] = longitude;
    return data;
  }
}

class Manager {
  String? email;
  String? displayName;
  String? numberPhone;
  String? role;
  String? branchId;
  String? status;
  String? createdAt;
  String? updatedAt;
  String? idUser;

  Manager(
      {this.email,
        this.displayName,
        this.numberPhone,
        this.role,
        this.branchId,
        this.status,
        this.createdAt,
        this.updatedAt,
        this.idUser});

  Manager.fromJson(Map<String, dynamic> json) {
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
  ListBranchEntity toEntity() {
    return ListBranchEntity(
      name: name,
      phone: phone,
      address: address,
      status: status,
      idBranch: idBranch,
    );
  }
}

extension ResultDataEntityExtension on Result<Data> {
  Result<ListBranchEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultDataEntityExtension on Future<Result<Data>> {
  Future<Result<ListBranchEntity>> toEntity() async => (await this).toEntity();
}

extension ListDataEntityExtension on List<Data> {
  List<ListBranchEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListDataEntityExtension on Result<List<Data>> {
  Result<List<ListBranchEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListDataEntityExtension on Future<Result<List<Data>>> {
  Future<Result<List<ListBranchEntity>>> toEntity() async => (await this).toEntity();
}

extension ModelListBranchEntityExtension on ModelListBranch {
  List<ListBranchEntity> toEntity() => data?.map((e) => e.toEntity()).toList() ?? const [];
}

extension ResultModelListBranchEntityExtension on Result<ModelListBranch> {
  Result<List<ListBranchEntity>> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelListBranchEntityExtension on Future<Result<ModelListBranch>> {
  Future<Result<List<ListBranchEntity>>> toEntity() async => (await this).toEntity();
}
