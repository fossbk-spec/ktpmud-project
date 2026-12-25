// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format width=80

// **************************************************************************
// InjectableConfigGenerator
// **************************************************************************

// ignore_for_file: type=lint
// coverage:ignore-file

// ignore_for_file: no_leading_underscores_for_library_prefixes

import 'package:get_it/get_it.dart' as _i174;
import 'package:injectable/injectable.dart' as _i526;

import '../feature/add_staff/data/datasource/add_staff_remote.dart' as _i398;
import '../feature/add_staff/data/repositories/add_staff_repository_impl.dart'
    as _i674;
import '../feature/add_staff/domain/repositories/add_staff_repository.dart'
    as _i879;
import '../feature/add_staff/presentation/add_staff_bloc.dart' as _i639;
import '../feature/branch/data/datasource/branch_remote.dart' as _i435;
import '../feature/branch/data/repositories/branch_repository_impl.dart'
    as _i171;
import '../feature/branch/domain/repositories/branch_repository.dart' as _i866;
import '../feature/branch/presentation/branch_bloc.dart' as _i13;
import '../feature/change_password/data/datasource/change_password_remote.dart'
    as _i47;
import '../feature/change_password/data/repositories/change_password_repository_impl.dart'
    as _i125;
import '../feature/change_password/domain/repositories/change_password_repository.dart'
    as _i838;
import '../feature/change_password/presentation/change_password_bloc.dart'
    as _i318;
import '../feature/home/data/datasource/home_remote.dart' as _i944;
import '../feature/home/data/repositories/home_repository_impl.dart' as _i355;
import '../feature/home/domain/repositories/home_repository.dart' as _i36;
import '../feature/home/presentation/home_bloc.dart' as _i852;
import '../feature/information/data/datasource/information_remote.dart'
    as _i192;
import '../feature/information/data/repositories/information_repository_impl.dart'
    as _i991;
import '../feature/information/domain/repositories/information_repository.dart'
    as _i610;
import '../feature/information/presentation/information_bloc.dart' as _i312;
import '../feature/lamsu_layout/data/datasource/lamsu_layout_remote.dart'
    as _i963;
import '../feature/lamsu_layout/data/repositories/lamsu_layout_repository_impl.dart'
    as _i979;
import '../feature/lamsu_layout/domain/repositories/lamsu_layout_repository.dart'
    as _i532;
import '../feature/lamsu_layout/presentation/lamsu_layout_bloc.dart' as _i41;
import '../feature/login/data/datasource/login_remote.dart' as _i874;
import '../feature/login/data/repositories/login_repository_impl.dart' as _i889;
import '../feature/login/domain/repositories/login_repository.dart' as _i986;
import '../feature/login/presentation/login_bloc.dart' as _i649;
import '../feature/menu/data/datasource/menu_remote.dart' as _i1020;
import '../feature/menu/data/repositories/menu_repository_impl.dart' as _i422;
import '../feature/menu/domain/repositories/menu_repository.dart' as _i461;
import '../feature/menu/presentation/menu_bloc.dart' as _i72;
import '../feature/register/data/datasource/register_remote.dart' as _i775;
import '../feature/register/data/repositories/register_repository_impl.dart'
    as _i82;
import '../feature/register/domain/repositories/register_repository.dart'
    as _i616;
import '../feature/register/presentation/register_bloc.dart' as _i593;
import '../feature/setting/data/datasource/setting_remote.dart' as _i841;
import '../feature/setting/data/repositories/setting_repository_impl.dart'
    as _i58;
import '../feature/setting/domain/repositories/setting_repository.dart'
    as _i808;
import '../feature/setting/presentation/setting_bloc.dart' as _i57;
import '../feature/staff/data/datasource/staff_remote.dart' as _i94;
import '../feature/staff/data/repositories/staff_repository_impl.dart' as _i743;
import '../feature/staff/domain/repositories/staff_repository.dart' as _i224;
import '../feature/staff/presentation/staff_bloc.dart' as _i897;
import '../feature/table/data/datasource/table_remote.dart' as _i569;
import '../feature/table/data/repositories/table_repository_impl.dart' as _i657;
import '../feature/table/domain/repositories/table_repository.dart' as _i559;
import '../feature/table/presentation/table_bloc.dart' as _i186;

