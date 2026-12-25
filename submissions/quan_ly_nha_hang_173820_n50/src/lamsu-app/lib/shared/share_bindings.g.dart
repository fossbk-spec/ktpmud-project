// GENERATED CODE - DO NOT MODIFY BY HAND
import 'dart:async';

import 'package:core_bloc/share/public_registry.dart';

import 'share.g.dart';

import 'package:lamsu_app/feature/setting/presentation/setting_bloc.dart';

void initializePublicApi() {
  PublicRegistry.register<SettingBloc>((bloc) => bindSettingBloc(bloc));
}

Future<void> Function() bindSettingBloc(
  SettingBloc bloc, {
  AppPublicApi? target,
}) {
  final api = target ?? publicApi;
  api.bindSettingBloc(bloc);
  void publish() => api.publishSettingBloc(bloc, user: bloc.state.user);
  publish();
  final subscription = bloc.stream.listen(
    (_) => publish(),
    onDone: () => api.unbindSettingBloc(bloc),
  );
  return () async {
    api.unbindSettingBloc(bloc);
    await subscription.cancel();
  };
}
