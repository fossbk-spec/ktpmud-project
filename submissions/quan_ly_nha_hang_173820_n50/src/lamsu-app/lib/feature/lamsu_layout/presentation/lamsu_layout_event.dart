part of 'lamsu_layout_bloc.dart';

sealed class LamsuLayoutEvent {
  const LamsuLayoutEvent();
}

final class SetPageIndexLamsuLayoutEvent extends LamsuLayoutEvent {
  final int pageIndex;
  const SetPageIndexLamsuLayoutEvent(this.pageIndex);
}

final class GetListRoleLamsuLayoutEvent extends LamsuLayoutEvent {}
