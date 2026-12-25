// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'staff_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$StaffState {

 StaffEntity? get staffResponse; List<DataEntity> get staffs; List<DataEntity> get filteredStaffs; List<StaffPositionEntity> get positions; String get searchKeyword; String get selectedPosition; String get selectedStatus; String? get selectedBranchId; String? get selectedBranchName;
/// Create a copy of StaffState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$StaffStateCopyWith<StaffState> get copyWith => _$StaffStateCopyWithImpl<StaffState>(this as StaffState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as StaffState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is StaffState&&(identical(other.staffResponse, _this.staffResponse) || other.staffResponse == _this.staffResponse)&&const DeepCollectionEquality().equals(other.staffs, _this.staffs)&&const DeepCollectionEquality().equals(other.filteredStaffs, _this.filteredStaffs)&&const DeepCollectionEquality().equals(other.positions, _this.positions)&&(identical(other.searchKeyword, _this.searchKeyword) || other.searchKeyword == _this.searchKeyword)&&(identical(other.selectedPosition, _this.selectedPosition) || other.selectedPosition == _this.selectedPosition)&&(identical(other.selectedStatus, _this.selectedStatus) || other.selectedStatus == _this.selectedStatus)&&(identical(other.selectedBranchId, _this.selectedBranchId) || other.selectedBranchId == _this.selectedBranchId)&&(identical(other.selectedBranchName, _this.selectedBranchName) || other.selectedBranchName == _this.selectedBranchName));
}


@override
int get hashCode {
  final _this = this as StaffState;
  return Object.hash(runtimeType,_this.staffResponse,const DeepCollectionEquality().hash(_this.staffs),const DeepCollectionEquality().hash(_this.filteredStaffs),const DeepCollectionEquality().hash(_this.positions),_this.searchKeyword,_this.selectedPosition,_this.selectedStatus,_this.selectedBranchId,_this.selectedBranchName);
}

@override
String toString() {
  final _this = this as StaffState;
  return 'StaffState(staffResponse: ${_this.staffResponse}, staffs: ${_this.staffs}, filteredStaffs: ${_this.filteredStaffs}, positions: ${_this.positions}, searchKeyword: ${_this.searchKeyword}, selectedPosition: ${_this.selectedPosition}, selectedStatus: ${_this.selectedStatus}, selectedBranchId: ${_this.selectedBranchId}, selectedBranchName: ${_this.selectedBranchName})';
}


}

