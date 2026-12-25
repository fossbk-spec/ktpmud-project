part of 'setting_bloc.dart';

sealed class SettingEvent {
  const SettingEvent();
}

final class GetUserSettingEvent extends SettingEvent {
  const GetUserSettingEvent();
}