extension GetItInjectableX on _i174.GetIt {
  // initializes the registration of main-scope dependencies inside of GetIt
  _i174.GetIt init({
    String? environment,
    _i526.EnvironmentFilter? environmentFilter,
  }) {
    final gh = _i526.GetItHelper(this, environment, environmentFilter);
    gh.lazySingleton<_i398.AddStaffRemote>(() => _i398.AddStaffRemote());
    gh.lazySingleton<_i435.BranchRemote>(() => _i435.BranchRemote());
    gh.lazySingleton<_i47.ChangePasswordRemote>(
      () => _i47.ChangePasswordRemote(),
    );
    gh.lazySingleton<_i944.HomeRemote>(() => _i944.HomeRemote());
    gh.lazySingleton<_i192.InformationRemote>(() => _i192.InformationRemote());
    gh.lazySingleton<_i963.LamsuLayoutRemote>(() => _i963.LamsuLayoutRemote());
    gh.lazySingleton<_i874.LoginRemote>(() => _i874.LoginRemote());
    gh.lazySingleton<_i1020.MenuRemote>(() => _i1020.MenuRemote());
    gh.lazySingleton<_i775.RegisterRemote>(() => _i775.RegisterRemote());
    gh.lazySingleton<_i841.SettingRemote>(() => _i841.SettingRemote());
    gh.lazySingleton<_i94.StaffRemote>(() => _i94.StaffRemote());
    gh.lazySingleton<_i569.TableRemote>(() => _i569.TableRemote());
    gh.lazySingleton<_i879.AddStaffRepository>(
      () => _i674.AddStaffRepositoryImpl(gh<_i398.AddStaffRemote>()),
    );
    gh.lazySingleton<_i36.HomeRepository>(
      () => _i355.HomeRepositoryImpl(gh<_i944.HomeRemote>()),
    );
    gh.lazySingleton<_i866.BranchRepository>(
      () => _i171.BranchRepositoryImpl(gh<_i435.BranchRemote>()),
    );
    gh.lazySingleton<_i610.InformationRepository>(
      () => _i991.InformationRepositoryImpl(gh<_i192.InformationRemote>()),
    );
    gh.factory<_i852.HomeBloc>(() => _i852.HomeBloc(gh<_i36.HomeRepository>()));
    gh.lazySingleton<_i986.LoginRepository>(
      () => _i889.LoginRepositoryImpl(gh<_i874.LoginRemote>()),
    );
    gh.lazySingleton<_i461.MenuRepository>(
      () => _i422.MenuRepositoryImpl(gh<_i1020.MenuRemote>()),
    );
    gh.lazySingleton<_i616.RegisterRepository>(
      () => _i82.RegisterRepositoryImpl(gh<_i775.RegisterRemote>()),
    );
    gh.factory<_i639.AddStaffBloc>(
      () => _i639.AddStaffBloc(gh<_i879.AddStaffRepository>()),
    );
    gh.factory<_i72.MenuBloc>(() => _i72.MenuBloc(gh<_i461.MenuRepository>()));
    gh.lazySingleton<_i838.ChangePasswordRepository>(
      () => _i125.ChangePasswordRepositoryImpl(gh<_i47.ChangePasswordRemote>()),
    );
    gh.factory<_i312.InformationBloc>(
      () => _i312.InformationBloc(gh<_i610.InformationRepository>()),
    );
    gh.factory<_i649.LoginBloc>(
      () => _i649.LoginBloc(gh<_i986.LoginRepository>()),
    );
    gh.lazySingleton<_i224.StaffRepository>(
      () => _i743.StaffRepositoryImpl(gh<_i94.StaffRemote>()),
    );
    gh.factory<_i13.BranchBloc>(
      () => _i13.BranchBloc(gh<_i866.BranchRepository>()),
    );
    gh.factory<_i897.StaffBloc>(
      () => _i897.StaffBloc(gh<_i224.StaffRepository>()),
    );
    gh.lazySingleton<_i559.TableRepository>(
      () => _i657.TableRepositoryImpl(gh<_i569.TableRemote>()),
    );
    gh.lazySingleton<_i532.LamsuLayoutRepository>(
      () => _i979.LamsuLayoutRepositoryImpl(gh<_i963.LamsuLayoutRemote>()),
    );
    gh.lazySingleton<_i808.SettingRepository>(
      () => _i58.SettingRepositoryImpl(gh<_i841.SettingRemote>()),
    );
    gh.factory<_i318.ChangePasswordBloc>(
      () => _i318.ChangePasswordBloc(gh<_i838.ChangePasswordRepository>()),
    );
    gh.factory<_i41.LamsuLayoutBloc>(
      () => _i41.LamsuLayoutBloc(gh<_i532.LamsuLayoutRepository>()),
    );
    gh.factory<_i57.SettingBloc>(
      () => _i57.SettingBloc(gh<_i808.SettingRepository>()),
    );
    gh.factory<_i186.TableBloc>(
      () => _i186.TableBloc(gh<_i559.TableRepository>()),
    );
    gh.factory<_i593.RegisterBloc>(
      () => _i593.RegisterBloc(gh<_i616.RegisterRepository>()),
    );
    return this;
  }
}
