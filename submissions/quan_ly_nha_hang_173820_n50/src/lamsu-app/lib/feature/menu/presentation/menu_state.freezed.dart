// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'menu_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$MenuState {

 MenuListEntity? get menuResponse; List<MenuItemEntity> get items; List<String> get categories; String get selectedCategory; String get availabilityFilter; String get searchKeyword; bool get isLoading; bool get isActionLoading;
/// Create a copy of MenuState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MenuStateCopyWith<MenuState> get copyWith => _$MenuStateCopyWithImpl<MenuState>(this as MenuState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as MenuState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is MenuState&&(identical(other.menuResponse, _this.menuResponse) || other.menuResponse == _this.menuResponse)&&const DeepCollectionEquality().equals(other.items, _this.items)&&const DeepCollectionEquality().equals(other.categories, _this.categories)&&(identical(other.selectedCategory, _this.selectedCategory) || other.selectedCategory == _this.selectedCategory)&&(identical(other.availabilityFilter, _this.availabilityFilter) || other.availabilityFilter == _this.availabilityFilter)&&(identical(other.searchKeyword, _this.searchKeyword) || other.searchKeyword == _this.searchKeyword)&&(identical(other.isLoading, _this.isLoading) || other.isLoading == _this.isLoading)&&(identical(other.isActionLoading, _this.isActionLoading) || other.isActionLoading == _this.isActionLoading));
}


@override
int get hashCode {
  final _this = this as MenuState;
  return Object.hash(runtimeType,_this.menuResponse,const DeepCollectionEquality().hash(_this.items),const DeepCollectionEquality().hash(_this.categories),_this.selectedCategory,_this.availabilityFilter,_this.searchKeyword,_this.isLoading,_this.isActionLoading);
}

@override
String toString() {
  final _this = this as MenuState;
  return 'MenuState(menuResponse: ${_this.menuResponse}, items: ${_this.items}, categories: ${_this.categories}, selectedCategory: ${_this.selectedCategory}, availabilityFilter: ${_this.availabilityFilter}, searchKeyword: ${_this.searchKeyword}, isLoading: ${_this.isLoading}, isActionLoading: ${_this.isActionLoading})';
}


}

/// @nodoc
abstract mixin class $MenuStateCopyWith<$Res>  {
  factory $MenuStateCopyWith(MenuState value, $Res Function(MenuState) _then) = _$MenuStateCopyWithImpl;
@useResult
$Res call({
 MenuListEntity? menuResponse, List<MenuItemEntity> items, List<String> categories, String selectedCategory, String availabilityFilter, String searchKeyword, bool isLoading, bool isActionLoading
});




}
/// @nodoc
class _$MenuStateCopyWithImpl<$Res>
    implements $MenuStateCopyWith<$Res> {
  _$MenuStateCopyWithImpl(this._self, this._then);

  final MenuState _self;
  final $Res Function(MenuState) _then;

/// Create a copy of MenuState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? menuResponse = freezed,Object? items = null,Object? categories = null,Object? selectedCategory = null,Object? availabilityFilter = null,Object? searchKeyword = null,Object? isLoading = null,Object? isActionLoading = null,}) {
  return _then(MenuState(
menuResponse: freezed == menuResponse ? _self.menuResponse : menuResponse // ignore: cast_nullable_to_non_nullable
as MenuListEntity?,items: null == items ? _self.items : items // ignore: cast_nullable_to_non_nullable
as List<MenuItemEntity>,categories: null == categories ? _self.categories : categories // ignore: cast_nullable_to_non_nullable
as List<String>,selectedCategory: null == selectedCategory ? _self.selectedCategory : selectedCategory // ignore: cast_nullable_to_non_nullable
as String,availabilityFilter: null == availabilityFilter ? _self.availabilityFilter : availabilityFilter // ignore: cast_nullable_to_non_nullable
as String,searchKeyword: null == searchKeyword ? _self.searchKeyword : searchKeyword // ignore: cast_nullable_to_non_nullable
as String,isLoading: null == isLoading ? _self.isLoading : isLoading // ignore: cast_nullable_to_non_nullable
as bool,isActionLoading: null == isActionLoading ? _self.isActionLoading : isActionLoading // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [MenuState].
extension MenuStatePatterns on MenuState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _MenuState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _MenuState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _MenuState value)  $default,){
final _that = this;
switch (_that) {
case _MenuState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _MenuState value)?  $default,){
final _that = this;
switch (_that) {
case _MenuState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( MenuListEntity? menuResponse,  List<MenuItemEntity> items,  List<String> categories,  String selectedCategory,  String availabilityFilter,  String searchKeyword,  bool isLoading,  bool isActionLoading)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _MenuState() when $default != null:
return $default(_that.menuResponse,_that.items,_that.categories,_that.selectedCategory,_that.availabilityFilter,_that.searchKeyword,_that.isLoading,_that.isActionLoading);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( MenuListEntity? menuResponse,  List<MenuItemEntity> items,  List<String> categories,  String selectedCategory,  String availabilityFilter,  String searchKeyword,  bool isLoading,  bool isActionLoading)  $default,) {final _that = this;
switch (_that) {
case _MenuState():
return $default(_that.menuResponse,_that.items,_that.categories,_that.selectedCategory,_that.availabilityFilter,_that.searchKeyword,_that.isLoading,_that.isActionLoading);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( MenuListEntity? menuResponse,  List<MenuItemEntity> items,  List<String> categories,  String selectedCategory,  String availabilityFilter,  String searchKeyword,  bool isLoading,  bool isActionLoading)?  $default,) {final _that = this;
switch (_that) {
case _MenuState() when $default != null:
return $default(_that.menuResponse,_that.items,_that.categories,_that.selectedCategory,_that.availabilityFilter,_that.searchKeyword,_that.isLoading,_that.isActionLoading);case _:
  return null;

}
}

}

/// @nodoc


class _MenuState implements MenuState {
  const _MenuState({this.menuResponse,  List<MenuItemEntity> items = const [],  List<String> categories = const ['all'], this.selectedCategory = 'all', this.availabilityFilter = 'all', this.searchKeyword = '', this.isLoading = false, this.isActionLoading = false}): _items = items,_categories = categories;
  

@override final  MenuListEntity? menuResponse;
 final  List<MenuItemEntity> _items;
@override@JsonKey() List<MenuItemEntity> get items {
  if (_items is EqualUnmodifiableListView) return _items;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_items);
}

 final  List<String> _categories;
@override@JsonKey() List<String> get categories {
  if (_categories is EqualUnmodifiableListView) return _categories;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_categories);
}

@override@JsonKey() final  String selectedCategory;
@override@JsonKey() final  String availabilityFilter;
@override@JsonKey() final  String searchKeyword;
@override@JsonKey() final  bool isLoading;
@override@JsonKey() final  bool isActionLoading;

/// Create a copy of MenuState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MenuStateCopyWith<_MenuState> get copyWith => __$MenuStateCopyWithImpl<_MenuState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _MenuState&&(identical(other.menuResponse, menuResponse) || other.menuResponse == menuResponse)&&const DeepCollectionEquality().equals(other.items, _items)&&const DeepCollectionEquality().equals(other.categories, _categories)&&(identical(other.selectedCategory, selectedCategory) || other.selectedCategory == selectedCategory)&&(identical(other.availabilityFilter, availabilityFilter) || other.availabilityFilter == availabilityFilter)&&(identical(other.searchKeyword, searchKeyword) || other.searchKeyword == searchKeyword)&&(identical(other.isLoading, isLoading) || other.isLoading == isLoading)&&(identical(other.isActionLoading, isActionLoading) || other.isActionLoading == isActionLoading));
}


