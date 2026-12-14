"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  checkPassword,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/blog/session";
import {
  LOGIN_LIMIT,
  recentFailedLogins,
  recordFailedLogin,
} from "@/lib/blog/store";
import { blogPath } from "@/lib/blog/paths";

export type LoginState = { error: string } | null;

function safeNext(next: FormDataEntryValue | null): string {
  const n = typeof next === "string" ? next : "";
  const admin = blogPath("/admin");
  const id = n.slice(admin.length + 1);
  return n.startsWith(`${admin}/`) && /^[a-f0-9-]{36}$/i.test(id) ? n : admin;
}

export async function loginAction(
  _: LoginState,
  form: FormData,
): Promise<LoginState> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";

  if ((await recentFailedLogins(ip)) >= LOGIN_LIMIT.attempts) {
    return {
      error: `Too many attempts. Try again in ${LOGIN_LIMIT.windowMinutes} minutes.`,
    };
  }
  const password = String(form.get("password") ?? "");
  if (!(await checkPassword(password))) {
    await recordFailedLogin(ip);
    return { error: "That password is not correct." };
  }

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect(safeNext(form.get("next")));
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect(blogPath("/admin/login"));
}
