// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'add_staff_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$AddStaffState {

 String get selectedPosition; String get selectedStatus; List<StaffPositionEntity> get positions; DateTime? get hireDate; DateTime? get dateOfBirth; String? get errorFullName; String? get errorNumberPhone; String? get errorEmail; String? get errorCccd; String? get errorSalary; bool get isSubmitting; bool get isSuccess; bool get isEditMode; String? get staffId; String? get branchId; String? get branchName; AddStaffEntity? get createdStaff;
/// Create a copy of AddStaffState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AddStaffStateCopyWith<AddStaffState> get copyWith => _$AddStaffStateCopyWithImpl<AddStaffState>(this as AddStaffState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as AddStaffState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AddStaffState&&(identical(other.selectedPosition, _this.selectedPosition) || other.selectedPosition == _this.selectedPosition)&&(identical(other.selectedStatus, _this.selectedStatus) || other.selectedStatus == _this.selectedStatus)&&const DeepCollectionEquality().equals(other.positions, _this.positions)&&(identical(other.hireDate, _this.hireDate) || other.hireDate == _this.hireDate)&&(identical(other.dateOfBirth, _this.dateOfBirth) || other.dateOfBirth == _this.dateOfBirth)&&(identical(other.errorFullName, _this.errorFullName) || other.errorFullName == _this.errorFullName)&&(identical(other.errorNumberPhone, _this.errorNumberPhone) || other.errorNumberPhone == _this.errorNumberPhone)&&(identical(other.errorEmail, _this.errorEmail) || other.errorEmail == _this.errorEmail)&&(identical(other.errorCccd, _this.errorCccd) || other.errorCccd == _this.errorCccd)&&(identical(other.errorSalary, _this.errorSalary) || other.errorSalary == _this.errorSalary)&&(identical(other.isSubmitting, _this.isSubmitting) || other.isSubmitting == _this.isSubmitting)&&(identical(other.isSuccess, _this.isSuccess) || other.isSuccess == _this.isSuccess)&&(identical(other.isEditMode, _this.isEditMode) || other.isEditMode == _this.isEditMode)&&(identical(other.staffId, _this.staffId) || other.staffId == _this.staffId)&&(identical(other.branchId, _this.branchId) || other.branchId == _this.branchId)&&(identical(other.branchName, _this.branchName) || other.branchName == _this.branchName)&&(identical(other.createdStaff, _this.createdStaff) || other.createdStaff == _this.createdStaff));
}


@override
int get hashCode {
  final _this = this as AddStaffState;
  return Object.hash(runtimeType,_this.selectedPosition,_this.selectedStatus,const DeepCollectionEquality().hash(_this.positions),_this.hireDate,_this.dateOfBirth,_this.errorFullName,_this.errorNumberPhone,_this.errorEmail,_this.errorCccd,_this.errorSalary,_this.isSubmitting,_this.isSuccess,_this.isEditMode,_this.staffId,_this.branchId,_this.branchName,_this.createdStaff);
}

@override
String toString() {
  final _this = this as AddStaffState;
  return 'AddStaffState(selectedPosition: ${_this.selectedPosition}, selectedStatus: ${_this.selectedStatus}, positions: ${_this.positions}, hireDate: ${_this.hireDate}, dateOfBirth: ${_this.dateOfBirth}, errorFullName: ${_this.errorFullName}, errorNumberPhone: ${_this.errorNumberPhone}, errorEmail: ${_this.errorEmail}, errorCccd: ${_this.errorCccd}, errorSalary: ${_this.errorSalary}, isSubmitting: ${_this.isSubmitting}, isSuccess: ${_this.isSuccess}, isEditMode: ${_this.isEditMode}, staffId: ${_this.staffId}, branchId: ${_this.branchId}, branchName: ${_this.branchName}, createdStaff: ${_this.createdStaff})';
}


}

