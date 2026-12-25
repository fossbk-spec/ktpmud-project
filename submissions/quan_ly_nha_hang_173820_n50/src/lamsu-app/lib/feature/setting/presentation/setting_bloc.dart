import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/feature/setting/domain/entities/user_entity.dart';
import 'package:lamsu_app/feature/setting/domain/repositories/setting_repository.dart';
import 'package:lamsu_app/feature/setting/presentation/setting_state.dart';
import 'package:lamsu_app/res/my_k.dart';

part 'setting_event.dart';

@injectable
class SettingBloc extends BaseBloc<SettingEvent, SettingState> {
  SettingBloc(this._repository) : super(const SettingState()) {
    on<GetUserSettingEvent>(onGetUser);
  }

  final SettingRepository _repository;

  @override
  void onInitBloc() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      add(GetUserSettingEvent());
    },);
    super.onInitBloc();
  }
  
  Future<void> onGetUser(
      GetUserSettingEvent event,
      Emitter<SettingState> emit) async {
    await runNetworkCatching<UserEntity>(
      action: () => _repository.infoAPI(),
      onSuccess: (data) {
        Storage.setString(MyK.kRoleCurrent, data.role ?? "");
        emit(state.copyWith(user: data));
      },
    );
  }
}
