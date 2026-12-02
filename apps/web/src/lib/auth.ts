import { cookies } from "next/headers";
import type { PublicUser } from "@taskapp/shared";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

export async function getCurrentUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();

  const res = await fetch(`${API_URL}/api/auth/me`, {
    headers: { Cookie: cookieStore.toString() },
    cache: "no-store",
  });

  if (!res.ok) {
    return null;
  }

  return res.json();
}
