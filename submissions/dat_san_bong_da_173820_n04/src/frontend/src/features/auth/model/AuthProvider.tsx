import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  clearTokenFromStorage,
  getUserFromStorage,
} from "@/shared/utils/tokenStorage";
import {
  AuthContext,
  type AuthContextValue,
  type AuthUser,
} from "./AuthContext";

interface AuthProviderProps {
  children: ReactNode;
}

function createEmptyUser(): AuthUser {
  return {
    token: null,
    type: null,
    role: null,
    email: null,
    userId: null,
    username: null,
    avatar: null,
  };
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser>(() => {
    const userFromStorage = getUserFromStorage();
    if (!userFromStorage) {
      return createEmptyUser();
    }

    return {
      token: userFromStorage.token,
      type: userFromStorage.type,
      role: userFromStorage.role,
      email: userFromStorage.email,
      userId: userFromStorage.userId,
      username: userFromStorage.username,
      avatar: sessionStorage.getItem("userAvatar"),
    };
  });

  const logout = useCallback(() => {
    clearTokenFromStorage();
    sessionStorage.removeItem("userAvatar");
    localStorage.removeItem("userAvatar");
    setUser(createEmptyUser());
    console.log("Đã đăng xuất");
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [logout]);

  const checkAuth = useCallback(() => {
    const userFromStorage = getUserFromStorage();
    if (!userFromStorage || !userFromStorage.token) {
      logout();
      return;
    }

    setUser({
      token: userFromStorage.token,
      type: userFromStorage.type,
      role: userFromStorage.role,
      email: userFromStorage.email,
      userId: userFromStorage.userId,
      username: userFromStorage.username,
      avatar: sessionStorage.getItem("userAvatar"),
    });
  }, [logout]);

  const isAuthenticated = useMemo(() => {
    return !!user.token && user.token.length > 0;
  }, [user.token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      setUser,
      logout,
      checkAuth,
    }),
    [user, isAuthenticated, logout, checkAuth],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
