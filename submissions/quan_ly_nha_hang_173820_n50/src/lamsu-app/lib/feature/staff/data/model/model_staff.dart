import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/staff_entity.dart';
class ModelStaff {
  String? status;
  String? message;
  @entityField
  int? totalStaff;
  @entityField
  int? activeStaff;
  @entityField
  int? inactiveStaff;
  @entityField
  Statistic? statistic;
  @entityField
  List<Data>? data;

  ModelStaff({
    this.status,
    this.message,
    this.totalStaff,
    this.activeStaff,
    this.inactiveStaff,
    this.statistic,
    this.data,
  });

  ModelStaff.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    totalStaff = json['totalStaff'];
    activeStaff = json['activeStaff'];
    inactiveStaff = json['inactiveStaff'];
    statistic = json['statistic'] != null
        ? Statistic.fromJson(json['statistic'])
        : null;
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
    data['totalStaff'] = totalStaff;
    data['activeStaff'] = activeStaff;
    data['inactiveStaff'] = inactiveStaff;
    if (statistic != null) {
      data['statistic'] = statistic!.toJson();
    }
    if (this.data != null) {
      data['data'] = this.data!.map((v) => v.toJson()).toList();
    }
    return data;
  }
}

class Statistic {
  @entityField
  int? total;
  @entityField
  int? active;
  @entityField
  int? inactive;

  Statistic({this.total, this.active, this.inactive});

  Statistic.fromJson(Map<String, dynamic> json) {
    total = json['total'];
    active = json['active'];
    inactive = json['inactive'];
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['total'] = total;
    data['active'] = active;
    data['inactive'] = inactive;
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
  String? createdAt;
  String? updatedAt;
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
    this.createdAt,
    this.updatedAt,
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
    createdAt = json['createdAt'];
    updatedAt = json['updatedAt'];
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
    data['createdAt'] = createdAt;
    data['updatedAt'] = updatedAt;
    data['idStaff'] = idStaff;
    return data;
  }
}

extension ModelStaffEntityExtension on ModelStaff {
  StaffEntity toEntity() {
    return StaffEntity(
      totalStaff: totalStaff,
      activeStaff: activeStaff,
      inactiveStaff: inactiveStaff,
      statistic: statistic?.toEntity(),
      data: data?.map((e) => e.toEntity()).toList(),
    );
  }
}

extension ResultModelStaffEntityExtension on Result<ModelStaff> {
  Result<StaffEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelStaffEntityExtension on Future<Result<ModelStaff>> {
  Future<Result<StaffEntity>> toEntity() async => (await this).toEntity();
}

extension ListModelStaffEntityExtension on List<ModelStaff> {
  List<StaffEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListModelStaffEntityExtension on Result<List<ModelStaff>> {
  Result<List<StaffEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListModelStaffEntityExtension on Future<Result<List<ModelStaff>>> {
  Future<Result<List<StaffEntity>>> toEntity() async => (await this).toEntity();
}

extension StatisticEntityExtension on Statistic {
  StatisticEntity toEntity() {
    return StatisticEntity(
      total: total,
      active: active,
      inactive: inactive,
    );
  }
}

extension ResultStatisticEntityExtension on Result<Statistic> {
  Result<StatisticEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultStatisticEntityExtension on Future<Result<Statistic>> {
  Future<Result<StatisticEntity>> toEntity() async => (await this).toEntity();
}

extension ListStatisticEntityExtension on List<Statistic> {
  List<StatisticEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListStatisticEntityExtension on Result<List<Statistic>> {
  Result<List<StatisticEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListStatisticEntityExtension on Future<Result<List<Statistic>>> {
  Future<Result<List<StatisticEntity>>> toEntity() async => (await this).toEntity();
}

extension DataEntityExtension on Data {
  DataEntity toEntity() {
    return DataEntity(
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
