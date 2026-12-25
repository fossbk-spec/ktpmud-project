// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'change_password_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$ChangePasswordState {

 bool get isShowOldPassword; bool get isShowNewPassword; bool get isShowConfirmPassword; String? get errorOldPassword; String? get errorNewPassword; String? get errorConfirmPassword; bool get isSuccess;
/// Create a copy of ChangePasswordState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ChangePasswordStateCopyWith<ChangePasswordState> get copyWith => _$ChangePasswordStateCopyWithImpl<ChangePasswordState>(this as ChangePasswordState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as ChangePasswordState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ChangePasswordState&&(identical(other.isShowOldPassword, _this.isShowOldPassword) || other.isShowOldPassword == _this.isShowOldPassword)&&(identical(other.isShowNewPassword, _this.isShowNewPassword) || other.isShowNewPassword == _this.isShowNewPassword)&&(identical(other.isShowConfirmPassword, _this.isShowConfirmPassword) || other.isShowConfirmPassword == _this.isShowConfirmPassword)&&(identical(other.errorOldPassword, _this.errorOldPassword) || other.errorOldPassword == _this.errorOldPassword)&&(identical(other.errorNewPassword, _this.errorNewPassword) || other.errorNewPassword == _this.errorNewPassword)&&(identical(other.errorConfirmPassword, _this.errorConfirmPassword) || other.errorConfirmPassword == _this.errorConfirmPassword)&&(identical(other.isSuccess, _this.isSuccess) || other.isSuccess == _this.isSuccess));
}


@override
int get hashCode {
  final _this = this as ChangePasswordState;
  return Object.hash(runtimeType,_this.isShowOldPassword,_this.isShowNewPassword,_this.isShowConfirmPassword,_this.errorOldPassword,_this.errorNewPassword,_this.errorConfirmPassword,_this.isSuccess);
}

@override
String toString() {
  final _this = this as ChangePasswordState;
  return 'ChangePasswordState(isShowOldPassword: ${_this.isShowOldPassword}, isShowNewPassword: ${_this.isShowNewPassword}, isShowConfirmPassword: ${_this.isShowConfirmPassword}, errorOldPassword: ${_this.errorOldPassword}, errorNewPassword: ${_this.errorNewPassword}, errorConfirmPassword: ${_this.errorConfirmPassword}, isSuccess: ${_this.isSuccess})';
}


}

