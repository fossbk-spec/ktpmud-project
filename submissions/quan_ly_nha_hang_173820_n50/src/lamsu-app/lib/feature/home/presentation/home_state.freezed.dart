// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'home_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$HomeState {

 ListBranchEntity? get branch; DashboardOverviewEntity? get overview; List<PeakHourEntity>? get peakHours; List<BestSellerEntity>? get bestSellers; List<OperationalAlertEntity>? get alerts; String? get selectedBranchId; bool get isLoading;
/// Create a copy of HomeState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$HomeStateCopyWith<HomeState> get copyWith => _$HomeStateCopyWithImpl<HomeState>(this as HomeState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as HomeState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is HomeState&&(identical(other.branch, _this.branch) || other.branch == _this.branch)&&(identical(other.overview, _this.overview) || other.overview == _this.overview)&&const DeepCollectionEquality().equals(other.peakHours, _this.peakHours)&&const DeepCollectionEquality().equals(other.bestSellers, _this.bestSellers)&&const DeepCollectionEquality().equals(other.alerts, _this.alerts)&&(identical(other.selectedBranchId, _this.selectedBranchId) || other.selectedBranchId == _this.selectedBranchId)&&(identical(other.isLoading, _this.isLoading) || other.isLoading == _this.isLoading));
}


@override
int get hashCode {
  final _this = this as HomeState;
  return Object.hash(runtimeType,_this.branch,_this.overview,const DeepCollectionEquality().hash(_this.peakHours),const DeepCollectionEquality().hash(_this.bestSellers),const DeepCollectionEquality().hash(_this.alerts),_this.selectedBranchId,_this.isLoading);
}

@override
String toString() {
  final _this = this as HomeState;
  return 'HomeState(branch: ${_this.branch}, overview: ${_this.overview}, peakHours: ${_this.peakHours}, bestSellers: ${_this.bestSellers}, alerts: ${_this.alerts}, selectedBranchId: ${_this.selectedBranchId}, isLoading: ${_this.isLoading})';
}


}

