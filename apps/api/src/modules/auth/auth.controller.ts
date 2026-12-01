import type { Request, Response } from "express";
import { z } from "zod";
import { env } from "../../env.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../lib/tokens.js";
import { loginSchema, registerSchema } from "./auth.schema.js";
import { getUserById, loginUser, registerUser } from "./auth.service.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

function setAuthCookies(res: Response, userId: string) {
  res.cookie("access_token", signAccessToken(userId), {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refresh_token", signRefreshToken(userId), {
    ...cookieOptions,
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ errors: z.flattenError(result.error).fieldErrors });
    return;
  }

  const user = await registerUser(result.data);
  if (!user) {
    res.status(409).json({ message: "Email is already in use" });
    return;
  }

  res.status(201).json(user);
}

export async function login(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ errors: z.flattenError(result.error).fieldErrors });
    return;
  }

  const user = await loginUser(result.data);
  if (!user) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  setAuthCookies(res, user.id);
  res.json(user);
}

export function logout(_req: Request, res: Response) {
  res.clearCookie("access_token", cookieOptions);
  res.clearCookie("refresh_token", { ...cookieOptions, path: "/api/auth" });
  res.status(204).end();
}

export async function me(req: Request, res: Response) {
  const user = await getUserById(req.userId!);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.json(user);
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refresh_token;
  const payload = token ? verifyRefreshToken(token) : null;
  if (!payload) {
    res.status(401).json({ message: "Invalid refresh token" });
    return;
  }

  const user = await getUserById(payload.sub);
  if (!user) {
    res.status(401).json({ message: "Invalid refresh token" });
    return;
  }

  setAuthCookies(res, user.id);
  res.status(204).end();
}
