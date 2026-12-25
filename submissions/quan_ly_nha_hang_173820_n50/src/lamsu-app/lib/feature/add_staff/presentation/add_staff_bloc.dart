import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/feature/add_staff/domain/entities/add_staff_entity.dart';
import 'package:lamsu_app/feature/add_staff/domain/repositories/add_staff_repository.dart';
import 'package:lamsu_app/feature/add_staff/presentation/add_staff_state.dart';
import 'package:lamsu_app/feature/branch/domain/entities/branch_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_entity.dart';
import 'package:lamsu_app/feature/staff/domain/entities/staff_position_entity.dart';

part 'add_staff_event.dart';

@injectable
class AddStaffBloc extends BaseBloc<AddStaffEvent, AddStaffState> {
  AddStaffBloc(this._repository) : super(AddStaffState(hireDate: DateTime.now())) {
    on<InitAddStaffEvent>(_onInit);
    on<ChangePositionEvent>(_onChangePosition);
    on<ChangeStatusEvent>(_onChangeStatus);
    on<ChangeHireDateEvent>(_onChangeHireDate);
    on<ChangeDobEvent>(_onChangeDob);
    on<SubmitAddStaffEvent>(_onSubmit);

    add(const InitAddStaffEvent());
  }

  final AddStaffRepository _repository;

  final TextEditingController fullNameController = TextEditingController();
  final TextEditingController phoneController = TextEditingController();
  final TextEditingController emailController = TextEditingController();
  final TextEditingController salaryController = TextEditingController();
  final TextEditingController cccdController = TextEditingController();
  final TextEditingController addressController = TextEditingController();
  final TextEditingController notesController = TextEditingController();

  Future<void> _onInit(
    InitAddStaffEvent event,
    Emitter<AddStaffState> emit,
  ) async {
    final args = event.args;
    if (args != null) {
      _populateFromArgs(args, emit);
    }

    if (state.positions.isEmpty) {
      await runNetworkCatching<List<StaffPositionEntity>>(
        action: () => _repository.getStaffPositions(),
        loadingType: LoadingNetworkType.none,
        onSuccess: (positions) {
          final defaultPosition = state.isEditMode
              ? state.selectedPosition
              : (positions.isNotEmpty ? (positions.first.id ?? 'waiter') : state.selectedPosition);
          emit(state.copyWith(
            positions: positions,
            selectedPosition: defaultPosition,
          ));
        },
      );
    }
  }

  void _populateFromArgs(Object args, Emitter<AddStaffState> emit) {
    String? fullName;
    String? numberPhone;
    String? email;
    String? position;
    num? salary;
    String? cccd;
    String? address;
    String? dateOfBirth;
    String? status;
    String? notes;
    String? hireDate;
    String? idStaff;
    String? branchId;
    String? branchName;

    if (args is DataEntity) {
      fullName = args.fullName;
      numberPhone = args.numberPhone;
      email = args.email;
      position = args.position;
      salary = args.salary;
      cccd = args.cccd;
      address = args.address;
      dateOfBirth = args.dateOfBirth;
      status = args.status;
      notes = args.notes;
      hireDate = args.hireDate;
      idStaff = args.idStaff;
      branchId = args.branchId;
    } else if (args is AddStaffEntity) {
      fullName = args.fullName;
      numberPhone = args.numberPhone;
      email = args.email;
      position = args.position;
      salary = args.salary;
      cccd = args.cccd;
      address = args.address;
      dateOfBirth = args.dateOfBirth;
      status = args.status;
      notes = args.notes;
      hireDate = args.hireDate;
      idStaff = args.idStaff;
      branchId = args.branchId;
    } else if (args is BranchItemEntity) {
      branchId = args.idBranch;
      branchName = args.name;
    } else if (args is Map) {
      fullName = args['fullName']?.toString();
      numberPhone = args['numberPhone']?.toString();
      email = args['email']?.toString();
      position = args['position']?.toString();
      salary = args['salary'] is num ? args['salary'] as num : num.tryParse(args['salary']?.toString() ?? '');
      cccd = args['cccd']?.toString();
      address = args['address']?.toString();
      dateOfBirth = args['dateOfBirth']?.toString();
      status = args['status']?.toString();
      notes = args['notes']?.toString();
      hireDate = args['hireDate']?.toString();
      idStaff = (args['idStaff'] ?? args['id'] ?? args['_id'])?.toString();
      branchId = (args['branchId'] ?? args['idBranch'])?.toString();
      branchName = (args['branchName'] ?? args['name'])?.toString();
    }

    fullNameController.text = fullName ?? '';
    phoneController.text = numberPhone ?? '';
    emailController.text = email ?? '';
    salaryController.text = (salary != null && salary > 0)
        ? (salary % 1 == 0 ? salary.toInt().toString() : salary.toString())
        : '';
    cccdController.text = cccd ?? '';
    addressController.text = address ?? '';
    notesController.text = notes ?? '';

    DateTime? parsedHireDate;
    if (hireDate != null && hireDate.isNotEmpty) {
      parsedHireDate = DateTime.tryParse(hireDate);
    }

    DateTime? parsedDob;
    if (dateOfBirth != null && dateOfBirth.isNotEmpty) {
      parsedDob = DateTime.tryParse(dateOfBirth);
    }

    emit(state.copyWith(
      isEditMode: idStaff != null && idStaff.isNotEmpty,
      staffId: idStaff,
      branchId: branchId ?? state.branchId,
      branchName: branchName ?? state.branchName,
      selectedPosition: (position != null && position.isNotEmpty) ? position : state.selectedPosition,
      selectedStatus: (status != null && status.isNotEmpty) ? status : state.selectedStatus,
      hireDate: parsedHireDate ?? state.hireDate,
      dateOfBirth: parsedDob,
    ));
  }

