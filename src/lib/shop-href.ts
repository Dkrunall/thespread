/** The address for a filtered shop, e.g. shopHref("sticks") -> "/?c=sticks#shop". Safe on the server. */
export function shopHref(collection = "all", pairing = "anything") {
  const q = new URLSearchParams();
  if (collection !== "all") q.set("c", collection);
  if (pairing !== "anything") q.set("p", pairing);
  const s = q.toString();
  return `/${s ? `?${s}` : ""}#shop`;
}
