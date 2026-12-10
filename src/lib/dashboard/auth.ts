import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Staff sign-in for /dashboard. One shared password (DASHBOARD_PASSWORD, set on the
 * server); a signed, httpOnly cookie keeps staff signed in for 12 hours.
 * Completely separate from customer accounts.
 */

const COOKIE = "ds_dashboard";
const SESSION_SECONDS = 60 * 60 * 12;

const password = process.env.DASHBOARD_PASSWORD ?? "";
/** Signs session cookies. Defaults to one derived from the password, so changing the password signs everyone out. */
const secret = process.env.DASHBOARD_SECRET || (password ? createHash("sha256").update(`dashboard:${password}`).digest("hex") : "");

export const isDashboardConfigured = password.length >= 8;

const sign = (value: string) => createHmac("sha256", secret).update(value).digest("hex");

function same(a: string, b: string) {
  // Hash first so the comparison takes the same time whatever the lengths.
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export async function isSignedIn() {
  if (!isDashboardConfigured) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [expires, signature] = raw.split(".");
  if (!expires || !signature || !same(signature, sign(expires))) return false;
  return Number(expires) > Date.now() / 1000;
}

/* Wrong guesses are limited per address: 5 tries, then a 15 minute wait. */
const attempts = new Map<string, { count: number; until: number }>();
const MAX_TRIES = 5;
const LOCK_MS = 15 * 60 * 1000;

export function lockedFor(ip: string) {
  const a = attempts.get(ip);
  if (!a || a.count < MAX_TRIES) return 0;
  const left = a.until - Date.now();
  if (left <= 0) {
    attempts.delete(ip);
    return 0;
  }
  return Math.ceil(left / 60000);
}

/** Checks the password and, when right, signs the browser in. */
export async function signIn(ip: string, attempt: string) {
  if (!isDashboardConfigured || lockedFor(ip)) return false;
  if (!same(attempt, password)) {
    const old = attempts.get(ip);
    // Wrong guesses older than the lock window are forgotten.
    const a = old && old.until > Date.now() ? old : { count: 0, until: 0 };
    a.count += 1;
    a.until = Date.now() + LOCK_MS;
    attempts.set(ip, a);
    return false;
  }
  attempts.delete(ip);
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/dashboard",
    maxAge: SESSION_SECONDS,
  });
  return true;
}

export async function signOut() {
  (await cookies()).set(COOKIE, "", { path: "/dashboard", maxAge: 0 });
}