/// @nodoc
abstract mixin class $StaffStateCopyWith<$Res>  {
  factory $StaffStateCopyWith(StaffState value, $Res Function(StaffState) _then) = _$StaffStateCopyWithImpl;
@useResult
$Res call({
 StaffEntity? staffResponse, List<DataEntity> staffs, List<DataEntity> filteredStaffs, List<StaffPositionEntity> positions, String searchKeyword, String selectedPosition, String selectedStatus, String? selectedBranchId, String? selectedBranchName
});




}
/// @nodoc
class _$StaffStateCopyWithImpl<$Res>
    implements $StaffStateCopyWith<$Res> {
  _$StaffStateCopyWithImpl(this._self, this._then);

  final StaffState _self;
  final $Res Function(StaffState) _then;

/// Create a copy of StaffState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? staffResponse = freezed,Object? staffs = null,Object? filteredStaffs = null,Object? positions = null,Object? searchKeyword = null,Object? selectedPosition = null,Object? selectedStatus = null,Object? selectedBranchId = freezed,Object? selectedBranchName = freezed,}) {
  return _then(StaffState(
staffResponse: freezed == staffResponse ? _self.staffResponse : staffResponse // ignore: cast_nullable_to_non_nullable
as StaffEntity?,staffs: null == staffs ? _self.staffs : staffs // ignore: cast_nullable_to_non_nullable
as List<DataEntity>,filteredStaffs: null == filteredStaffs ? _self.filteredStaffs : filteredStaffs // ignore: cast_nullable_to_non_nullable
as List<DataEntity>,positions: null == positions ? _self.positions : positions // ignore: cast_nullable_to_non_nullable
as List<StaffPositionEntity>,searchKeyword: null == searchKeyword ? _self.searchKeyword : searchKeyword // ignore: cast_nullable_to_non_nullable
as String,selectedPosition: null == selectedPosition ? _self.selectedPosition : selectedPosition // ignore: cast_nullable_to_non_nullable
as String,selectedStatus: null == selectedStatus ? _self.selectedStatus : selectedStatus // ignore: cast_nullable_to_non_nullable
as String,selectedBranchId: freezed == selectedBranchId ? _self.selectedBranchId : selectedBranchId // ignore: cast_nullable_to_non_nullable
as String?,selectedBranchName: freezed == selectedBranchName ? _self.selectedBranchName : selectedBranchName // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [StaffState].
extension StaffStatePatterns on StaffState {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _StaffState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _StaffState() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _StaffState value)  $default,){
final _that = this;
switch (_that) {
case _StaffState():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _StaffState value)?  $default,){
final _that = this;
switch (_that) {
case _StaffState() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( StaffEntity? staffResponse,  List<DataEntity> staffs,  List<DataEntity> filteredStaffs,  List<StaffPositionEntity> positions,  String searchKeyword,  String selectedPosition,  String selectedStatus,  String? selectedBranchId,  String? selectedBranchName)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _StaffState() when $default != null:
return $default(_that.staffResponse,_that.staffs,_that.filteredStaffs,_that.positions,_that.searchKeyword,_that.selectedPosition,_that.selectedStatus,_that.selectedBranchId,_that.selectedBranchName);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( StaffEntity? staffResponse,  List<DataEntity> staffs,  List<DataEntity> filteredStaffs,  List<StaffPositionEntity> positions,  String searchKeyword,  String selectedPosition,  String selectedStatus,  String? selectedBranchId,  String? selectedBranchName)  $default,) {final _that = this;
switch (_that) {
case _StaffState():
return $default(_that.staffResponse,_that.staffs,_that.filteredStaffs,_that.positions,_that.searchKeyword,_that.selectedPosition,_that.selectedStatus,_that.selectedBranchId,_that.selectedBranchName);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( StaffEntity? staffResponse,  List<DataEntity> staffs,  List<DataEntity> filteredStaffs,  List<StaffPositionEntity> positions,  String searchKeyword,  String selectedPosition,  String selectedStatus,  String? selectedBranchId,  String? selectedBranchName)?  $default,) {final _that = this;
switch (_that) {
case _StaffState() when $default != null:
return $default(_that.staffResponse,_that.staffs,_that.filteredStaffs,_that.positions,_that.searchKeyword,_that.selectedPosition,_that.selectedStatus,_that.selectedBranchId,_that.selectedBranchName);case _:
  return null;

}
}

}

/// @nodoc


class _StaffState implements StaffState {
  const _StaffState({this.staffResponse,  List<DataEntity> staffs = const [],  List<DataEntity> filteredStaffs = const [],  List<StaffPositionEntity> positions = const [], this.searchKeyword = '', this.selectedPosition = 'all', this.selectedStatus = 'all', this.selectedBranchId, this.selectedBranchName}): _staffs = staffs,_filteredStaffs = filteredStaffs,_positions = positions;
  

@override final  StaffEntity? staffResponse;
 final  List<DataEntity> _staffs;
@override@JsonKey() List<DataEntity> get staffs {
  if (_staffs is EqualUnmodifiableListView) return _staffs;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_staffs);
}

 final  List<DataEntity> _filteredStaffs;
@override@JsonKey() List<DataEntity> get filteredStaffs {
  if (_filteredStaffs is EqualUnmodifiableListView) return _filteredStaffs;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_filteredStaffs);
}

 final  List<StaffPositionEntity> _positions;
@override@JsonKey() List<StaffPositionEntity> get positions {
  if (_positions is EqualUnmodifiableListView) return _positions;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_positions);
}

@override@JsonKey() final  String searchKeyword;
@override@JsonKey() final  String selectedPosition;
@override@JsonKey() final  String selectedStatus;
@override final  String? selectedBranchId;
@override final  String? selectedBranchName;

/// Create a copy of StaffState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$StaffStateCopyWith<_StaffState> get copyWith => __$StaffStateCopyWithImpl<_StaffState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _StaffState&&(identical(other.staffResponse, staffResponse) || other.staffResponse == staffResponse)&&const DeepCollectionEquality().equals(other.staffs, _staffs)&&const DeepCollectionEquality().equals(other.filteredStaffs, _filteredStaffs)&&const DeepCollectionEquality().equals(other.positions, _positions)&&(identical(other.searchKeyword, searchKeyword) || other.searchKeyword == searchKeyword)&&(identical(other.selectedPosition, selectedPosition) || other.selectedPosition == selectedPosition)&&(identical(other.selectedStatus, selectedStatus) || other.selectedStatus == selectedStatus)&&(identical(other.selectedBranchId, selectedBranchId) || other.selectedBranchId == selectedBranchId)&&(identical(other.selectedBranchName, selectedBranchName) || other.selectedBranchName == selectedBranchName));
}


