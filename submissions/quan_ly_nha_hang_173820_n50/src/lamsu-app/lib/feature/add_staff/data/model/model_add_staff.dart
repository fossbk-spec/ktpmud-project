import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/add_staff_entity.dart';

class ModelAddStaff {
  String? status;
  String? message;
  Data? data;

  ModelAddStaff({this.status, this.message, this.data});

  ModelAddStaff.fromJson(Map<String, dynamic> json) {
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
  String? fullName;
  @entityField
  String? numberPhone;
  @entityField
  String? email;
  @entityField
  String? branchId;
  @entityField
  String? position;
  @entityField
  num? salary;
  @entityField
  String? cccd;
  @entityField
  String? address;
  @entityField
  String? dateOfBirth;
  @entityField
  String? status;
  @entityField
  String? notes;
  @entityField
  String? hireDate;
  @entityField
  String? idStaff;

  Data({
    this.fullName,
    this.numberPhone,
    this.email,
    this.branchId,
    this.position,
    this.salary,
    this.cccd,
    this.address,
    this.dateOfBirth,
    this.status,
    this.notes,
    this.hireDate,
    this.idStaff,
  });

  Data.fromJson(Map<String, dynamic> json) {
    fullName = json['fullName'];
    numberPhone = json['numberPhone'];
    email = json['email'];
    branchId = json['branchId'];
    position = json['position'];
    salary = json['salary'];
    cccd = json['cccd'];
    address = json['address'];
    dateOfBirth = json['dateOfBirth'];
    status = json['status'];
    notes = json['notes'];
    hireDate = json['hireDate'];
    idStaff = json['idStaff'];
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['fullName'] = fullName;
    data['numberPhone'] = numberPhone;
    data['email'] = email;
    data['branchId'] = branchId;
    data['position'] = position;
    data['salary'] = salary;
    data['cccd'] = cccd;
    data['address'] = address;
    data['dateOfBirth'] = dateOfBirth;
    data['status'] = status;
    data['notes'] = notes;
    data['hireDate'] = hireDate;
    data['idStaff'] = idStaff;
    return data;
  }
}

extension DataEntityExtension on Data {
  AddStaffEntity toEntity() {
    return AddStaffEntity(
      fullName: fullName,
      numberPhone: numberPhone,
      email: email,
      branchId: branchId,
      position: position,
      salary: salary,
      cccd: cccd,
      address: address,
      dateOfBirth: dateOfBirth,
      status: status,
      notes: notes,
      hireDate: hireDate,
      idStaff: idStaff,
    );
  }
}

extension ResultDataEntityExtension on Result<Data> {
  Result<AddStaffEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultDataEntityExtension on Future<Result<Data>> {
  Future<Result<AddStaffEntity>> toEntity() async => (await this).toEntity();
}

extension ListDataEntityExtension on List<Data> {
  List<AddStaffEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListDataEntityExtension on Result<List<Data>> {
  Result<List<AddStaffEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListDataEntityExtension on Future<Result<List<Data>>> {
  Future<Result<List<AddStaffEntity>>> toEntity() async => (await this).toEntity();
}

extension ModelAddStaffEntityExtension on ModelAddStaff {
  AddStaffEntity toEntity() => data?.toEntity() ?? const AddStaffEntity();
}

extension ResultModelAddStaffEntityExtension on Result<ModelAddStaff> {
  Result<AddStaffEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelAddStaffEntityExtension on Future<Result<ModelAddStaff>> {
  Future<Result<AddStaffEntity>> toEntity() async => (await this).toEntity();
}
