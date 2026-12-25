// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'register_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$RegisterState {

 bool get isShowPassword; bool get isShowConfirmPassword; String? get errorUsername; String? get errorDisplayName; String? get errorEmail; String? get errorNumberPhone; String? get errorPassword; String? get errorConfirmPassword;
/// Create a copy of RegisterState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$RegisterStateCopyWith<RegisterState> get copyWith => _$RegisterStateCopyWithImpl<RegisterState>(this as RegisterState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as RegisterState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is RegisterState&&(identical(other.isShowPassword, _this.isShowPassword) || other.isShowPassword == _this.isShowPassword)&&(identical(other.isShowConfirmPassword, _this.isShowConfirmPassword) || other.isShowConfirmPassword == _this.isShowConfirmPassword)&&(identical(other.errorUsername, _this.errorUsername) || other.errorUsername == _this.errorUsername)&&(identical(other.errorDisplayName, _this.errorDisplayName) || other.errorDisplayName == _this.errorDisplayName)&&(identical(other.errorEmail, _this.errorEmail) || other.errorEmail == _this.errorEmail)&&(identical(other.errorNumberPhone, _this.errorNumberPhone) || other.errorNumberPhone == _this.errorNumberPhone)&&(identical(other.errorPassword, _this.errorPassword) || other.errorPassword == _this.errorPassword)&&(identical(other.errorConfirmPassword, _this.errorConfirmPassword) || other.errorConfirmPassword == _this.errorConfirmPassword));
}


@override
int get hashCode {
  final _this = this as RegisterState;
  return Object.hash(runtimeType,_this.isShowPassword,_this.isShowConfirmPassword,_this.errorUsername,_this.errorDisplayName,_this.errorEmail,_this.errorNumberPhone,_this.errorPassword,_this.errorConfirmPassword);
}

@override
String toString() {
  final _this = this as RegisterState;
  return 'RegisterState(isShowPassword: ${_this.isShowPassword}, isShowConfirmPassword: ${_this.isShowConfirmPassword}, errorUsername: ${_this.errorUsername}, errorDisplayName: ${_this.errorDisplayName}, errorEmail: ${_this.errorEmail}, errorNumberPhone: ${_this.errorNumberPhone}, errorPassword: ${_this.errorPassword}, errorConfirmPassword: ${_this.errorConfirmPassword})';
}


}

