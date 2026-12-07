"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { authConfig, authSecret, SESSION_COOKIE } from "../auth/session";
import { createSessionToken, passwordMatches, SESSION_MAX_AGE_S } from "../auth/token";

export type LoginState = { error?: string } | undefined;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!authConfig().ready) {
    return { error: "Login ist noch nicht eingerichtet: APP_PASSWORD und AUTH_SECRET fehlen in der Server-Konfiguration." };
  }
  const password = formData.get("password");
  if (typeof password !== "string" || !passwordMatches(process.env.APP_PASSWORD!, password)) {
    // Bremst automatisiertes Durchprobieren.
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Falsches Passwort." };
  }
  const proto = (await headers()).get("x-forwarded-proto") ?? "http";
  (await cookies()).set(SESSION_COOKIE, createSessionToken(authSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