/// @nodoc
abstract mixin class $AddStaffStateCopyWith<$Res>  {
  factory $AddStaffStateCopyWith(AddStaffState value, $Res Function(AddStaffState) _then) = _$AddStaffStateCopyWithImpl;
@useResult
$Res call({
 String selectedPosition, String selectedStatus, List<StaffPositionEntity> positions, DateTime? hireDate, DateTime? dateOfBirth, String? errorFullName, String? errorNumberPhone, String? errorEmail, String? errorCccd, String? errorSalary, bool isSubmitting, bool isSuccess, bool isEditMode, String? staffId, String? branchId, String? branchName, AddStaffEntity? createdStaff
});




}
/// @nodoc
class _$AddStaffStateCopyWithImpl<$Res>
    implements $AddStaffStateCopyWith<$Res> {
  _$AddStaffStateCopyWithImpl(this._self, this._then);

  final AddStaffState _self;
  final $Res Function(AddStaffState) _then;

/// Create a copy of AddStaffState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? selectedPosition = null,Object? selectedStatus = null,Object? positions = null,Object? hireDate = freezed,Object? dateOfBirth = freezed,Object? errorFullName = freezed,Object? errorNumberPhone = freezed,Object? errorEmail = freezed,Object? errorCccd = freezed,Object? errorSalary = freezed,Object? isSubmitting = null,Object? isSuccess = null,Object? isEditMode = null,Object? staffId = freezed,Object? branchId = freezed,Object? branchName = freezed,Object? createdStaff = freezed,}) {
  return _then(AddStaffState(
selectedPosition: null == selectedPosition ? _self.selectedPosition : selectedPosition // ignore: cast_nullable_to_non_nullable
as String,selectedStatus: null == selectedStatus ? _self.selectedStatus : selectedStatus // ignore: cast_nullable_to_non_nullable
as String,positions: null == positions ? _self.positions : positions // ignore: cast_nullable_to_non_nullable
as List<StaffPositionEntity>,hireDate: freezed == hireDate ? _self.hireDate : hireDate // ignore: cast_nullable_to_non_nullable
as DateTime?,dateOfBirth: freezed == dateOfBirth ? _self.dateOfBirth : dateOfBirth // ignore: cast_nullable_to_non_nullable
as DateTime?,errorFullName: freezed == errorFullName ? _self.errorFullName : errorFullName // ignore: cast_nullable_to_non_nullable
as String?,errorNumberPhone: freezed == errorNumberPhone ? _self.errorNumberPhone : errorNumberPhone // ignore: cast_nullable_to_non_nullable
as String?,errorEmail: freezed == errorEmail ? _self.errorEmail : errorEmail // ignore: cast_nullable_to_non_nullable
as String?,errorCccd: freezed == errorCccd ? _self.errorCccd : errorCccd // ignore: cast_nullable_to_non_nullable
as String?,errorSalary: freezed == errorSalary ? _self.errorSalary : errorSalary // ignore: cast_nullable_to_non_nullable
as String?,isSubmitting: null == isSubmitting ? _self.isSubmitting : isSubmitting // ignore: cast_nullable_to_non_nullable
as bool,isSuccess: null == isSuccess ? _self.isSuccess : isSuccess // ignore: cast_nullable_to_non_nullable
as bool,isEditMode: null == isEditMode ? _self.isEditMode : isEditMode // ignore: cast_nullable_to_non_nullable
as bool,staffId: freezed == staffId ? _self.staffId : staffId // ignore: cast_nullable_to_non_nullable
as String?,branchId: freezed == branchId ? _self.branchId : branchId // ignore: cast_nullable_to_non_nullable
as String?,branchName: freezed == branchName ? _self.branchName : branchName // ignore: cast_nullable_to_non_nullable
as String?,createdStaff: freezed == createdStaff ? _self.createdStaff : createdStaff // ignore: cast_nullable_to_non_nullable
as AddStaffEntity?,
  ));
}

}


/// Adds pattern-matching-related methods to [AddStaffState].
extension AddStaffStatePatterns on AddStaffState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AddStaffState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AddStaffState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AddStaffState value)  $default,){
final _that = this;
switch (_that) {
case _AddStaffState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AddStaffState value)?  $default,){
final _that = this;
switch (_that) {
case _AddStaffState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String selectedPosition,  String selectedStatus,  List<StaffPositionEntity> positions,  DateTime? hireDate,  DateTime? dateOfBirth,  String? errorFullName,  String? errorNumberPhone,  String? errorEmail,  String? errorCccd,  String? errorSalary,  bool isSubmitting,  bool isSuccess,  bool isEditMode,  String? staffId,  String? branchId,  String? branchName,  AddStaffEntity? createdStaff)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AddStaffState() when $default != null:
return $default(_that.selectedPosition,_that.selectedStatus,_that.positions,_that.hireDate,_that.dateOfBirth,_that.errorFullName,_that.errorNumberPhone,_that.errorEmail,_that.errorCccd,_that.errorSalary,_that.isSubmitting,_that.isSuccess,_that.isEditMode,_that.staffId,_that.branchId,_that.branchName,_that.createdStaff);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String selectedPosition,  String selectedStatus,  List<StaffPositionEntity> positions,  DateTime? hireDate,  DateTime? dateOfBirth,  String? errorFullName,  String? errorNumberPhone,  String? errorEmail,  String? errorCccd,  String? errorSalary,  bool isSubmitting,  bool isSuccess,  bool isEditMode,  String? staffId,  String? branchId,  String? branchName,  AddStaffEntity? createdStaff)  $default,) {final _that = this;
switch (_that) {
case _AddStaffState():
return $default(_that.selectedPosition,_that.selectedStatus,_that.positions,_that.hireDate,_that.dateOfBirth,_that.errorFullName,_that.errorNumberPhone,_that.errorEmail,_that.errorCccd,_that.errorSalary,_that.isSubmitting,_that.isSuccess,_that.isEditMode,_that.staffId,_that.branchId,_that.branchName,_that.createdStaff);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String selectedPosition,  String selectedStatus,  List<StaffPositionEntity> positions,  DateTime? hireDate,  DateTime? dateOfBirth,  String? errorFullName,  String? errorNumberPhone,  String? errorEmail,  String? errorCccd,  String? errorSalary,  bool isSubmitting,  bool isSuccess,  bool isEditMode,  String? staffId,  String? branchId,  String? branchName,  AddStaffEntity? createdStaff)?  $default,) {final _that = this;
switch (_that) {
case _AddStaffState() when $default != null:
return $default(_that.selectedPosition,_that.selectedStatus,_that.positions,_that.hireDate,_that.dateOfBirth,_that.errorFullName,_that.errorNumberPhone,_that.errorEmail,_that.errorCccd,_that.errorSalary,_that.isSubmitting,_that.isSuccess,_that.isEditMode,_that.staffId,_that.branchId,_that.branchName,_that.createdStaff);case _:
  return null;

}
}

}

