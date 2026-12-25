import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';

class ModelBranchResponse {
  String? status;
  String? message;
  List<BranchData>? data;

  ModelBranchResponse({this.status, this.message, this.data});

  ModelBranchResponse.fromJson(Map<String, dynamic> json) {
    status = json['status']?.toString();
    message = json['message']?.toString();
    if (json['data'] is List) {
      data = (json['data'] as List).map((v) => BranchData.fromJson(v)).toList();
    }
  }

  List<BranchItemEntity> toEntityList() =>
      data?.map((e) => e.toEntity()).toList() ?? [];
}

class BranchData {
  String? idBranch;
  String? branchCode;
  String? name;
  String? phone;
  String? address;
  String? province;
  String? ward;
  String? openingTime;
  String? closingTime;
  String? managerId;
  String? description;
  String? status;
  BranchManagerData? manager;

  BranchData({
    this.idBranch,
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
    this.manager,
  });

  BranchData.fromJson(Map<String, dynamic> json) {
    idBranch = (json['idBranch'] ?? json['_id'])?.toString();
    branchCode = json['branchCode']?.toString();
    name = json['name']?.toString();
    phone = json['phone']?.toString();
    address = json['address']?.toString();
    province = json['province']?.toString();
    ward = json['ward']?.toString();
    openingTime = json['openingTime']?.toString();
    closingTime = json['closingTime']?.toString();
    managerId = json['managerId']?.toString();
    description = json['description']?.toString();
    status = json['status']?.toString();
    if (json['manager'] != null) {
      manager = BranchManagerData.fromJson(json['manager']);
    }
  }

  BranchItemEntity toEntity() => BranchItemEntity(
        idBranch: idBranch,
        branchCode: branchCode,
        name: name,
        phone: phone,
        address: address,
        province: province,
        ward: ward,
        openingTime: openingTime,
        closingTime: closingTime,
        managerId: managerId,
        managerName: manager?.displayName ?? manager?.email,
        managerEmail: manager?.email,
        managerPhone: manager?.numberPhone,
        description: description,
        status: status,
      );
}

class BranchManagerData {
  String? displayName;
  String? email;
  String? numberPhone;

  BranchManagerData({this.displayName, this.email, this.numberPhone});

  BranchManagerData.fromJson(Map<String, dynamic> json) {
    displayName = json['displayName']?.toString();
    email = json['email']?.toString();
    numberPhone = json['numberPhone']?.toString();
  }
}

extension ResultModelBranchResponseExtension on Future<Result<ModelBranchResponse>> {
  Future<Result<List<BranchItemEntity>>> toEntity() async =>
      (await this).map((model) => model.toEntityList());
}
