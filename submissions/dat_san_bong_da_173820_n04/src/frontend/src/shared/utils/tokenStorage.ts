/**
 * Token Storage Utility (Per-Tab sessionStorage so Client & Owner tabs never overwrite each other)
 */

const TOKEN_KEY = "accessToken";
const TOKEN_TYPE_KEY = "tokenType";
const USER_ROLE_KEY = "userRole";
const USER_EMAIL_KEY = "userEmail";
const USER_ID_KEY = "userId";
const USER_NAME_KEY = "userName";

const ALL_AUTH_KEYS = [
  TOKEN_KEY,
  TOKEN_TYPE_KEY,
  USER_ROLE_KEY,
  USER_EMAIL_KEY,
  USER_ID_KEY,
  USER_NAME_KEY,
];

/**
 * Lưu token và thông tin user vào sessionStorage (tách riêng theo từng tab)
 */
export function saveTokenToStorage(
  token: string,
  userData: {
    type?: string;
    role?: string;
    email?: string;
    userId?: string;
    username?: string;
  } = {},
): void {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);

    if (userData.type) {
      sessionStorage.setItem(TOKEN_TYPE_KEY, userData.type);
    }

    if (userData.role) {
      sessionStorage.setItem(USER_ROLE_KEY, userData.role);
    }
    if (userData.email) {
      sessionStorage.setItem(USER_EMAIL_KEY, userData.email);
    }
    if (userData.userId) {
      sessionStorage.setItem(USER_ID_KEY, userData.userId);
    }
    if (userData.username) {
      sessionStorage.setItem(USER_NAME_KEY, userData.username);
    }

    console.log("Token đã được lưu thành công vào sessionStorage");
  } catch (error) {
    console.error("Lỗi lưu token:", error);
  }
}

/**
 * Lấy token từ sessionStorage
 */
export function getTokenFromStorage(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error("Lỗi lấy token:", error);
    return null;
  }
}

/**
 * Lấy thông tin user từ sessionStorage
 */
export function getUserFromStorage() {
  try {
    return {
      token: sessionStorage.getItem(TOKEN_KEY),
      type: sessionStorage.getItem(TOKEN_TYPE_KEY),
      role: sessionStorage.getItem(USER_ROLE_KEY),
      email: sessionStorage.getItem(USER_EMAIL_KEY),
      userId: sessionStorage.getItem(USER_ID_KEY),
      username: sessionStorage.getItem(USER_NAME_KEY),
    };
  } catch (error) {
    console.error("Lỗi lấy thông tin user:", error);
    return null;
  }
}

/**
 * Xóa token và thông tin user khỏi sessionStorage & legacy localStorage (logout)
 */
export function clearTokenFromStorage(): void {
  try {
    for (const key of ALL_AUTH_KEYS) {
      sessionStorage.removeItem(key);
      localStorage.removeItem(key);
    }

    console.log("Token đã được xóa khỏi sessionStorage");
  } catch (error) {
    console.error("Lỗi xóa token:", error);
  }
}

/**
 * Kiểm tra token có hợp lệ không (basic check)
 */
export function isTokenValid(): boolean {
  const token = getTokenFromStorage();
  return !!token && token.length > 0;
}

/**
 * Lấy token với định dạng Bearer
 */
export function getBearerToken(): string | null {
  const token = getTokenFromStorage();
  return token ? `Bearer ${token}` : null;
}
