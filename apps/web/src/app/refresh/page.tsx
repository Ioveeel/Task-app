"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

function getSafeRedirect(next: string | null) {
  if (next && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/dashboard";
}

export default function RefreshPage() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const next = new URLSearchParams(window.location.search).get("next");
    const target = getSafeRedirect(next);

    async function refresh() {
      try {
        const res = await fetch("/api/auth/refresh", { method: "POST" });
        if (res.ok) {
          router.replace(target);
          return;
        }
      } catch {
        // ქსელის შეცდომა: ქვემოთ ლოგინზე გადავიყვანთ
      }

      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      router.replace("/login");
    }

    refresh();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground">Loading...</p>
    </main>
  );
}
