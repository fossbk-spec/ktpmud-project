class RegisterEntity {
  final String? status;
  final String? accessToken;
  final String? refreshToken;
  final DataEntity? data;

  const RegisterEntity({
    this.status,
    this.accessToken,
    this.refreshToken,
    this.data,
  });
}

class DataEntity {
  final String? email;
  final String? displayName;
  final String? numberPhone;
  final String? role;
  final String? status;
  final String? createdAt;
  final String? updatedAt;
  final String? idUser;

  const DataEntity({
    this.email,
    this.displayName,
    this.numberPhone,
    this.role,
    this.status,
    this.createdAt,
    this.updatedAt,
    this.idUser,
  });
}

