import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/enum.dart';
import 'package:lamsu_app/feature/information/domain/repositories/information_repository.dart';
import 'package:lamsu_app/feature/information/presentation/information_state.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';
import 'package:lamsu_app/res/my_k.dart';

part 'information_event.dart';

@injectable
class InformationBloc extends BaseBloc<InformationEvent, InformationState> {
  InformationBloc(this._repository) : super(const InformationState()) {
    on<InitInformationEvent>(_onInitInformation);
    on<ChangeRoleInformationEvent>(_onChangeRole);
    on<ChangeStatusInformationEvent>(_onChangeStatus);
    on<SubmitUpdateInformationEvent>(_onSubmitUpdate);
  }

  final InformationRepository _repository;

  final TextEditingController displayNameController = TextEditingController();
  final TextEditingController phoneController = TextEditingController();

  Future<void> _onInitInformation(
      InitInformationEvent event,
      Emitter<InformationState> emit,
      ) async {
    final user = event.initialUser ?? UserEntity();
    if (displayNameController.text.isEmpty && user.displayName != null) {
      displayNameController.text = user.displayName!;
    }
    if (phoneController.text.isEmpty && user.numberPhone != null) {
      phoneController.text = user.numberPhone!;
    }
    emit(state.copyWith(
      user: user,
      role: user.role?.isNotEmpty == true ? user.role! : Role.staff.value,
      status: user.status?.isNotEmpty == true ? user.status! : 'active',
    ));
  }

  void _onChangeRole(
    ChangeRoleInformationEvent event,
    Emitter<InformationState> emit) {
    emit(state.copyWith(role: event.role, errorRole: null));
  }

  void _onChangeStatus(
    ChangeStatusInformationEvent event,
    Emitter<InformationState> emit,) {
    emit(state.copyWith(status: event.status, errorStatus: null));
  }

  bool _isValidate(Emitter<InformationState> emit) {
    String? errorDisplayName = displayNameController.text.trim().isEmpty
        ? "Vui lòng nhập tên hiển thị"
        : null;
    String? errorNumberPhone = phoneController.text.trim().isEmpty
        ? "Vui lòng nhập số điện thoại"
        : null;

    emit(state.copyWith(
      errorDisplayName: errorDisplayName,
      errorNumberPhone: errorNumberPhone,
    ));

    return errorDisplayName == null && errorNumberPhone == null;
  }

  Future<void> _onSubmitUpdate(
    SubmitUpdateInformationEvent event,
    Emitter<InformationState> emit,
  ) async {
    if (!_isValidate(emit)) return;

    await runNetworkCatching<UserEntity>(
      action: () => _repository.updateInformation(
        displayName: displayNameController.text.trim(),
        numberPhone: phoneController.text.trim(),
        role: state.role,
        status: state.status,
      ),
      onSuccess: (data) {
        if (data.role != null && data.role!.isNotEmpty) {
          Storage.setString(MyK.kRoleCurrent, data.role!);
        }
        if (!emit.isDone) {
          emit(state.copyWith(user: data, isSuccess: true));
        }
        coreDialog(
          title: "Thông báo",
          body: const Text("Cập nhật thông tin thành công!"),
          actions: [
            ButtonAction(
              title: "Đồng ý",
              onTap: () {
                back();
                back(true);
              },
            ),
          ],
        );
      },
      onFailure: (code, message, res) {
        final displayMessage =
            message.isNotEmpty ? message : "Cập nhật thông tin thất bại.";
        coreDialog(
          title: "Lỗi",
          body: Text(displayMessage),
        );
        viewState.add(ViewStateEventFailure());
      },
    );
  }

  @override
  Future<void> close() async {
    displayNameController.dispose();
    phoneController.dispose();
    super.close();
  }
}
