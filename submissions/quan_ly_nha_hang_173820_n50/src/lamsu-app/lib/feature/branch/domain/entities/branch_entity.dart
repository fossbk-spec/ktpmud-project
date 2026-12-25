class BranchItemEntity {
  final String? idBranch;
  final String? branchCode;
  final String? name;
  final String? phone;
  final String? address;
  final String? province;
  final String? ward;
  final String? openingTime;
  final String? closingTime;
  final String? managerId;
  final String? managerName;
  final String? managerEmail;
  final String? managerPhone;
  final String? description;
  final String? status;

  const BranchItemEntity({
    this.idBranch,
    this.branchCode,
    this.name,
    this.phone,
    this.address,
    this.province,
    this.ward,
    this.openingTime,
    this.closingTime,
    this.managerId,
    this.managerName,
    this.managerEmail,
    this.managerPhone,
    this.description,
    this.status,
  });

  bool get isActive => status?.toLowerCase() == 'active';

  bool get hasManager =>
      (managerId != null && managerId!.isNotEmpty) ||
      (managerName != null && managerName!.isNotEmpty);
}