/// @nodoc
abstract mixin class $ChangePasswordStateCopyWith<$Res>  {
  factory $ChangePasswordStateCopyWith(ChangePasswordState value, $Res Function(ChangePasswordState) _then) = _$ChangePasswordStateCopyWithImpl;
@useResult
$Res call({
 bool isShowOldPassword, bool isShowNewPassword, bool isShowConfirmPassword, String? errorOldPassword, String? errorNewPassword, String? errorConfirmPassword, bool isSuccess
});




}
/// @nodoc
class _$ChangePasswordStateCopyWithImpl<$Res>
    implements $ChangePasswordStateCopyWith<$Res> {
  _$ChangePasswordStateCopyWithImpl(this._self, this._then);

  final ChangePasswordState _self;
  final $Res Function(ChangePasswordState) _then;

/// Create a copy of ChangePasswordState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? isShowOldPassword = null,Object? isShowNewPassword = null,Object? isShowConfirmPassword = null,Object? errorOldPassword = freezed,Object? errorNewPassword = freezed,Object? errorConfirmPassword = freezed,Object? isSuccess = null,}) {
  return _then(ChangePasswordState(
isShowOldPassword: null == isShowOldPassword ? _self.isShowOldPassword : isShowOldPassword // ignore: cast_nullable_to_non_nullable
as bool,isShowNewPassword: null == isShowNewPassword ? _self.isShowNewPassword : isShowNewPassword // ignore: cast_nullable_to_non_nullable
as bool,isShowConfirmPassword: null == isShowConfirmPassword ? _self.isShowConfirmPassword : isShowConfirmPassword // ignore: cast_nullable_to_non_nullable
as bool,errorOldPassword: freezed == errorOldPassword ? _self.errorOldPassword : errorOldPassword // ignore: cast_nullable_to_non_nullable
as String?,errorNewPassword: freezed == errorNewPassword ? _self.errorNewPassword : errorNewPassword // ignore: cast_nullable_to_non_nullable
as String?,errorConfirmPassword: freezed == errorConfirmPassword ? _self.errorConfirmPassword : errorConfirmPassword // ignore: cast_nullable_to_non_nullable
as String?,isSuccess: null == isSuccess ? _self.isSuccess : isSuccess // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [ChangePasswordState].
extension ChangePasswordStatePatterns on ChangePasswordState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ChangePasswordState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ChangePasswordState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ChangePasswordState value)  $default,){
final _that = this;
switch (_that) {
case _ChangePasswordState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ChangePasswordState value)?  $default,){
final _that = this;
switch (_that) {
case _ChangePasswordState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( bool isShowOldPassword,  bool isShowNewPassword,  bool isShowConfirmPassword,  String? errorOldPassword,  String? errorNewPassword,  String? errorConfirmPassword,  bool isSuccess)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ChangePasswordState() when $default != null:
return $default(_that.isShowOldPassword,_that.isShowNewPassword,_that.isShowConfirmPassword,_that.errorOldPassword,_that.errorNewPassword,_that.errorConfirmPassword,_that.isSuccess);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( bool isShowOldPassword,  bool isShowNewPassword,  bool isShowConfirmPassword,  String? errorOldPassword,  String? errorNewPassword,  String? errorConfirmPassword,  bool isSuccess)  $default,) {final _that = this;
switch (_that) {
case _ChangePasswordState():
return $default(_that.isShowOldPassword,_that.isShowNewPassword,_that.isShowConfirmPassword,_that.errorOldPassword,_that.errorNewPassword,_that.errorConfirmPassword,_that.isSuccess);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( bool isShowOldPassword,  bool isShowNewPassword,  bool isShowConfirmPassword,  String? errorOldPassword,  String? errorNewPassword,  String? errorConfirmPassword,  bool isSuccess)?  $default,) {final _that = this;
switch (_that) {
case _ChangePasswordState() when $default != null:
return $default(_that.isShowOldPassword,_that.isShowNewPassword,_that.isShowConfirmPassword,_that.errorOldPassword,_that.errorNewPassword,_that.errorConfirmPassword,_that.isSuccess);case _:
  return null;

}
}

}

/// @nodoc


class _ChangePasswordState implements ChangePasswordState {
  const _ChangePasswordState({this.isShowOldPassword = false, this.isShowNewPassword = false, this.isShowConfirmPassword = false, this.errorOldPassword, this.errorNewPassword, this.errorConfirmPassword, this.isSuccess = false});
  

@override@JsonKey() final  bool isShowOldPassword;
@override@JsonKey() final  bool isShowNewPassword;
@override@JsonKey() final  bool isShowConfirmPassword;
@override final  String? errorOldPassword;
@override final  String? errorNewPassword;
@override final  String? errorConfirmPassword;
@override@JsonKey() final  bool isSuccess;

/// Create a copy of ChangePasswordState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ChangePasswordStateCopyWith<_ChangePasswordState> get copyWith => __$ChangePasswordStateCopyWithImpl<_ChangePasswordState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ChangePasswordState&&(identical(other.isShowOldPassword, isShowOldPassword) || other.isShowOldPassword == isShowOldPassword)&&(identical(other.isShowNewPassword, isShowNewPassword) || other.isShowNewPassword == isShowNewPassword)&&(identical(other.isShowConfirmPassword, isShowConfirmPassword) || other.isShowConfirmPassword == isShowConfirmPassword)&&(identical(other.errorOldPassword, errorOldPassword) || other.errorOldPassword == errorOldPassword)&&(identical(other.errorNewPassword, errorNewPassword) || other.errorNewPassword == errorNewPassword)&&(identical(other.errorConfirmPassword, errorConfirmPassword) || other.errorConfirmPassword == errorConfirmPassword)&&(identical(other.isSuccess, isSuccess) || other.isSuccess == isSuccess));
}


@override
int get hashCode {
    return Object.hash(runtimeType,isShowOldPassword,isShowNewPassword,isShowConfirmPassword,errorOldPassword,errorNewPassword,errorConfirmPassword,isSuccess);
}

@override
String toString() {
    return 'ChangePasswordState(isShowOldPassword: $isShowOldPassword, isShowNewPassword: $isShowNewPassword, isShowConfirmPassword: $isShowConfirmPassword, errorOldPassword: $errorOldPassword, errorNewPassword: $errorNewPassword, errorConfirmPassword: $errorConfirmPassword, isSuccess: $isSuccess)';
}


}

/// @nodoc
abstract mixin class _$ChangePasswordStateCopyWith<$Res> implements $ChangePasswordStateCopyWith<$Res> {
  factory _$ChangePasswordStateCopyWith(_ChangePasswordState value, $Res Function(_ChangePasswordState) _then) = __$ChangePasswordStateCopyWithImpl;
@override @useResult
$Res call({
 bool isShowOldPassword, bool isShowNewPassword, bool isShowConfirmPassword, String? errorOldPassword, String? errorNewPassword, String? errorConfirmPassword, bool isSuccess
});




}
/// @nodoc
class __$ChangePasswordStateCopyWithImpl<$Res>
    implements _$ChangePasswordStateCopyWith<$Res> {
  __$ChangePasswordStateCopyWithImpl(this._self, this._then);

  final _ChangePasswordState _self;
  final $Res Function(_ChangePasswordState) _then;

/// Create a copy of ChangePasswordState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? isShowOldPassword = null,Object? isShowNewPassword = null,Object? isShowConfirmPassword = null,Object? errorOldPassword = freezed,Object? errorNewPassword = freezed,Object? errorConfirmPassword = freezed,Object? isSuccess = null,}) {
  return _then(_ChangePasswordState(
isShowOldPassword: null == isShowOldPassword ? _self.isShowOldPassword : isShowOldPassword // ignore: cast_nullable_to_non_nullable
as bool,isShowNewPassword: null == isShowNewPassword ? _self.isShowNewPassword : isShowNewPassword // ignore: cast_nullable_to_non_nullable
as bool,isShowConfirmPassword: null == isShowConfirmPassword ? _self.isShowConfirmPassword : isShowConfirmPassword // ignore: cast_nullable_to_non_nullable
as bool,errorOldPassword: freezed == errorOldPassword ? _self.errorOldPassword : errorOldPassword // ignore: cast_nullable_to_non_nullable
as String?,errorNewPassword: freezed == errorNewPassword ? _self.errorNewPassword : errorNewPassword // ignore: cast_nullable_to_non_nullable
as String?,errorConfirmPassword: freezed == errorConfirmPassword ? _self.errorConfirmPassword : errorConfirmPassword // ignore: cast_nullable_to_non_nullable
as String?,isSuccess: null == isSuccess ? _self.isSuccess : isSuccess // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}

// dart format on
