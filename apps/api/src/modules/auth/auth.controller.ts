import type { Request, Response } from "express";
import { z } from "zod";
import { env } from "../../env.js";
import { signAccessToken, signRefreshToken } from "../../lib/tokens.js";
import { loginSchema, registerSchema } from "./auth.schema.js";
import { loginUser, registerUser } from "./auth.service.js";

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
    path: "/auth",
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
  res.clearCookie("refresh_token", { ...cookieOptions, path: "/auth" });
  res.status(204).end();
}