/// @nodoc


class _AddStaffState implements AddStaffState {
  const _AddStaffState({this.selectedPosition = 'waiter', this.selectedStatus = 'active',  List<StaffPositionEntity> positions = const [], this.hireDate, this.dateOfBirth, this.errorFullName, this.errorNumberPhone, this.errorEmail, this.errorCccd, this.errorSalary, this.isSubmitting = false, this.isSuccess = false, this.isEditMode = false, this.staffId, this.branchId, this.branchName, this.createdStaff}): _positions = positions;
  

@override@JsonKey() final  String selectedPosition;
@override@JsonKey() final  String selectedStatus;
 final  List<StaffPositionEntity> _positions;
@override@JsonKey() List<StaffPositionEntity> get positions {
  if (_positions is EqualUnmodifiableListView) return _positions;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_positions);
}

@override final  DateTime? hireDate;
@override final  DateTime? dateOfBirth;
@override final  String? errorFullName;
@override final  String? errorNumberPhone;
@override final  String? errorEmail;
@override final  String? errorCccd;
@override final  String? errorSalary;
@override@JsonKey() final  bool isSubmitting;
@override@JsonKey() final  bool isSuccess;
@override@JsonKey() final  bool isEditMode;
@override final  String? staffId;
@override final  String? branchId;
@override final  String? branchName;
@override final  AddStaffEntity? createdStaff;

/// Create a copy of AddStaffState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AddStaffStateCopyWith<_AddStaffState> get copyWith => __$AddStaffStateCopyWithImpl<_AddStaffState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AddStaffState&&(identical(other.selectedPosition, selectedPosition) || other.selectedPosition == selectedPosition)&&(identical(other.selectedStatus, selectedStatus) || other.selectedStatus == selectedStatus)&&const DeepCollectionEquality().equals(other.positions, _positions)&&(identical(other.hireDate, hireDate) || other.hireDate == hireDate)&&(identical(other.dateOfBirth, dateOfBirth) || other.dateOfBirth == dateOfBirth)&&(identical(other.errorFullName, errorFullName) || other.errorFullName == errorFullName)&&(identical(other.errorNumberPhone, errorNumberPhone) || other.errorNumberPhone == errorNumberPhone)&&(identical(other.errorEmail, errorEmail) || other.errorEmail == errorEmail)&&(identical(other.errorCccd, errorCccd) || other.errorCccd == errorCccd)&&(identical(other.errorSalary, errorSalary) || other.errorSalary == errorSalary)&&(identical(other.isSubmitting, isSubmitting) || other.isSubmitting == isSubmitting)&&(identical(other.isSuccess, isSuccess) || other.isSuccess == isSuccess)&&(identical(other.isEditMode, isEditMode) || other.isEditMode == isEditMode)&&(identical(other.staffId, staffId) || other.staffId == staffId)&&(identical(other.branchId, branchId) || other.branchId == branchId)&&(identical(other.branchName, branchName) || other.branchName == branchName)&&(identical(other.createdStaff, createdStaff) || other.createdStaff == createdStaff));
}


@override
int get hashCode {
    return Object.hash(runtimeType,selectedPosition,selectedStatus,const DeepCollectionEquality().hash(_positions),hireDate,dateOfBirth,errorFullName,errorNumberPhone,errorEmail,errorCccd,errorSalary,isSubmitting,isSuccess,isEditMode,staffId,branchId,branchName,createdStaff);
}