@override
int get hashCode {
    return Object.hash(runtimeType,staffResponse,const DeepCollectionEquality().hash(_staffs),const DeepCollectionEquality().hash(_filteredStaffs),const DeepCollectionEquality().hash(_positions),searchKeyword,selectedPosition,selectedStatus,selectedBranchId,selectedBranchName);
}

@override
String toString() {
    return 'StaffState(staffResponse: $staffResponse, staffs: $staffs, filteredStaffs: $filteredStaffs, positions: $positions, searchKeyword: $searchKeyword, selectedPosition: $selectedPosition, selectedStatus: $selectedStatus, selectedBranchId: $selectedBranchId, selectedBranchName: $selectedBranchName)';
}


}

/// @nodoc
abstract mixin class _$StaffStateCopyWith<$Res> implements $StaffStateCopyWith<$Res> {
  factory _$StaffStateCopyWith(_StaffState value, $Res Function(_StaffState) _then) = __$StaffStateCopyWithImpl;
@override @useResult
$Res call({
 StaffEntity? staffResponse, List<DataEntity> staffs, List<DataEntity> filteredStaffs, List<StaffPositionEntity> positions, String searchKeyword, String selectedPosition, String selectedStatus, String? selectedBranchId, String? selectedBranchName
});




}
/// @nodoc
class __$StaffStateCopyWithImpl<$Res>
    implements _$StaffStateCopyWith<$Res> {
  __$StaffStateCopyWithImpl(this._self, this._then);

  final _StaffState _self;
  final $Res Function(_StaffState) _then;

/// Create a copy of StaffState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? staffResponse = freezed,Object? staffs = null,Object? filteredStaffs = null,Object? positions = null,Object? searchKeyword = null,Object? selectedPosition = null,Object? selectedStatus = null,Object? selectedBranchId = freezed,Object? selectedBranchName = freezed,}) {
  return _then(_StaffState(
staffResponse: freezed == staffResponse ? _self.staffResponse : staffResponse // ignore: cast_nullable_to_non_nullable
as StaffEntity?,staffs: null == staffs ? _self._staffs : staffs // ignore: cast_nullable_to_non_nullable
as List<DataEntity>,filteredStaffs: null == filteredStaffs ? _self._filteredStaffs : filteredStaffs // ignore: cast_nullable_to_non_nullable
as List<DataEntity>,positions: null == positions ? _self._positions : positions // ignore: cast_nullable_to_non_nullable
as List<StaffPositionEntity>,searchKeyword: null == searchKeyword ? _self.searchKeyword : searchKeyword // ignore: cast_nullable_to_non_nullable
as String,selectedPosition: null == selectedPosition ? _self.selectedPosition : selectedPosition // ignore: cast_nullable_to_non_nullable
as String,selectedStatus: null == selectedStatus ? _self.selectedStatus : selectedStatus // ignore: cast_nullable_to_non_nullable
as String,selectedBranchId: freezed == selectedBranchId ? _self.selectedBranchId : selectedBranchId // ignore: cast_nullable_to_non_nullable
as String?,selectedBranchName: freezed == selectedBranchName ? _self.selectedBranchName : selectedBranchName // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