/// @nodoc
abstract mixin class $RegisterStateCopyWith<$Res>  {
  factory $RegisterStateCopyWith(RegisterState value, $Res Function(RegisterState) _then) = _$RegisterStateCopyWithImpl;
@useResult
$Res call({
 bool isShowPassword, bool isShowConfirmPassword, String? errorUsername, String? errorDisplayName, String? errorEmail, String? errorNumberPhone, String? errorPassword, String? errorConfirmPassword
});




}
/// @nodoc
class _$RegisterStateCopyWithImpl<$Res>
    implements $RegisterStateCopyWith<$Res> {
  _$RegisterStateCopyWithImpl(this._self, this._then);

  final RegisterState _self;
  final $Res Function(RegisterState) _then;

/// Create a copy of RegisterState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? isShowPassword = null,Object? isShowConfirmPassword = null,Object? errorUsername = freezed,Object? errorDisplayName = freezed,Object? errorEmail = freezed,Object? errorNumberPhone = freezed,Object? errorPassword = freezed,Object? errorConfirmPassword = freezed,}) {
  return _then(RegisterState(
isShowPassword: null == isShowPassword ? _self.isShowPassword : isShowPassword // ignore: cast_nullable_to_non_nullable
as bool,isShowConfirmPassword: null == isShowConfirmPassword ? _self.isShowConfirmPassword : isShowConfirmPassword // ignore: cast_nullable_to_non_nullable
as bool,errorUsername: freezed == errorUsername ? _self.errorUsername : errorUsername // ignore: cast_nullable_to_non_nullable
as String?,errorDisplayName: freezed == errorDisplayName ? _self.errorDisplayName : errorDisplayName // ignore: cast_nullable_to_non_nullable
as String?,errorEmail: freezed == errorEmail ? _self.errorEmail : errorEmail // ignore: cast_nullable_to_non_nullable
as String?,errorNumberPhone: freezed == errorNumberPhone ? _self.errorNumberPhone : errorNumberPhone // ignore: cast_nullable_to_non_nullable
as String?,errorPassword: freezed == errorPassword ? _self.errorPassword : errorPassword // ignore: cast_nullable_to_non_nullable
as String?,errorConfirmPassword: freezed == errorConfirmPassword ? _self.errorConfirmPassword : errorConfirmPassword // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [RegisterState].
extension RegisterStatePatterns on RegisterState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _RegisterState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _RegisterState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _RegisterState value)  $default,){
final _that = this;
switch (_that) {
case _RegisterState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _RegisterState value)?  $default,){
final _that = this;
switch (_that) {
case _RegisterState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( bool isShowPassword,  bool isShowConfirmPassword,  String? errorUsername,  String? errorDisplayName,  String? errorEmail,  String? errorNumberPhone,  String? errorPassword,  String? errorConfirmPassword)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _RegisterState() when $default != null:
return $default(_that.isShowPassword,_that.isShowConfirmPassword,_that.errorUsername,_that.errorDisplayName,_that.errorEmail,_that.errorNumberPhone,_that.errorPassword,_that.errorConfirmPassword);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( bool isShowPassword,  bool isShowConfirmPassword,  String? errorUsername,  String? errorDisplayName,  String? errorEmail,  String? errorNumberPhone,  String? errorPassword,  String? errorConfirmPassword)  $default,) {final _that = this;
switch (_that) {
case _RegisterState():
return $default(_that.isShowPassword,_that.isShowConfirmPassword,_that.errorUsername,_that.errorDisplayName,_that.errorEmail,_that.errorNumberPhone,_that.errorPassword,_that.errorConfirmPassword);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( bool isShowPassword,  bool isShowConfirmPassword,  String? errorUsername,  String? errorDisplayName,  String? errorEmail,  String? errorNumberPhone,  String? errorPassword,  String? errorConfirmPassword)?  $default,) {final _that = this;
switch (_that) {
case _RegisterState() when $default != null:
return $default(_that.isShowPassword,_that.isShowConfirmPassword,_that.errorUsername,_that.errorDisplayName,_that.errorEmail,_that.errorNumberPhone,_that.errorPassword,_that.errorConfirmPassword);case _:
  return null;

}
}

}

/// @nodoc


class _RegisterState implements RegisterState {
  const _RegisterState({this.isShowPassword = false, this.isShowConfirmPassword = false, this.errorUsername = null, this.errorDisplayName = null, this.errorEmail = null, this.errorNumberPhone = null, this.errorPassword = null, this.errorConfirmPassword = null});
  

@override@JsonKey() final  bool isShowPassword;
@override@JsonKey() final  bool isShowConfirmPassword;
@override@JsonKey() final  String? errorUsername;
@override@JsonKey() final  String? errorDisplayName;
@override@JsonKey() final  String? errorEmail;
@override@JsonKey() final  String? errorNumberPhone;
@override@JsonKey() final  String? errorPassword;
@override@JsonKey() final  String? errorConfirmPassword;

/// Create a copy of RegisterState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$RegisterStateCopyWith<_RegisterState> get copyWith => __$RegisterStateCopyWithImpl<_RegisterState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _RegisterState&&(identical(other.isShowPassword, isShowPassword) || other.isShowPassword == isShowPassword)&&(identical(other.isShowConfirmPassword, isShowConfirmPassword) || other.isShowConfirmPassword == isShowConfirmPassword)&&(identical(other.errorUsername, errorUsername) || other.errorUsername == errorUsername)&&(identical(other.errorDisplayName, errorDisplayName) || other.errorDisplayName == errorDisplayName)&&(identical(other.errorEmail, errorEmail) || other.errorEmail == errorEmail)&&(identical(other.errorNumberPhone, errorNumberPhone) || other.errorNumberPhone == errorNumberPhone)&&(identical(other.errorPassword, errorPassword) || other.errorPassword == errorPassword)&&(identical(other.errorConfirmPassword, errorConfirmPassword) || other.errorConfirmPassword == errorConfirmPassword));
}


@override
int get hashCode {
    return Object.hash(runtimeType,isShowPassword,isShowConfirmPassword,errorUsername,errorDisplayName,errorEmail,errorNumberPhone,errorPassword,errorConfirmPassword);
}

@override
String toString() {
    return 'RegisterState(isShowPassword: $isShowPassword, isShowConfirmPassword: $isShowConfirmPassword, errorUsername: $errorUsername, errorDisplayName: $errorDisplayName, errorEmail: $errorEmail, errorNumberPhone: $errorNumberPhone, errorPassword: $errorPassword, errorConfirmPassword: $errorConfirmPassword)';
}


}

/// @nodoc
abstract mixin class _$RegisterStateCopyWith<$Res> implements $RegisterStateCopyWith<$Res> {
  factory _$RegisterStateCopyWith(_RegisterState value, $Res Function(_RegisterState) _then) = __$RegisterStateCopyWithImpl;
@override @useResult
$Res call({
 bool isShowPassword, bool isShowConfirmPassword, String? errorUsername, String? errorDisplayName, String? errorEmail, String? errorNumberPhone, String? errorPassword, String? errorConfirmPassword
});




}
/// @nodoc
class __$RegisterStateCopyWithImpl<$Res>
    implements _$RegisterStateCopyWith<$Res> {
  __$RegisterStateCopyWithImpl(this._self, this._then);

  final _RegisterState _self;
  final $Res Function(_RegisterState) _then;

/// Create a copy of RegisterState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? isShowPassword = null,Object? isShowConfirmPassword = null,Object? errorUsername = freezed,Object? errorDisplayName = freezed,Object? errorEmail = freezed,Object? errorNumberPhone = freezed,Object? errorPassword = freezed,Object? errorConfirmPassword = freezed,}) {
  return _then(_RegisterState(
isShowPassword: null == isShowPassword ? _self.isShowPassword : isShowPassword // ignore: cast_nullable_to_non_nullable
as bool,isShowConfirmPassword: null == isShowConfirmPassword ? _self.isShowConfirmPassword : isShowConfirmPassword // ignore: cast_nullable_to_non_nullable
as bool,errorUsername: freezed == errorUsername ? _self.errorUsername : errorUsername // ignore: cast_nullable_to_non_nullable
as String?,errorDisplayName: freezed == errorDisplayName ? _self.errorDisplayName : errorDisplayName // ignore: cast_nullable_to_non_nullable
as String?,errorEmail: freezed == errorEmail ? _self.errorEmail : errorEmail // ignore: cast_nullable_to_non_nullable
as String?,errorNumberPhone: freezed == errorNumberPhone ? _self.errorNumberPhone : errorNumberPhone // ignore: cast_nullable_to_non_nullable
as String?,errorPassword: freezed == errorPassword ? _self.errorPassword : errorPassword // ignore: cast_nullable_to_non_nullable
as String?,errorConfirmPassword: freezed == errorConfirmPassword ? _self.errorConfirmPassword : errorConfirmPassword // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
