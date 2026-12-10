import "server-only";

/**
 * Read-only client for the Shopify Admin API, used only by the staff dashboard.
 *
 * Credentials come from an app made in Shopify's Dev Dashboard and installed on the
 * store: SHOPIFY_ADMIN_CLIENT_ID + SHOPIFY_ADMIN_CLIENT_SECRET (the client credentials
 * grant, tokens last 24 hours and are fetched again automatically). An older admin-made
 * app's token can be given instead as SHOPIFY_ADMIN_ACCESS_TOKEN.
 * None of these ever reach the browser.
 */

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const clientId = process.env.SHOPIFY_ADMIN_CLIENT_ID;
const clientSecret = process.env.SHOPIFY_ADMIN_CLIENT_SECRET;
const fixedToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_ADMIN_API_VERSION ?? process.env.SHOPIFY_API_VERSION ?? "2026-07";

export const isAdminConfigured = Boolean(domain && (fixedToken || (clientId && clientSecret)));

/** The store's admin address, for "open in Shopify" links. */
export const adminUrl = `https://admin.shopify.com/store/${(domain ?? "").replace(".myshopify.com", "")}`;

let cached: { token: string; expires: number } | null = null;

async function accessToken() {
  if (fixedToken) return fixedToken;
  if (cached && cached.expires > Date.now()) return cached.token;
  const res = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: clientId!, client_secret: clientSecret! }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.access_token) {
    throw new Error(`Shopify admin sign-in failed (${res.status}): ${json?.error_description ?? json?.error ?? res.statusText}`);
  }
  // Renew five minutes early.
  cached = { token: json.access_token, expires: Date.now() + (Number(json.expires_in ?? 3600) - 300) * 1000 };
  return cached.token;
}

export type AdminResult<T> = { data: T | null; warnings: string[] };

/**
 * Runs a query. Shopify answers fields the app isn't approved for (like customer
 * phone numbers) with null plus an error; those come back as warnings so the rest
 * of the data still shows.
 */
export async function adminFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<AdminResult<T>> {
  if (!isAdminConfigured) throw new Error("Shopify admin access is not set up");
  const send = async () =>
    fetch(`https://${domain}/admin/api/${apiVersion}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": await accessToken() },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
  let res = await send();
  if (res.status === 401 && !fixedToken) {
    cached = null; // token revoked or expired early: get a fresh one once
    res = await send();
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error(`Shopify admin request failed (${res.status})`);
  const warnings: string[] = (json.errors ?? []).map((e: { message: string }) => e.message);
  if (!json.data) throw new Error(`Shopify admin request failed: ${warnings.join("; ")}`);
  return { data: json.data as T, warnings };
}

/** "gid://shopify/Order/123" → "123" */
export const numericId = (gid: string) => gid.split("/").pop() ?? gid;
