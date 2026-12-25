// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'table_state.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$TableState {

 List<TableDataEntity> get tables; List<TableDataEntity> get filteredTables; String get selectedStatus; int? get selectedCapacity; String get searchKeyword; bool get isGridView; bool get isLoading; TableDataEntity? get selectedTable; TableEntity? get tableResponse;
/// Create a copy of TableState
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$TableStateCopyWith<TableState> get copyWith => _$TableStateCopyWithImpl<TableState>(this as TableState, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as TableState;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is TableState&&const DeepCollectionEquality().equals(other.tables, _this.tables)&&const DeepCollectionEquality().equals(other.filteredTables, _this.filteredTables)&&(identical(other.selectedStatus, _this.selectedStatus) || other.selectedStatus == _this.selectedStatus)&&(identical(other.selectedCapacity, _this.selectedCapacity) || other.selectedCapacity == _this.selectedCapacity)&&(identical(other.searchKeyword, _this.searchKeyword) || other.searchKeyword == _this.searchKeyword)&&(identical(other.isGridView, _this.isGridView) || other.isGridView == _this.isGridView)&&(identical(other.isLoading, _this.isLoading) || other.isLoading == _this.isLoading)&&(identical(other.selectedTable, _this.selectedTable) || other.selectedTable == _this.selectedTable)&&(identical(other.tableResponse, _this.tableResponse) || other.tableResponse == _this.tableResponse));
}


@override
int get hashCode {
  final _this = this as TableState;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.tables),const DeepCollectionEquality().hash(_this.filteredTables),_this.selectedStatus,_this.selectedCapacity,_this.searchKeyword,_this.isGridView,_this.isLoading,_this.selectedTable,_this.tableResponse);
}

@override
String toString() {
  final _this = this as TableState;
  return 'TableState(tables: ${_this.tables}, filteredTables: ${_this.filteredTables}, selectedStatus: ${_this.selectedStatus}, selectedCapacity: ${_this.selectedCapacity}, searchKeyword: ${_this.searchKeyword}, isGridView: ${_this.isGridView}, isLoading: ${_this.isLoading}, selectedTable: ${_this.selectedTable}, tableResponse: ${_this.tableResponse})';
}


}

/// @nodoc
abstract mixin class $TableStateCopyWith<$Res>  {
  factory $TableStateCopyWith(TableState value, $Res Function(TableState) _then) = _$TableStateCopyWithImpl;
@useResult
$Res call({
 List<TableDataEntity> tables, List<TableDataEntity> filteredTables, String selectedStatus, int? selectedCapacity, String searchKeyword, bool isGridView, bool isLoading, TableDataEntity? selectedTable, TableEntity? tableResponse
});




}
/// @nodoc
class _$TableStateCopyWithImpl<$Res>
    implements $TableStateCopyWith<$Res> {
  _$TableStateCopyWithImpl(this._self, this._then);

  final TableState _self;
  final $Res Function(TableState) _then;

/// Create a copy of TableState
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? tables = null,Object? filteredTables = null,Object? selectedStatus = null,Object? selectedCapacity = freezed,Object? searchKeyword = null,Object? isGridView = null,Object? isLoading = null,Object? selectedTable = freezed,Object? tableResponse = freezed,}) {
  return _then(TableState(
tables: null == tables ? _self.tables : tables // ignore: cast_nullable_to_non_nullable
as List<TableDataEntity>,filteredTables: null == filteredTables ? _self.filteredTables : filteredTables // ignore: cast_nullable_to_non_nullable
as List<TableDataEntity>,selectedStatus: null == selectedStatus ? _self.selectedStatus : selectedStatus // ignore: cast_nullable_to_non_nullable
as String,selectedCapacity: freezed == selectedCapacity ? _self.selectedCapacity : selectedCapacity // ignore: cast_nullable_to_non_nullable
as int?,searchKeyword: null == searchKeyword ? _self.searchKeyword : searchKeyword // ignore: cast_nullable_to_non_nullable
as String,isGridView: null == isGridView ? _self.isGridView : isGridView // ignore: cast_nullable_to_non_nullable
as bool,isLoading: null == isLoading ? _self.isLoading : isLoading // ignore: cast_nullable_to_non_nullable
as bool,selectedTable: freezed == selectedTable ? _self.selectedTable : selectedTable // ignore: cast_nullable_to_non_nullable
as TableDataEntity?,tableResponse: freezed == tableResponse ? _self.tableResponse : tableResponse // ignore: cast_nullable_to_non_nullable
as TableEntity?,
  ));
}

}


/// Adds pattern-matching-related methods to [TableState].
extension TableStatePatterns on TableState {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _TableState value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _TableState() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _TableState value)  $default,){
final _that = this;
switch (_that) {
case _TableState():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _TableState value)?  $default,){
final _that = this;
switch (_that) {
case _TableState() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<TableDataEntity> tables,  List<TableDataEntity> filteredTables,  String selectedStatus,  int? selectedCapacity,  String searchKeyword,  bool isGridView,  bool isLoading,  TableDataEntity? selectedTable,  TableEntity? tableResponse)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _TableState() when $default != null:
return $default(_that.tables,_that.filteredTables,_that.selectedStatus,_that.selectedCapacity,_that.searchKeyword,_that.isGridView,_that.isLoading,_that.selectedTable,_that.tableResponse);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<TableDataEntity> tables,  List<TableDataEntity> filteredTables,  String selectedStatus,  int? selectedCapacity,  String searchKeyword,  bool isGridView,  bool isLoading,  TableDataEntity? selectedTable,  TableEntity? tableResponse)  $default,) {final _that = this;
switch (_that) {
case _TableState():
return $default(_that.tables,_that.filteredTables,_that.selectedStatus,_that.selectedCapacity,_that.searchKeyword,_that.isGridView,_that.isLoading,_that.selectedTable,_that.tableResponse);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<TableDataEntity> tables,  List<TableDataEntity> filteredTables,  String selectedStatus,  int? selectedCapacity,  String searchKeyword,  bool isGridView,  bool isLoading,  TableDataEntity? selectedTable,  TableEntity? tableResponse)?  $default,) {final _that = this;
switch (_that) {
case _TableState() when $default != null:
return $default(_that.tables,_that.filteredTables,_that.selectedStatus,_that.selectedCapacity,_that.searchKeyword,_that.isGridView,_that.isLoading,_that.selectedTable,_that.tableResponse);case _:
  return null;

}
}

}

