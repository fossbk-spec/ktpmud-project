class MyK {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://192.168.1.4:3000',
  );
  static const String kTokenStorage = 'TOKEN_KEY_STORAGE';
  static const String kRefreshTokenStorage = 'REFRESH_TOKEN_KEY_STORAGE';
  static const String kRoles = 'K_ROLES';
  static const String kRoleCurrent = 'K_ROLE_CURRENT';

  static String resolveUrl(String url) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    final normalizedBase = baseUrl.endsWith('/')
        ? baseUrl.substring(0, baseUrl.length - 1)
        : baseUrl;
    final normalizedPath = url.startsWith('/') ? url : '/$url';
    return '$normalizedBase$normalizedPath';
  }
}