@override
int get hashCode {
    return Object.hash(runtimeType,menuResponse,const DeepCollectionEquality().hash(_items),const DeepCollectionEquality().hash(_categories),selectedCategory,availabilityFilter,searchKeyword,isLoading,isActionLoading);
}

@override
String toString() {
    return 'MenuState(menuResponse: $menuResponse, items: $items, categories: $categories, selectedCategory: $selectedCategory, availabilityFilter: $availabilityFilter, searchKeyword: $searchKeyword, isLoading: $isLoading, isActionLoading: $isActionLoading)';
}


}

/// @nodoc
abstract mixin class _$MenuStateCopyWith<$Res> implements $MenuStateCopyWith<$Res> {
  factory _$MenuStateCopyWith(_MenuState value, $Res Function(_MenuState) _then) = __$MenuStateCopyWithImpl;
@override @useResult
$Res call({
 MenuListEntity? menuResponse, List<MenuItemEntity> items, List<String> categories, String selectedCategory, String availabilityFilter, String searchKeyword, bool isLoading, bool isActionLoading
});




}
/// @nodoc
class __$MenuStateCopyWithImpl<$Res>
    implements _$MenuStateCopyWith<$Res> {
  __$MenuStateCopyWithImpl(this._self, this._then);

  final _MenuState _self;
  final $Res Function(_MenuState) _then;

/// Create a copy of MenuState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? menuResponse = freezed,Object? items = null,Object? categories = null,Object? selectedCategory = null,Object? availabilityFilter = null,Object? searchKeyword = null,Object? isLoading = null,Object? isActionLoading = null,}) {
  return _then(_MenuState(
menuResponse: freezed == menuResponse ? _self.menuResponse : menuResponse // ignore: cast_nullable_to_non_nullable
as MenuListEntity?,items: null == items ? _self._items : items // ignore: cast_nullable_to_non_nullable
as List<MenuItemEntity>,categories: null == categories ? _self._categories : categories // ignore: cast_nullable_to_non_nullable
as List<String>,selectedCategory: null == selectedCategory ? _self.selectedCategory : selectedCategory // ignore: cast_nullable_to_non_nullable
as String,availabilityFilter: null == availabilityFilter ? _self.availabilityFilter : availabilityFilter // ignore: cast_nullable_to_non_nullable
as String,searchKeyword: null == searchKeyword ? _self.searchKeyword : searchKeyword // ignore: cast_nullable_to_non_nullable
as String,isLoading: null == isLoading ? _self.isLoading : isLoading // ignore: cast_nullable_to_non_nullable
as bool,isActionLoading: null == isActionLoading ? _self.isActionLoading : isActionLoading // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}

// dart format on
