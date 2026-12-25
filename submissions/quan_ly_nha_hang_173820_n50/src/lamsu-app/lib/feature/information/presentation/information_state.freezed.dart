// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'information_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$InformationState {

 UserEntity? get user; String get role; String get status; String? get errorDisplayName; String? get errorNumberPhone; String? get errorRole; String? get errorStatus; bool get isSuccess;
/// Create a copy of InformationState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$InformationStateCopyWith<InformationState> get copyWith => _$InformationStateCopyWithImpl<InformationState>(this as InformationState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as InformationState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is InformationState&&(identical(other.user, _this.user) || other.user == _this.user)&&(identical(other.role, _this.role) || other.role == _this.role)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.errorDisplayName, _this.errorDisplayName) || other.errorDisplayName == _this.errorDisplayName)&&(identical(other.errorNumberPhone, _this.errorNumberPhone) || other.errorNumberPhone == _this.errorNumberPhone)&&(identical(other.errorRole, _this.errorRole) || other.errorRole == _this.errorRole)&&(identical(other.errorStatus, _this.errorStatus) || other.errorStatus == _this.errorStatus)&&(identical(other.isSuccess, _this.isSuccess) || other.isSuccess == _this.isSuccess));
}


@override
int get hashCode {
  final _this = this as InformationState;
  return Object.hash(runtimeType,_this.user,_this.role,_this.status,_this.errorDisplayName,_this.errorNumberPhone,_this.errorRole,_this.errorStatus,_this.isSuccess);
}

@override
String toString() {
  final _this = this as InformationState;
  return 'InformationState(user: ${_this.user}, role: ${_this.role}, status: ${_this.status}, errorDisplayName: ${_this.errorDisplayName}, errorNumberPhone: ${_this.errorNumberPhone}, errorRole: ${_this.errorRole}, errorStatus: ${_this.errorStatus}, isSuccess: ${_this.isSuccess})';
}


}

