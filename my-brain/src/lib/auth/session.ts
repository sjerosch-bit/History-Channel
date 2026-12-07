import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "./token";

export const SESSION_COOKIE = "mybrain_session";

export type AuthConfig = { passwordSet: boolean; secretSet: boolean; ready: boolean };

export function authConfig(): AuthConfig {
  const passwordSet = !!process.env.APP_PASSWORD;
  const secretSet = (process.env.AUTH_SECRET?.length ?? 0) >= 32;
  return { passwordSet, secretSet, ready: passwordSet && secretSet };
}

export function authSecret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET fehlt oder ist kürzer als 32 Zeichen.");
  return s;
}

export const isLoggedIn = cache(async (): Promise<boolean> => {
  // Cookies immer zuerst lesen: macht die Seite garantiert dynamisch (nie statisch vorgerendert).
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!authConfig().ready) return false;
  return verifySessionToken(authSecret(), token);
});

/** In jeder geschützten Seite und Server Action aufrufen. */
export async function requireSession(): Promise<void> {
  if (!(await isLoggedIn())) redirect("/login");
}