  void _onChangePosition(
    ChangePositionEvent event,
    Emitter<AddStaffState> emit,
  ) {
    emit(state.copyWith(selectedPosition: event.position));
  }

  void _onChangeStatus(
    ChangeStatusEvent event,
    Emitter<AddStaffState> emit,
  ) {
    emit(state.copyWith(selectedStatus: event.status));
  }

  void _onChangeHireDate(
    ChangeHireDateEvent event,
    Emitter<AddStaffState> emit,
  ) {
    emit(state.copyWith(hireDate: event.date));
  }

  void _onChangeDob(
    ChangeDobEvent event,
    Emitter<AddStaffState> emit,
  ) {
    emit(state.copyWith(dateOfBirth: event.date));
  }

  bool _validate(Emitter<AddStaffState> emit) {
    final name = fullNameController.text.trim();
    final phone = phoneController.text.trim();
    final email = emailController.text.trim();
    final cccd = cccdController.text.trim();
    final salary = salaryController.text.trim().replaceAll(RegExp(r'[^0-9]'), '');

    String? errorFullName;
    if (name.isEmpty) {
      errorFullName = 'Vui lòng nhập họ và tên';
    }

    String? errorNumberPhone;
    if (phone.isEmpty) {
      errorNumberPhone = 'Vui lòng nhập số điện thoại';
    }

    String? errorEmail;
    if (email.isNotEmpty && !RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$').hasMatch(email)) {
      errorEmail = 'Email không hợp lệ';
    }

    String? errorCccd;
    if (cccd.isNotEmpty && !RegExp(r'^\d{9}(\d{3})?$').hasMatch(cccd)) {
      errorCccd = 'CCCD phải là 9 hoặc 12 số';
    }

    String? errorSalary;
    if (salaryController.text.trim().isNotEmpty && salary.isEmpty) {
      errorSalary = 'Lương không hợp lệ';
    }

    emit(state.copyWith(
      errorFullName: errorFullName,
      errorNumberPhone: errorNumberPhone,
      errorEmail: errorEmail,
      errorCccd: errorCccd,
      errorSalary: errorSalary,
    ));

    return errorFullName == null &&
        errorNumberPhone == null &&
        errorEmail == null &&
        errorCccd == null &&
        errorSalary == null;
  }

  Future<void> _onSubmit(
    SubmitAddStaffEvent event,
    Emitter<AddStaffState> emit,
  ) async {
    if (!_validate(emit)) return;

    emit(state.copyWith(isSubmitting: true));

    final cleanSalary = salaryController.text.trim().replaceAll(RegExp(r'[^0-9]'), '');
    final num? salaryNum = cleanSalary.isNotEmpty ? num.tryParse(cleanSalary) : null;

    await runNetworkCatching<AddStaffEntity>(
      action: () {
        if (state.isEditMode && state.staffId != null) {
          return _repository.updateStaff(
            idStaff: state.staffId!,
            fullName: fullNameController.text.trim(),
            numberPhone: phoneController.text.trim(),
            email: emailController.text.trim().isEmpty ? null : emailController.text.trim(),
            branchId: state.branchId,
            position: state.selectedPosition,
            salary: salaryNum,
            cccd: cccdController.text.trim().isEmpty ? null : cccdController.text.trim(),
            address: addressController.text.trim().isEmpty ? null : addressController.text.trim(),
            dateOfBirth: state.dateOfBirth?.toIso8601String(),
            status: state.selectedStatus,
            notes: notesController.text.trim().isEmpty ? null : notesController.text.trim(),
            hireDate: state.hireDate?.toIso8601String(),
          );
        }
        return _repository.createStaff(
          fullName: fullNameController.text.trim(),
          numberPhone: phoneController.text.trim(),
          email: emailController.text.trim().isEmpty ? null : emailController.text.trim(),
          branchId: state.branchId,
          position: state.selectedPosition,
          salary: salaryNum,
          cccd: cccdController.text.trim().isEmpty ? null : cccdController.text.trim(),
          address: addressController.text.trim().isEmpty ? null : addressController.text.trim(),
          dateOfBirth: state.dateOfBirth?.toIso8601String(),
          status: state.selectedStatus,
          notes: notesController.text.trim().isEmpty ? null : notesController.text.trim(),
          hireDate: state.hireDate?.toIso8601String(),
        );
      },
      loadingType: LoadingNetworkType.overlay,
      onSuccess: (data) {
        emit(state.copyWith(
          isSubmitting: false,
          isSuccess: true,
          createdStaff: data,
        ));
        final actionText = state.isEditMode ? 'Cập nhật' : 'Thêm';
        successSnackBar('$actionText nhân sự "${data.fullName}" thành công!');
        back(true);
      },
      onFailure: (code, message, res) {
        emit(state.copyWith(isSubmitting: false));
        coreDialog(
          title: "Thông báo",
          body: Text(message),
        );
      },
    );
  }

  @override
  Future<void> close() {
    fullNameController.dispose();
    phoneController.dispose();
    emailController.dispose();
    salaryController.dispose();
    cccdController.dispose();
    addressController.dispose();
    notesController.dispose();
    return super.close();
  }
}
