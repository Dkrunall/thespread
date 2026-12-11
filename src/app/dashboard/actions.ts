"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSignedIn, lockedFor, signIn, signOut } from "@/lib/dashboard/auth";
import { bumpContentVersion } from "@/lib/site-version";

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

/**
 * "Update site now": drops the cached Shopify data and pages, and tells every open
 * page to fetch fresh content. Use after changing products, prices or photos in Shopify.
 */
export async function refreshSite(): Promise<{ ok: boolean; at?: number }> {
  if (!(await isSignedIn())) return { ok: false };
  updateTag("shopify");
  revalidatePath("/", "layout");
  return { ok: true, at: bumpContentVersion() };
}
