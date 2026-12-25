// GENERATED CODE - DO NOT MODIFY BY HAND

import 'package:flutter/material.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/feature/add_staff/presentation/add_staff_view.dart';
import 'package:lamsu_app/feature/branch/presentation/branch_view.dart';
import 'package:lamsu_app/feature/home/presentation/home_view.dart';
import 'package:lamsu_app/feature/menu/presentation/menu_view.dart';
import 'package:lamsu_app/feature/setting/presentation/setting_view.dart';
import 'package:lamsu_app/feature/staff/presentation/staff_view.dart';
import 'package:lamsu_app/feature/table/presentation/table_view.dart';

class LayoutRegistry {
  static final Map<String, Widget Function(Object? args)> _registry = {};

  static void _register(String routeName, Widget Function(Object? args) builder) {
    _registry[routeName] = builder;
  }

  static Widget takeOut(String routeName, {Object? args}) {
    final builder = _registry[routeName];
    if (builder != null) {
      return builder(args);
    }
    return Center(child: Text('Route not found: $routeName'));
  }

  static void init() {
    _register(AppRouter.addStaff, (args) => AddStaffView.builder(args));
    _register(AppRouter.branch, (args) => BranchView.builder(args));
    _register(AppRouter.home, (args) => HomeView.builder(args));
    _register(AppRouter.menu, (args) => MenuView.builder(args));
    _register(AppRouter.setting, (args) => SettingView.builder(args));
    _register(AppRouter.staff, (args) => StaffView.builder(args));
    _register(AppRouter.table, (args) => TableView.builder(args));
  }
}
