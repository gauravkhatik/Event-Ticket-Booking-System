import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { AuthPayload } from "../types/auth.js";
import { AppError } from "../utils/appError.js";

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required", "UNAUTHENTICATED"));
  }

  if (!process.env.JWT_SECRET) {
    return next(new AppError(500, "JWT secret is not configured", "SERVER_CONFIG_ERROR"));
  }

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET) as AuthPayload;
    req.user = { userId: payload.userId, role: payload.role };
    return next();
  } catch {
    return next(new AppError(401, "Invalid or expired token", "INVALID_TOKEN"));
  }
}
