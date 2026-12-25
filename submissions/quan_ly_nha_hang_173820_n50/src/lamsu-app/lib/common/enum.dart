enum Role {
  admin('admin'),
  manager('manager'),
  guest('guest'),
  staff('staff');

  const Role(this.value);

  final String value;
}