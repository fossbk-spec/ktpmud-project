import 'package:core_bloc/core_bloc.dart';
import 'package:lamsu_app/feature/add_staff/data/model/model_add_staff.dart';
import 'package:lamsu_app/feature/staff/data/model/model_staff_position.dart';
import 'package:lamsu_app/network/network_module.dart';

@lazySingleton
class AddStaffRemote {
  final NetworkService _service = NetworkModule.instance;

  Future<Result<ModelAddStaff>> createStaff({
    required String fullName,
    required String numberPhone,
    String? email,
    String? branchId,
    String? position,
    num? salary,
    String? cccd,
    String? address,
    String? dateOfBirth,
    String? status,
    String? notes,
    String? hireDate,
  }) {
    return _service.post(
      endpoint: '/api/staff',
      data: {
        'fullName': fullName,
        'numberPhone': numberPhone,
        if (email != null && email.isNotEmpty) 'email': email,
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
        if (position != null && position.isNotEmpty) 'position': position,
        if (salary != null && salary > 0) 'salary': salary,
        if (cccd != null && cccd.isNotEmpty) 'cccd': cccd,
        if (address != null && address.isNotEmpty) 'address': address,
        if (dateOfBirth != null && dateOfBirth.isNotEmpty) 'dateOfBirth': dateOfBirth,
        if (status != null && status.isNotEmpty) 'status': status,
        if (notes != null && notes.isNotEmpty) 'notes': notes,
        if (hireDate != null && hireDate.isNotEmpty) 'hireDate': hireDate,
      },
      fromJson: (json) => ModelAddStaff.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelAddStaff>> updateStaff({
    required String idStaff,
    required String fullName,
    required String numberPhone,
    String? email,
    String? branchId,
    String? position,
    num? salary,
    String? cccd,
    String? address,
    String? dateOfBirth,
    String? status,
    String? notes,
    String? hireDate,
  }) {
    return _service.put(
      endpoint: '/api/staff/$idStaff',
      data: {
        'fullName': fullName,
        'numberPhone': numberPhone,
        if (email != null && email.isNotEmpty) 'email': email,
        if (branchId != null && branchId.isNotEmpty) 'branchId': branchId,
        if (position != null && position.isNotEmpty) 'position': position,
        if (salary != null && salary > 0) 'salary': salary,
        if (cccd != null && cccd.isNotEmpty) 'cccd': cccd,
        if (address != null && address.isNotEmpty) 'address': address,
        if (dateOfBirth != null && dateOfBirth.isNotEmpty) 'dateOfBirth': dateOfBirth,
        if (status != null && status.isNotEmpty) 'status': status,
        if (notes != null && notes.isNotEmpty) 'notes': notes,
        if (hireDate != null && hireDate.isNotEmpty) 'hireDate': hireDate,
      },
      fromJson: (json) => ModelAddStaff.fromJson(json),
      withToken: true,
    );
  }

  Future<Result<ModelStaffPosition>> getStaffPositions() {
    return _service.get(
      endpoint: '/api/staff/positions',
      fromJson: (json) => ModelStaffPosition.fromJson(json),
      withToken: true,
    );
  }
}
