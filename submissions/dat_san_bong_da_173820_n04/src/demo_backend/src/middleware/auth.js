import jwt from "jsonwebtoken";
import { AppError } from "./errorHandler.js";

const JWT_SECRET = () => process.env.JWT_SECRET || "soccer-booker-demo-secret-key-2026";

export function signToken(user, roles) {
  return jwt.sign(
    {
      sub: String(user.user_id),
      userId: Number(user.user_id),
      email: user.email,
      fullName: user.full_name,
      roles,
    },
    JWT_SECRET(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
  );
}

function verifyBearerToken(header) {
  if (!header || !header.startsWith("Bearer ")) {
    return { status: "missing", user: null };
  }
  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET());
    return {
      status: "valid",
      user: {
        userId: Number(payload.userId ?? payload.sub),
        email: payload.email,
        fullName: payload.fullName,
        roles: Array.isArray(payload.roles) ? payload.roles : [],
      },
    };
  } catch {
    return { status: "invalid", user: null };
  }
}

export function requireAuth(req, _res, next) {
  const { status, user } = verifyBearerToken(req.headers.authorization || "");
  if (status === "missing") {
    return next(new AppError(401, "UNAUTHORIZED", "Yêu cầu đăng nhập (thiếu Bearer token)"));
  }
  if (status === "invalid") {
    return next(new AppError(401, "INVALID_TOKEN", "Phiên đăng nhập không hợp lệ hoặc đã hết hạn"));
  }
  req.user = user;
  return next();
}

export function optionalAuth(req, _res, next) {
  const { user } = verifyBearerToken(req.headers.authorization || "");
  req.user = user;
  return next();
}

export function requireRole(roleCode) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "Yêu cầu đăng nhập"));
    }
    if (!req.user.roles.includes(roleCode)) {
      return next(
        new AppError(403, "FORBIDDEN", `Bạn không có quyền ${roleCode} để thực hiện thao tác này`)
      );
    }
    return next();
  };
}