/// @nodoc


class _TableState implements TableState {
  const _TableState({ List<TableDataEntity> tables = const [],  List<TableDataEntity> filteredTables = const [], this.selectedStatus = 'all', this.selectedCapacity, this.searchKeyword = '', this.isGridView = true, this.isLoading = false, this.selectedTable, this.tableResponse}): _tables = tables,_filteredTables = filteredTables;
  

 final  List<TableDataEntity> _tables;
@override@JsonKey() List<TableDataEntity> get tables {
  if (_tables is EqualUnmodifiableListView) return _tables;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_tables);
}

 final  List<TableDataEntity> _filteredTables;
@override@JsonKey() List<TableDataEntity> get filteredTables {
  if (_filteredTables is EqualUnmodifiableListView) return _filteredTables;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_filteredTables);
}

@override@JsonKey() final  String selectedStatus;
@override final  int? selectedCapacity;
@override@JsonKey() final  String searchKeyword;
@override@JsonKey() final  bool isGridView;
@override@JsonKey() final  bool isLoading;
@override final  TableDataEntity? selectedTable;
@override final  TableEntity? tableResponse;

/// Create a copy of TableState
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$TableStateCopyWith<_TableState> get copyWith => __$TableStateCopyWithImpl<_TableState>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _TableState&&const DeepCollectionEquality().equals(other.tables, _tables)&&const DeepCollectionEquality().equals(other.filteredTables, _filteredTables)&&(identical(other.selectedStatus, selectedStatus) || other.selectedStatus == selectedStatus)&&(identical(other.selectedCapacity, selectedCapacity) || other.selectedCapacity == selectedCapacity)&&(identical(other.searchKeyword, searchKeyword) || other.searchKeyword == searchKeyword)&&(identical(other.isGridView, isGridView) || other.isGridView == isGridView)&&(identical(other.isLoading, isLoading) || other.isLoading == isLoading)&&(identical(other.selectedTable, selectedTable) || other.selectedTable == selectedTable)&&(identical(other.tableResponse, tableResponse) || other.tableResponse == tableResponse));
}


@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_tables),const DeepCollectionEquality().hash(_filteredTables),selectedStatus,selectedCapacity,searchKeyword,isGridView,isLoading,selectedTable,tableResponse);
}

@override
String toString() {
    return 'TableState(tables: $tables, filteredTables: $filteredTables, selectedStatus: $selectedStatus, selectedCapacity: $selectedCapacity, searchKeyword: $searchKeyword, isGridView: $isGridView, isLoading: $isLoading, selectedTable: $selectedTable, tableResponse: $tableResponse)';
}


}

/// @nodoc
abstract mixin class _$TableStateCopyWith<$Res> implements $TableStateCopyWith<$Res> {
  factory _$TableStateCopyWith(_TableState value, $Res Function(_TableState) _then) = __$TableStateCopyWithImpl;
@override @useResult
$Res call({
 List<TableDataEntity> tables, List<TableDataEntity> filteredTables, String selectedStatus, int? selectedCapacity, String searchKeyword, bool isGridView, bool isLoading, TableDataEntity? selectedTable, TableEntity? tableResponse
});




}
/// @nodoc
class __$TableStateCopyWithImpl<$Res>
    implements _$TableStateCopyWith<$Res> {
  __$TableStateCopyWithImpl(this._self, this._then);

  final _TableState _self;
  final $Res Function(_TableState) _then;

/// Create a copy of TableState
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? tables = null,Object? filteredTables = null,Object? selectedStatus = null,Object? selectedCapacity = freezed,Object? searchKeyword = null,Object? isGridView = null,Object? isLoading = null,Object? selectedTable = freezed,Object? tableResponse = freezed,}) {
  return _then(_TableState(
tables: null == tables ? _self._tables : tables // ignore: cast_nullable_to_non_nullable
as List<TableDataEntity>,filteredTables: null == filteredTables ? _self._filteredTables : filteredTables // ignore: cast_nullable_to_non_nullable
as List<TableDataEntity>,selectedStatus: null == selectedStatus ? _self.selectedStatus : selectedStatus // ignore: cast_nullable_to_non_nullable
as String,selectedCapacity: freezed == selectedCapacity ? _self.selectedCapacity : selectedCapacity // ignore: cast_nullable_to_non_nullable
as int?,searchKeyword: null == searchKeyword ? _self.searchKeyword : searchKeyword // ignore: cast_nullable_to_non_nullable
as String,isGridView: null == isGridView ? _self.isGridView : isGridView // ignore: cast_nullable_to_non_nullable
as bool,isLoading: null == isLoading ? _self.isLoading : isLoading // ignore: cast_nullable_to_non_nullable
as bool,selectedTable: freezed == selectedTable ? _self.selectedTable : selectedTable // ignore: cast_nullable_to_non_nullable
as TableDataEntity?,tableResponse: freezed == tableResponse ? _self.tableResponse : tableResponse // ignore: cast_nullable_to_non_nullable
as TableEntity?,
  ));
}


}

// dart format on
