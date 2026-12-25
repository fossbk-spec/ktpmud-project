class StaffEntity {
  final int? totalStaff;
  final int? activeStaff;
  final int? inactiveStaff;
  final StatisticEntity? statistic;
  final List<DataEntity>? data;

  const StaffEntity({
    this.totalStaff,
    this.activeStaff,
    this.inactiveStaff,
    this.statistic,
    this.data,
  });
}

class StatisticEntity {
  final int? total;
  final int? active;
  final int? inactive;

  const StatisticEntity({
    this.total,
    this.active,
    this.inactive,
  });
}

class DataEntity {
  final String? fullName;
  final String? numberPhone;
  final String? email;
  final String? branchId;
  final String? position;
  final num? salary;
  final String? cccd;
  final String? address;
  final String? dateOfBirth;
  final String? status;
  final String? notes;
  final String? hireDate;
  final String? idStaff;

  const DataEntity({
    this.fullName,
    this.numberPhone,
    this.email,
    this.branchId,
    this.position,
    this.salary,
    this.cccd,
    this.address,
    this.dateOfBirth,
    this.status,
    this.notes,
    this.hireDate,
    this.idStaff,
  });
}

