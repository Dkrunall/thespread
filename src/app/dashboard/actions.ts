"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { lockedFor, signIn, signOut } from "@/lib/dashboard/auth";

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const ip = await clientIp();
  const wait = lockedFor(ip);
  if (wait) return `Too many wrong tries. Please wait ${wait} minute${wait === 1 ? "" : "s"}.`;
  if (!(await signIn(ip, String(form.get("password") ?? "")))) {
    const left = lockedFor(ip);
    return left ? `Too many wrong tries. Please wait ${left} minutes.` : "That password isn't right.";
  }
  redirect("/dashboard");
}

export async function logout() {
  await signOut();
  redirect("/dashboard");
}
