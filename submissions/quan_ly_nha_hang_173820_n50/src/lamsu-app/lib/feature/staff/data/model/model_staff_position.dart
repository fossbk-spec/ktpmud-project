import 'package:core_bloc/core_bloc.dart';
import '../../domain/entities/staff_position_entity.dart';

class ModelStaffPosition {
  String? status;
  String? message;
  List<Data>? data;

  ModelStaffPosition({this.status, this.message, this.data});

  ModelStaffPosition.fromJson(Map<String, dynamic> json) {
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
  @entityField
  String? id;
  @entityField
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

extension DataEntityExtension on Data {
  StaffPositionEntity toEntity() {
    return StaffPositionEntity(
      id: id,
      name: name,
    );
  }
}

extension ResultDataEntityExtension on Result<Data> {
  Result<StaffPositionEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultDataEntityExtension on Future<Result<Data>> {
  Future<Result<StaffPositionEntity>> toEntity() async => (await this).toEntity();
}

extension ListDataEntityExtension on List<Data> {
  List<StaffPositionEntity> toEntity() => map((e) => e.toEntity()).toList();
}

extension ResultListDataEntityExtension on Result<List<Data>> {
  Result<List<StaffPositionEntity>> toEntity() => map((list) => list.map((e) => e.toEntity()).toList());
}

extension FutureResultListDataEntityExtension on Future<Result<List<Data>>> {
  Future<Result<List<StaffPositionEntity>>> toEntity() async => (await this).toEntity();
}

extension ModelStaffPositionEntityExtension on ModelStaffPosition {
  List<StaffPositionEntity> toEntity() => data?.map((e) => e.toEntity()).toList() ?? const [];
}

extension ResultModelStaffPositionEntityExtension on Result<ModelStaffPosition> {
  Result<List<StaffPositionEntity>> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelStaffPositionEntityExtension on Future<Result<ModelStaffPosition>> {
  Future<Result<List<StaffPositionEntity>>> toEntity() async => (await this).toEntity();
}
