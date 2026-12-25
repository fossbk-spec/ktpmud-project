import 'dart:convert';
import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/common/enum.dart';
import 'package:lamsu_app/res/my_k.dart';

/// Getter toàn cục để sử dụng nhanh ở bất kỳ đâu:
/// ```dart
/// if (role.viewComponentA) Text("Component A")
/// ```
RoleFunction get role => RoleManager.current;

/// ============================================================================
/// INTERFACE ĐỊNH NGHĨA QUYỀN HẠN (ROLE FUNCTION)
/// ============================================================================
/// Khi có thêm quyền/chức năng cần phân quyền, thêm getter tại đây.
abstract interface class RoleFunction {
  String get roleName;

  /// Quyền hiển thị Component A
  bool get viewRoleChangeInformation;

  /// Phân định vai trò
  bool get isAdmin;
  bool get isManager;
  bool get isStaff;
  bool get isGuest;

  /// Dashboard & Thống kê
  bool get viewChainAnalytics;
  bool get viewBranchManagement;
  bool get viewTotalStaffManagement;
  bool get viewMenuManagement;

  /// Nghiệp vụ vận hành tại chỗ
  bool get canBookTableForGuest;
  bool get viewBranchStatusCard;

  /// Điều hướng màn hình chính (Bottom Navigation & Main Features)
  bool get viewTableFeature;    // Hiển thị tính năng/tab Bàn ăn (Manager, Staff)
  bool get viewBranchFeature;   // Hiển thị tính năng/tab Chi nhánh (Admin)
}

/// ============================================================================
/// CÁC LỚP PHÂN QUYỀN CỤ THỂ
/// ============================================================================

class AdminRole implements RoleFunction {
  const AdminRole();

  @override
  String get roleName => Role.admin.value;

  @override
  bool get viewRoleChangeInformation => true;

  @override
  bool get isAdmin => true;

  @override
  bool get isManager => false;

  @override
  bool get isStaff => false;

  @override
  bool get isGuest => false;

  @override
  bool get viewChainAnalytics => true;

  @override
  bool get viewBranchManagement => true;

  @override
  bool get viewTotalStaffManagement => true;

  @override
  bool get viewMenuManagement => true;

  @override
  bool get canBookTableForGuest => false;

  @override
  bool get viewBranchStatusCard => false;

  @override
  bool get viewTableFeature => false;

  @override
  bool get viewBranchFeature => true;
}

class ManagerRole implements RoleFunction {
  const ManagerRole();

  @override
  String get roleName => Role.manager.value;

  @override
  bool get viewRoleChangeInformation => false;

  @override
  bool get isAdmin => false;

  @override
  bool get isManager => true;

  @override
  bool get isStaff => false;

  @override
  bool get isGuest => false;

  @override
  bool get viewChainAnalytics => false;

  @override
  bool get viewBranchManagement => false;

  @override
  bool get viewTotalStaffManagement => false;

  @override
  bool get viewMenuManagement => false;

  @override
  bool get canBookTableForGuest => true;

  @override
  bool get viewBranchStatusCard => true;

  @override
  bool get viewTableFeature => true;

  @override
  bool get viewBranchFeature => false;
}

class StaffRole implements RoleFunction {
  const StaffRole();

  @override
  String get roleName => Role.staff.value;

  @override
  bool get viewRoleChangeInformation => false;

  @override
  bool get isAdmin => false;

  @override
  bool get isManager => false;

  @override
  bool get isStaff => true;

  @override
  bool get isGuest => false;

  @override
  bool get viewChainAnalytics => false;

  @override
  bool get viewBranchManagement => false;

  @override
  bool get viewTotalStaffManagement => false;

  @override
  bool get viewMenuManagement => false;

  @override
  bool get canBookTableForGuest => false;

  @override
  bool get viewBranchStatusCard => true;

  @override
  bool get viewTableFeature => true;

  @override
  bool get viewBranchFeature => false;
}

class GuestRole implements RoleFunction {
  const GuestRole();

  @override
  String get roleName => Role.guest.value;

  @override
  bool get viewRoleChangeInformation => false;

  @override
  bool get isAdmin => false;

  @override
  bool get isManager => false;

  @override
  bool get isStaff => false;

  @override
  bool get isGuest => true;

  @override
  bool get viewChainAnalytics => false;

  @override
  bool get viewBranchManagement => false;

  @override
  bool get viewTotalStaffManagement => false;

  @override
  bool get viewMenuManagement => false;

  @override
  bool get canBookTableForGuest => false;

  @override
  bool get viewBranchStatusCard => false;

  @override
  bool get viewTableFeature => false;

  @override
  bool get viewBranchFeature => false;
}

/// ============================================================================
/// BỘ QUẢN LÝ PHÂN QUYỀN (ROLE MANAGER)
/// ============================================================================
class RoleManager {
  RoleManager._();

  /// Chuyển đổi từ String sang RoleFunction tương ứng
  static RoleFunction fromString(String? roleStr) {
    final clean = roleStr?.trim().toLowerCase() ?? '';
    switch (clean) {
      case 'admin':
        return const AdminRole();
      case 'manager':
        return const ManagerRole();
      case 'staff':
        return const StaffRole();
      case 'guest':
      default:
        return const GuestRole();
    }
  }

  /// Lấy role hiện tại được lưu trong Storage (MyK.kRoleCurrent)
  static RoleFunction get current {
    final currentRoleStr = Storage.getString(MyK.kRoleCurrent);
    return fromString(currentRoleStr);
  }

  /// Tên role hiện tại (vd: "admin", "manager", "staff", "guest")
  static String get currentRoleName => current.roleName;

  /// Lấy danh sách tất cả các role của user (từ MyK.kRoles)
  /// Hỗ trợ cả định dạng JSON array ("[\"admin\", \"manager\"]")
  /// hoặc định dạng list.toString() ("[admin, manager]").
  static List<String> get roles {
    final raw = Storage.getString(MyK.kRoles).trim();
    if (raw.isEmpty) return [];

    if (raw.startsWith('[') && raw.endsWith(']')) {
      try {
        final decoded = jsonDecode(raw);
        if (decoded is List) {
          return decoded.map((e) => e.toString().trim()).toList();
        }
      } catch (_) {
        final inner = raw.substring(1, raw.length - 1);
        return inner
            .split(',')
            .map((e) => e.trim())
            .where((e) => e.isNotEmpty)
            .toList();
      }
    }

    if (raw.contains(',')) {
      return raw
          .split(',')
          .map((e) => e.trim())
          .where((e) => e.isNotEmpty)
          .toList();
    }

    return [raw];
  }

  /// Kiểm tra xem user có sở hữu một role cụ thể nào không (hỗ trợ cả Enum Role hoặc String)
  static bool hasRole(dynamic targetRole) {
    final target = (targetRole is Role ? targetRole.value : targetRole.toString())
        .trim()
        .toLowerCase();

    if (currentRoleName.toLowerCase() == target) return true;
    return roles.any((r) => r.toLowerCase() == target);
  }

  /// Lưu role hiện tại vào Storage
  static Future<void> setCurrentRole(String roleName) async {
    await Storage.setString(MyK.kRoleCurrent, roleName);
  }

  /// Lưu danh sách roles vào Storage
  static Future<void> setRoles(List<String> roleList) async {
    await Storage.setString(MyK.kRoles, jsonEncode(roleList));
  }
}

extension RoleContextExtension on BuildContext {
  RoleFunction get role => RoleManager.current;
}
