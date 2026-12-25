import 'package:flutter/material.dart';
import 'package:lamsu_app/feature/login/presentation/login_view.dart';
import 'package:lamsu_app/feature/home/presentation/home_view.dart';
import 'package:lamsu_app/feature/register/presentation/register_view.dart';
import 'package:lamsu_app/feature/setting/presentation/setting_view.dart';
import 'package:lamsu_app/feature/lamsu_layout/presentation/lamsu_layout_view.dart';
import 'package:lamsu_app/feature/information/presentation/information_view.dart';
import 'package:lamsu_app/feature/change_password/presentation/change_password_view.dart';
import 'package:lamsu_app/feature/support_center/presentation/support_center_view.dart';
import 'package:lamsu_app/feature/terms_and_policies/presentation/terms_and_policies_view.dart';
import 'package:lamsu_app/feature/app_version/presentation/app_version_view.dart';
import 'package:lamsu_app/feature/staff/presentation/staff_view.dart';
import 'package:lamsu_app/feature/add_staff/presentation/add_staff_view.dart';
import 'package:lamsu_app/feature/table/presentation/table_view.dart';
import 'package:lamsu_app/feature/branch/presentation/branch_view.dart';
import 'package:lamsu_app/feature/menu/presentation/menu_view.dart';
import 'package:lamsu_app/feature/guest_tablet/presentation/guest_tablet_view.dart';

class AppRouter {
  static const String guestTablet = "/GUEST_TABLET_VIEW";
  static const String menu = "/MENU_VIEW";
  static const String branch = "/BRANCH_VIEW";
  static const String table = "/TABLE_VIEW";
  static const String addStaff = "/ADD_STAFF_VIEW";
  static const String staff = "/STAFF_VIEW";
  static const String appVersion = "/APP_VERSION_VIEW";
  static const String termsAndPolicies = "/TERMS_AND_POLICIES_VIEW";
  static const String supportCenter = "/SUPPORT_CENTER_VIEW";
  static const String changePassword = "/CHANGE_PASSWORD_VIEW";
  static const String information = "/INFORMATION_VIEW";
  static const String lamsuLayout = "/LAMSU_LAYOUT_VIEW";
  static const String setting = "/SETTING_VIEW";
  static const String register = "/REGISTER_VIEW";
  static const String home = "/HOME_VIEW";
  static const String login = "/LOGIN_VIEW";

  static Route<dynamic>? generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case login:
        return LoginView.router(settings);
      case register:
        return RegisterView.router(settings);
      case home:
        return HomeView.router(settings);
      case setting:
        return SettingView.router(settings);
      case lamsuLayout:
        return LamsuLayoutView.router(settings);
      case information:
        return InformationView.router(settings);
      case changePassword:
        return ChangePasswordView.router(settings);
      case supportCenter:
        return SupportCenterView.router(settings);
      case termsAndPolicies:
        return TermsAndPoliciesView.router(settings);
      case appVersion:
        return AppVersionView.router(settings);
      case staff:
        return StaffView.router(settings);
      case addStaff:
        return AddStaffView.router(settings);
      case table:
        return TableView.router(settings);
      case branch:
        return BranchView.router(settings);
      case menu:
        return MenuView.router(settings);
      case guestTablet:
        return GuestTabletView.router(settings);
      default:
        return null;
    }
  }
}