/// @nodoc
abstract mixin class $InformationStateCopyWith<$Res>  {
  factory $InformationStateCopyWith(InformationState value, $Res Function(InformationState) _then) = _$InformationStateCopyWithImpl;
@useResult
$Res call({
 UserEntity? user, String role, String status, String? errorDisplayName, String? errorNumberPhone, String? errorRole, String? errorStatus, bool isSuccess
});




}
/// @nodoc
class _$InformationStateCopyWithImpl<$Res>
    implements $InformationStateCopyWith<$Res> {
  _$InformationStateCopyWithImpl(this._self, this._then);

  final InformationState _self;
  final $Res Function(InformationState) _then;

/// Create a copy of InformationState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? user = freezed,Object? role = null,Object? status = null,Object? errorDisplayName = freezed,Object? errorNumberPhone = freezed,Object? errorRole = freezed,Object? errorStatus = freezed,Object? isSuccess = null,}) {
  return _then(InformationState(
user: freezed == user ? _self.user : user // ignore: cast_nullable_to_non_nullable
as UserEntity?,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as String,errorDisplayName: freezed == errorDisplayName ? _self.errorDisplayName : errorDisplayName // ignore: cast_nullable_to_non_nullable
as String?,errorNumberPhone: freezed == errorNumberPhone ? _self.errorNumberPhone : errorNumberPhone // ignore: cast_nullable_to_non_nullable
as String?,errorRole: freezed == errorRole ? _self.errorRole : errorRole // ignore: cast_nullable_to_non_nullable
as String?,errorStatus: freezed == errorStatus ? _self.errorStatus : errorStatus // ignore: cast_nullable_to_non_nullable
as String?,isSuccess: null == isSuccess ? _self.isSuccess : isSuccess // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [InformationState].
extension InformationStatePatterns on InformationState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _InformationState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _InformationState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _InformationState value)  $default,){
final _that = this;
switch (_that) {
case _InformationState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _InformationState value)?  $default,){
final _that = this;
switch (_that) {
case _InformationState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( UserEntity? user,  String role,  String status,  String? errorDisplayName,  String? errorNumberPhone,  String? errorRole,  String? errorStatus,  bool isSuccess)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _InformationState() when $default != null:
return $default(_that.user,_that.role,_that.status,_that.errorDisplayName,_that.errorNumberPhone,_that.errorRole,_that.errorStatus,_that.isSuccess);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( UserEntity? user,  String role,  String status,  String? errorDisplayName,  String? errorNumberPhone,  String? errorRole,  String? errorStatus,  bool isSuccess)  $default,) {final _that = this;
switch (_that) {
case _InformationState():
return $default(_that.user,_that.role,_that.status,_that.errorDisplayName,_that.errorNumberPhone,_that.errorRole,_that.errorStatus,_that.isSuccess);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( UserEntity? user,  String role,  String status,  String? errorDisplayName,  String? errorNumberPhone,  String? errorRole,  String? errorStatus,  bool isSuccess)?  $default,) {final _that = this;
switch (_that) {
case _InformationState() when $default != null:
return $default(_that.user,_that.role,_that.status,_that.errorDisplayName,_that.errorNumberPhone,_that.errorRole,_that.errorStatus,_that.isSuccess);case _:
  return null;

}
}

}

/// @nodoc


class _InformationState implements InformationState {
  const _InformationState({this.user, this.role = 'staff', this.status = 'active', this.errorDisplayName, this.errorNumberPhone, this.errorRole, this.errorStatus, this.isSuccess = false});
  

@override final  UserEntity? user;
@override@JsonKey() final  String role;
@override@JsonKey() final  String status;
@override final  String? errorDisplayName;
@override final  String? errorNumberPhone;
@override final  String? errorRole;
@override final  String? errorStatus;
@override@JsonKey() final  bool isSuccess;

/// Create a copy of InformationState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$InformationStateCopyWith<_InformationState> get copyWith => __$InformationStateCopyWithImpl<_InformationState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _InformationState&&(identical(other.user, user) || other.user == user)&&(identical(other.role, role) || other.role == role)&&(identical(other.status, status) || other.status == status)&&(identical(other.errorDisplayName, errorDisplayName) || other.errorDisplayName == errorDisplayName)&&(identical(other.errorNumberPhone, errorNumberPhone) || other.errorNumberPhone == errorNumberPhone)&&(identical(other.errorRole, errorRole) || other.errorRole == errorRole)&&(identical(other.errorStatus, errorStatus) || other.errorStatus == errorStatus)&&(identical(other.isSuccess, isSuccess) || other.isSuccess == isSuccess));
}


@override
int get hashCode {
    return Object.hash(runtimeType,user,role,status,errorDisplayName,errorNumberPhone,errorRole,errorStatus,isSuccess);
}

@override
String toString() {
    return 'InformationState(user: $user, role: $role, status: $status, errorDisplayName: $errorDisplayName, errorNumberPhone: $errorNumberPhone, errorRole: $errorRole, errorStatus: $errorStatus, isSuccess: $isSuccess)';
}


}

/// @nodoc
abstract mixin class _$InformationStateCopyWith<$Res> implements $InformationStateCopyWith<$Res> {
  factory _$InformationStateCopyWith(_InformationState value, $Res Function(_InformationState) _then) = __$InformationStateCopyWithImpl;
@override @useResult
$Res call({
 UserEntity? user, String role, String status, String? errorDisplayName, String? errorNumberPhone, String? errorRole, String? errorStatus, bool isSuccess
});




}
/// @nodoc
class __$InformationStateCopyWithImpl<$Res>
    implements _$InformationStateCopyWith<$Res> {
  __$InformationStateCopyWithImpl(this._self, this._then);

  final _InformationState _self;
  final $Res Function(_InformationState) _then;

/// Create a copy of InformationState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? user = freezed,Object? role = null,Object? status = null,Object? errorDisplayName = freezed,Object? errorNumberPhone = freezed,Object? errorRole = freezed,Object? errorStatus = freezed,Object? isSuccess = null,}) {
  return _then(_InformationState(
user: freezed == user ? _self.user : user // ignore: cast_nullable_to_non_nullable
as UserEntity?,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as String,errorDisplayName: freezed == errorDisplayName ? _self.errorDisplayName : errorDisplayName // ignore: cast_nullable_to_non_nullable
as String?,errorNumberPhone: freezed == errorNumberPhone ? _self.errorNumberPhone : errorNumberPhone // ignore: cast_nullable_to_non_nullable
as String?,errorRole: freezed == errorRole ? _self.errorRole : errorRole // ignore: cast_nullable_to_non_nullable
as String?,errorStatus: freezed == errorStatus ? _self.errorStatus : errorStatus // ignore: cast_nullable_to_non_nullable
as String?,isSuccess: null == isSuccess ? _self.isSuccess : isSuccess // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}

// dart format on