@override
String toString() {
    return 'AddStaffState(selectedPosition: $selectedPosition, selectedStatus: $selectedStatus, positions: $positions, hireDate: $hireDate, dateOfBirth: $dateOfBirth, errorFullName: $errorFullName, errorNumberPhone: $errorNumberPhone, errorEmail: $errorEmail, errorCccd: $errorCccd, errorSalary: $errorSalary, isSubmitting: $isSubmitting, isSuccess: $isSuccess, isEditMode: $isEditMode, staffId: $staffId, branchId: $branchId, branchName: $branchName, createdStaff: $createdStaff)';
}


}

/// @nodoc
abstract mixin class _$AddStaffStateCopyWith<$Res> implements $AddStaffStateCopyWith<$Res> {
  factory _$AddStaffStateCopyWith(_AddStaffState value, $Res Function(_AddStaffState) _then) = __$AddStaffStateCopyWithImpl;
@override @useResult
$Res call({
 String selectedPosition, String selectedStatus, List<StaffPositionEntity> positions, DateTime? hireDate, DateTime? dateOfBirth, String? errorFullName, String? errorNumberPhone, String? errorEmail, String? errorCccd, String? errorSalary, bool isSubmitting, bool isSuccess, bool isEditMode, String? staffId, String? branchId, String? branchName, AddStaffEntity? createdStaff
});




}
/// @nodoc
class __$AddStaffStateCopyWithImpl<$Res>
    implements _$AddStaffStateCopyWith<$Res> {
  __$AddStaffStateCopyWithImpl(this._self, this._then);

  final _AddStaffState _self;
  final $Res Function(_AddStaffState) _then;

/// Create a copy of AddStaffState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? selectedPosition = null,Object? selectedStatus = null,Object? positions = null,Object? hireDate = freezed,Object? dateOfBirth = freezed,Object? errorFullName = freezed,Object? errorNumberPhone = freezed,Object? errorEmail = freezed,Object? errorCccd = freezed,Object? errorSalary = freezed,Object? isSubmitting = null,Object? isSuccess = null,Object? isEditMode = null,Object? staffId = freezed,Object? branchId = freezed,Object? branchName = freezed,Object? createdStaff = freezed,}) {
  return _then(_AddStaffState(
selectedPosition: null == selectedPosition ? _self.selectedPosition : selectedPosition // ignore: cast_nullable_to_non_nullable
as String,selectedStatus: null == selectedStatus ? _self.selectedStatus : selectedStatus // ignore: cast_nullable_to_non_nullable
as String,positions: null == positions ? _self._positions : positions // ignore: cast_nullable_to_non_nullable
as List<StaffPositionEntity>,hireDate: freezed == hireDate ? _self.hireDate : hireDate // ignore: cast_nullable_to_non_nullable
as DateTime?,dateOfBirth: freezed == dateOfBirth ? _self.dateOfBirth : dateOfBirth // ignore: cast_nullable_to_non_nullable
as DateTime?,errorFullName: freezed == errorFullName ? _self.errorFullName : errorFullName // ignore: cast_nullable_to_non_nullable
as String?,errorNumberPhone: freezed == errorNumberPhone ? _self.errorNumberPhone : errorNumberPhone // ignore: cast_nullable_to_non_nullable
as String?,errorEmail: freezed == errorEmail ? _self.errorEmail : errorEmail // ignore: cast_nullable_to_non_nullable
as String?,errorCccd: freezed == errorCccd ? _self.errorCccd : errorCccd // ignore: cast_nullable_to_non_nullable
as String?,errorSalary: freezed == errorSalary ? _self.errorSalary : errorSalary // ignore: cast_nullable_to_non_nullable
as String?,isSubmitting: null == isSubmitting ? _self.isSubmitting : isSubmitting // ignore: cast_nullable_to_non_nullable
as bool,isSuccess: null == isSuccess ? _self.isSuccess : isSuccess // ignore: cast_nullable_to_non_nullable
as bool,isEditMode: null == isEditMode ? _self.isEditMode : isEditMode // ignore: cast_nullable_to_non_nullable
as bool,staffId: freezed == staffId ? _self.staffId : staffId // ignore: cast_nullable_to_non_nullable
as String?,branchId: freezed == branchId ? _self.branchId : branchId // ignore: cast_nullable_to_non_nullable
as String?,branchName: freezed == branchName ? _self.branchName : branchName // ignore: cast_nullable_to_non_nullable
as String?,createdStaff: freezed == createdStaff ? _self.createdStaff : createdStaff // ignore: cast_nullable_to_non_nullable
as AddStaffEntity?,
  ));
}


}

// dart format on
