import 'package:core_bloc/base/service/network_catching.dart';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/feature/lamsu_layout/domain/entities/roles_entity.dart';
import 'package:lamsu_app/feature/lamsu_layout/domain/repositories/lamsu_layout_repository.dart';
import 'package:lamsu_app/feature/lamsu_layout/presentation/lamsu_layout_state.dart';
import 'package:lamsu_app/res/my_k.dart';

part 'lamsu_layout_event.dart';

@injectable
class LamsuLayoutBloc extends BaseBloc<LamsuLayoutEvent, LamsuLayoutState> {
  LamsuLayoutBloc(this._repository) : super(const LamsuLayoutState()) {
    on<SetPageIndexLamsuLayoutEvent>(onChangePage);
    on<GetListRoleLamsuLayoutEvent>(onGetRoles);
  }

  final LamsuLayoutRepository _repository;

  @override
  void onInitBloc() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      add(GetListRoleLamsuLayoutEvent());
    },);
    super.onInitBloc();
  }

  void onChangePage(
      SetPageIndexLamsuLayoutEvent event,
      Emitter<LamsuLayoutState> emit) {
    emit(state.copyWith(pageIndex: event.pageIndex));
  }

  void onGetRoles(
      GetListRoleLamsuLayoutEvent event,
      Emitter<LamsuLayoutState> emit) async {
    await runNetworkCatching<RolesEntity>(
      action: () => _repository.getRolesAPI(),
      onSuccess: (data) {
        final list = data.roles ?? [];
        Storage.setString(MyK.kRoles, list.toString());
      },
      loadingType: LoadingNetworkType.none
    );
  }


}
