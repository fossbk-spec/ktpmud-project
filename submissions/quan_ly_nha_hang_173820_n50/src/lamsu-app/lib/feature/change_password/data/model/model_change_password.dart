import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/change_password/domain/entities/change_password_entity.dart';

class ModelChangePassword {
  String? status;
  String? message;
  dynamic data;

  ModelChangePassword({this.status, this.message, this.data});

  ModelChangePassword.fromJson(Map<String, dynamic> json) {
    status = json['status'];
    message = json['message'];
    data = json['data'];
  }

  Map<String, dynamic> toJson() {
    final Map<String, dynamic> data = <String, dynamic>{};
    data['status'] = status;
    data['message'] = message;
    data['data'] = this.data;
    return data;
  }
}

extension ModelChangePasswordEntityExtension on ModelChangePassword {
  ChangePasswordEntity toEntity() => ChangePasswordEntity(
        message: message,
        status: status,
      );
}

extension ResultModelChangePasswordEntityExtension on Result<ModelChangePassword> {
  Result<ChangePasswordEntity> toEntity() => map((model) => model.toEntity());
}

extension FutureResultModelChangePasswordEntityExtension
    on Future<Result<ModelChangePassword>> {
  Future<Result<ChangePasswordEntity>> toEntity() async => (await this).toEntity();
}
