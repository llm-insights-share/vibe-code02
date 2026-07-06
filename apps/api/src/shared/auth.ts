import type { NextFunction, Request, Response } from "express";
import type { AuthContext } from "./types.js";
import { sendProblem } from "./problem.js";

export interface AuthenticatedRequest extends Request {
  auth?: AuthContext;
}

function parseToken(raw: string): AuthContext | null {
  if (!raw.startsWith("test.")) return null;
  const parts = raw.slice(5).split(".");
  if (parts[0] === "member" && parts[1]) {
    return { sub: parts[1], roles: [], isAdmin: false };
  }
  if (parts[0] === "admin") {
    const roles = parts.slice(1).filter(Boolean);
    return { sub: "admin", roles, isAdmin: true };
  }
  return null;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) {
    sendProblem(res, 401, "Unauthorized", "Missing or invalid bearer token");
    return;
  }
  const auth = parseToken(header.slice(7).trim());
  if (!auth) {
    sendProblem(res, 401, "Unauthorized", "Missing or invalid bearer token");
    return;
  }
  req.auth = auth;
  next();
}

export function requireAdminRole(role: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.auth?.isAdmin) {
      sendProblem(res, 403, "Forbidden", "Admin role required");
      return;
    }
    if (!req.auth.roles.includes(role)) {
      sendProblem(res, 403, "Forbidden", "Admin role required");
      return;
    }
    next();
  };
}

export function requireAnyAdminRole(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.auth?.isAdmin || !roles.some((role) => req.auth!.roles.includes(role))) {
      sendProblem(res, 403, "Forbidden", "Admin role required");
      return;
    }
    next();
  };
}