/// @nodoc
abstract mixin class $HomeStateCopyWith<$Res>  {
  factory $HomeStateCopyWith(HomeState value, $Res Function(HomeState) _then) = _$HomeStateCopyWithImpl;
@useResult
$Res call({
 ListBranchEntity? branch, DashboardOverviewEntity? overview, List<PeakHourEntity>? peakHours, List<BestSellerEntity>? bestSellers, List<OperationalAlertEntity>? alerts, String? selectedBranchId, bool isLoading
});




}
/// @nodoc
class _$HomeStateCopyWithImpl<$Res>
    implements $HomeStateCopyWith<$Res> {
  _$HomeStateCopyWithImpl(this._self, this._then);

  final HomeState _self;
  final $Res Function(HomeState) _then;

/// Create a copy of HomeState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? branch = freezed,Object? overview = freezed,Object? peakHours = freezed,Object? bestSellers = freezed,Object? alerts = freezed,Object? selectedBranchId = freezed,Object? isLoading = null,}) {
  return _then(HomeState(
branch: freezed == branch ? _self.branch : branch // ignore: cast_nullable_to_non_nullable
as ListBranchEntity?,overview: freezed == overview ? _self.overview : overview // ignore: cast_nullable_to_non_nullable
as DashboardOverviewEntity?,peakHours: freezed == peakHours ? _self.peakHours : peakHours // ignore: cast_nullable_to_non_nullable
as List<PeakHourEntity>?,bestSellers: freezed == bestSellers ? _self.bestSellers : bestSellers // ignore: cast_nullable_to_non_nullable
as List<BestSellerEntity>?,alerts: freezed == alerts ? _self.alerts : alerts // ignore: cast_nullable_to_non_nullable
as List<OperationalAlertEntity>?,selectedBranchId: freezed == selectedBranchId ? _self.selectedBranchId : selectedBranchId // ignore: cast_nullable_to_non_nullable
as String?,isLoading: null == isLoading ? _self.isLoading : isLoading // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [HomeState].
extension HomeStatePatterns on HomeState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _HomeState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _HomeState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _HomeState value)  $default,){
final _that = this;
switch (_that) {
case _HomeState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _HomeState value)?  $default,){
final _that = this;
switch (_that) {
case _HomeState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( ListBranchEntity? branch,  DashboardOverviewEntity? overview,  List<PeakHourEntity>? peakHours,  List<BestSellerEntity>? bestSellers,  List<OperationalAlertEntity>? alerts,  String? selectedBranchId,  bool isLoading)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _HomeState() when $default != null:
return $default(_that.branch,_that.overview,_that.peakHours,_that.bestSellers,_that.alerts,_that.selectedBranchId,_that.isLoading);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( ListBranchEntity? branch,  DashboardOverviewEntity? overview,  List<PeakHourEntity>? peakHours,  List<BestSellerEntity>? bestSellers,  List<OperationalAlertEntity>? alerts,  String? selectedBranchId,  bool isLoading)  $default,) {final _that = this;
switch (_that) {
case _HomeState():
return $default(_that.branch,_that.overview,_that.peakHours,_that.bestSellers,_that.alerts,_that.selectedBranchId,_that.isLoading);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( ListBranchEntity? branch,  DashboardOverviewEntity? overview,  List<PeakHourEntity>? peakHours,  List<BestSellerEntity>? bestSellers,  List<OperationalAlertEntity>? alerts,  String? selectedBranchId,  bool isLoading)?  $default,) {final _that = this;
switch (_that) {
case _HomeState() when $default != null:
return $default(_that.branch,_that.overview,_that.peakHours,_that.bestSellers,_that.alerts,_that.selectedBranchId,_that.isLoading);case _:
  return null;

}
}

}

/// @nodoc


class _HomeState implements HomeState {
  const _HomeState({this.branch, this.overview,  List<PeakHourEntity>? peakHours,  List<BestSellerEntity>? bestSellers,  List<OperationalAlertEntity>? alerts, this.selectedBranchId, this.isLoading = false}): _peakHours = peakHours,_bestSellers = bestSellers,_alerts = alerts;
  

@override final  ListBranchEntity? branch;
@override final  DashboardOverviewEntity? overview;
 final  List<PeakHourEntity>? _peakHours;
@override List<PeakHourEntity>? get peakHours {
  final value = _peakHours;
  if (value == null) return null;
  if (_peakHours is EqualUnmodifiableListView) return _peakHours;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

 final  List<BestSellerEntity>? _bestSellers;
@override List<BestSellerEntity>? get bestSellers {
  final value = _bestSellers;
  if (value == null) return null;
  if (_bestSellers is EqualUnmodifiableListView) return _bestSellers;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

 final  List<OperationalAlertEntity>? _alerts;
@override List<OperationalAlertEntity>? get alerts {
  final value = _alerts;
  if (value == null) return null;
  if (_alerts is EqualUnmodifiableListView) return _alerts;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

@override final  String? selectedBranchId;
@override@JsonKey() final  bool isLoading;

/// Create a copy of HomeState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$HomeStateCopyWith<_HomeState> get copyWith => __$HomeStateCopyWithImpl<_HomeState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _HomeState&&(identical(other.branch, branch) || other.branch == branch)&&(identical(other.overview, overview) || other.overview == overview)&&const DeepCollectionEquality().equals(other.peakHours, _peakHours)&&const DeepCollectionEquality().equals(other.bestSellers, _bestSellers)&&const DeepCollectionEquality().equals(other.alerts, _alerts)&&(identical(other.selectedBranchId, selectedBranchId) || other.selectedBranchId == selectedBranchId)&&(identical(other.isLoading, isLoading) || other.isLoading == isLoading));
}


@override
int get hashCode {
    return Object.hash(runtimeType,branch,overview,const DeepCollectionEquality().hash(_peakHours),const DeepCollectionEquality().hash(_bestSellers),const DeepCollectionEquality().hash(_alerts),selectedBranchId,isLoading);
}

@override
String toString() {
    return 'HomeState(branch: $branch, overview: $overview, peakHours: $peakHours, bestSellers: $bestSellers, alerts: $alerts, selectedBranchId: $selectedBranchId, isLoading: $isLoading)';
}


}

/// @nodoc
abstract mixin class _$HomeStateCopyWith<$Res> implements $HomeStateCopyWith<$Res> {
  factory _$HomeStateCopyWith(_HomeState value, $Res Function(_HomeState) _then) = __$HomeStateCopyWithImpl;
@override @useResult
$Res call({
 ListBranchEntity? branch, DashboardOverviewEntity? overview, List<PeakHourEntity>? peakHours, List<BestSellerEntity>? bestSellers, List<OperationalAlertEntity>? alerts, String? selectedBranchId, bool isLoading
});




}
/// @nodoc
class __$HomeStateCopyWithImpl<$Res>
    implements _$HomeStateCopyWith<$Res> {
  __$HomeStateCopyWithImpl(this._self, this._then);

  final _HomeState _self;
  final $Res Function(_HomeState) _then;

/// Create a copy of HomeState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? branch = freezed,Object? overview = freezed,Object? peakHours = freezed,Object? bestSellers = freezed,Object? alerts = freezed,Object? selectedBranchId = freezed,Object? isLoading = null,}) {
  return _then(_HomeState(
branch: freezed == branch ? _self.branch : branch // ignore: cast_nullable_to_non_nullable
as ListBranchEntity?,overview: freezed == overview ? _self.overview : overview // ignore: cast_nullable_to_non_nullable
as DashboardOverviewEntity?,peakHours: freezed == peakHours ? _self._peakHours : peakHours // ignore: cast_nullable_to_non_nullable
as List<PeakHourEntity>?,bestSellers: freezed == bestSellers ? _self._bestSellers : bestSellers // ignore: cast_nullable_to_non_nullable
as List<BestSellerEntity>?,alerts: freezed == alerts ? _self._alerts : alerts // ignore: cast_nullable_to_non_nullable
as List<OperationalAlertEntity>?,selectedBranchId: freezed == selectedBranchId ? _self.selectedBranchId : selectedBranchId // ignore: cast_nullable_to_non_nullable
as String?,isLoading: null == isLoading ? _self.isLoading : isLoading // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}

// dart format on
