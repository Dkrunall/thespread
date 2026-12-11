/**
 * What open browser tabs compare against to know when to update themselves.
 *
 *   build    changes with every deploy (set in next.config), so open pages reload
 *            to the new design.
 *   content  changes when staff press "Update site now" in the dashboard, so open
 *            pages fetch fresh Shopify data (prices, stock, photos) straight away.
 *
 * Kept on globalThis so the dashboard action and the version route, which Next
 * may bundle separately, share one value in the running server.
 */
const store = globalThis as typeof globalThis & { __siteContentVersion?: number };

export const siteBuild = process.env.DASHBOARD_BUILD ?? "dev";

export function contentVersion() {
  return (store.__siteContentVersion ??= Date.now());
}

export function bumpContentVersion() {
  store.__siteContentVersion = Date.now();
  return store.__siteContentVersion;
}
