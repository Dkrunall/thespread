"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bell, BellOff, ExternalLink, LogOut, MapPin, Phone, RefreshCw, Search, Volume2, VolumeX } from "lucide-react";
import Logo from "@/components/Logo";
import type { DashboardData, DashCheckout, DashOrder, DashProduct } from "@/lib/dashboard/types";
import { logout } from "./actions";

const POLL_MS = 15_000;
const FLASH_MS = 60_000;

const aed = (n: number) => `AED ${n.toLocaleString("en-AE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dubai", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

const words = (s: string | null) => (s ? s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, " ") : "Unknown");

/** A short "ding" made in the browser, so there is no sound file to load. */
function ding() {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.35);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 0.4);
    });
  } catch {
    /* sound not available */
  }
}

type Tab = "overview" | "orders" | "abandoned" | "products";

export default function Dashboard({ initial, initialError }: { initial: DashboardData | null; initialError: string | null }) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [tab, setTab] = useState<Tab>("overview");
  const [flash, setFlash] = useState<Map<string, number>>(new Map());
  const [sound, setSound] = useState(false);
  const [notify, setNotify] = useState(false);
  const seen = useRef(new Set(initial?.orders.map((o) => o.id) ?? []));
  const build = useRef(initial?.build);
  const prefs = useRef({ sound, notify });
  prefs.current = { sound, notify };

  useEffect(() => {
    setSound(localStorage.getItem("dash-sound") === "1");
    setNotify(localStorage.getItem("dash-notify") === "1" && "Notification" in window && Notification.permission === "granted");
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/dashboard/data", { cache: "no-store" });
      if (res.status === 401) return location.reload(); // signed out: show the sign-in
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not load");
      const next = json as DashboardData;
      // The site was updated: reload to pick up the new version of the dashboard.
      if (build.current && next.build !== build.current) return location.reload();
      build.current = next.build;

      const fresh = next.orders.filter((o) => !seen.current.has(o.id));
      next.orders.forEach((o) => seen.current.add(o.id));
      if (fresh.length) {
        const until = Date.now() + FLASH_MS;
        setFlash((m) => new Map([...m, ...fresh.map((o) => [o.id, until] as const)]));
        if (prefs.current.sound) ding();
        if (prefs.current.notify && Notification.permission === "granted") {
          const o = fresh[0];
          new Notification(fresh.length > 1 ? `${fresh.length} new orders` : `New order ${o.name}`, {
            body: `${o.customer ?? "A customer"} · ${aed(o.ourTotal)}`,
            tag: o.id,
          });
        }
      }
      setData(next);
      setError(null);
    } catch (e) {
      setError((e as Error).message || "Could not load");
    } finally {
      setLoading(false);
    }
  }, []);

  // Check every 15 seconds, and straight away when the tab is looked at again.
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), POLL_MS);
    const onShow = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, [refresh]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const flashing = useMemo(() => new Set([...flash].filter(([, until]) => until > now).map(([id]) => id)), [flash, now]);

  const toggleSound = () => {
    const on = !sound;
    setSound(on);
    localStorage.setItem("dash-sound", on ? "1" : "0");
    if (on) ding();
  };
  const toggleNotify = async () => {
    if (notify) {
      setNotify(false);
      localStorage.setItem("dash-notify", "0");
      return;
    }
    if (!("Notification" in window)) return;
    const ok = (await Notification.requestPermission()) === "granted";
    setNotify(ok);
    localStorage.setItem("dash-notify", ok ? "1" : "0");
  };

  const issues = data?.products.filter((p) => p.issues.length).length ?? 0;
  const openCheckouts = data?.checkouts.filter((c) => !c.recovered).length ?? 0;

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:px-8">
          <Logo eager className="h-10 w-auto" />
          <span className="typed text-sm">Dashboard</span>
          <div className="ml-auto flex items-center gap-2 font-mono text-xs md:text-sm">
            <span className={`inline-block size-2 rounded-full ${error ? "bg-pink-deep" : "bg-green animate-pulse"}`} aria-hidden />
            <span aria-live="polite">{data ? `Updated ${ago(data.generatedAt, now)}` : "Not loaded"}</span>
            <button type="button" onClick={refresh} className="grid size-9 place-items-center rounded-full hover:bg-butter" aria-label="Refresh now">
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button type="button" onClick={toggleSound} className="grid size-9 place-items-center rounded-full hover:bg-butter" aria-label={sound ? "Turn new-order sound off" : "Turn new-order sound on"} aria-pressed={sound}>
              {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4 opacity-50" />}
            </button>
            <button type="button" onClick={toggleNotify} className="grid size-9 place-items-center rounded-full hover:bg-butter" aria-label={notify ? "Turn desktop alerts off" : "Turn desktop alerts on"} aria-pressed={notify}>
              {notify ? <Bell className="size-4" /> : <BellOff className="size-4 opacity-50" />}
            </button>
            <form action={logout}>
              <button type="submit" className="grid size-9 place-items-center rounded-full hover:bg-butter" aria-label="Sign out">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 md:px-8" aria-label="Dashboard sections">
          {(
            [
              ["overview", "Overview", null],
              ["orders", "Orders", data?.orders.length],
              ["abandoned", "Abandoned checkouts", openCheckouts],
              ["products", "Products", issues ? `${issues} to check` : data?.products.length],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`typed shrink-0 rounded-full px-4 py-2 text-sm ${tab === id ? "bg-green text-card" : "hover:bg-butter"}`}
            >
              {label}
              {count != null && <span className="ml-2 opacity-75">{count}</span>}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-4 pt-5 md:px-8">
        {data?.mode === "sample" && (
          <p className="sheet border-l-4 border-pink-deep p-4 font-mono text-sm">
            Sample data. These orders are made up so you can try the dashboard; real orders show once the Shopify admin app is connected. A new sample order arrives every 2 minutes.
          </p>
        )}
        {data?.mode === "setup" && (
          <p className="sheet border-l-4 border-pink-deep p-4 font-mono text-sm">
            Shopify isn&apos;t connected yet. Add SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET in the hosting settings to see orders.
          </p>
        )}
        {error && (
          <p role="alert" className="sheet border-l-4 border-pink-deep p-4 font-mono text-sm">
            {error} {data && "Showing the last data we had."}
          </p>
        )}
        {data && data.warnings.length > 0 && (
          <details className="sheet p-4 font-mono text-sm">
            <summary className="cursor-pointer">Shopify is hiding some details ({data.warnings.length})</summary>
            <ul className="mt-2 list-disc pl-5">
              {data.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </details>
        )}

        {data && tab === "overview" && <Overview data={data} now={now} flashing={flashing} go={setTab} />}
        {data && tab === "orders" && <Orders orders={data.orders} now={now} flashing={flashing} />}
        {data && tab === "abandoned" && <Checkouts checkouts={data.checkouts} now={now} />}
        {data && tab === "products" && <Products products={data.products} />}
      </main>
    </div>
  );
}

/* ── Overview ─────────────────────────────────────────────── */

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="sheet p-4">
      <p className="font-mono text-xs uppercase tracking-wide text-ink/70">{label}</p>
      <p className="typed mt-1 text-2xl md:text-3xl">{value}</p>
      {sub && <p className="mt-1 font-mono text-sm text-ink/75">{sub}</p>}
    </div>
  );
}

function Overview({ data, now, flashing, go }: { data: DashboardData; now: number; flashing: Set<string>; go: (t: Tab) => void }) {
  const { stats } = data;
  const attention = data.products.filter((p) => p.issues.length);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  return (
    <>
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Sales">
        <Stat label="Today" value={aed(stats.today.sales)} sub={plural(stats.today.orders, "order")} />
        <Stat label="Last 7 days" value={aed(stats.week.sales)} sub={plural(stats.week.orders, "order")} />
        <Stat label="Last 30 days" value={aed(stats.month.sales)} sub={plural(stats.month.orders, "order")} />
        <Stat label="Average order" value={aed(stats.average)} sub="last 30 days" />
        <Stat label="To send out" value={String(stats.toSend)} sub="paid, not yet fulfilled" />
        <Stat label="Abandoned, 7 days" value={String(stats.abandoned.count)} sub={`${aed(stats.abandoned.value)} left behind`} />
      </section>
      <p className="-mt-2 font-mono text-xs text-ink/60">Sales are The Daily Spread items only, paid and not cancelled, in Dubai time.</p>

      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <section className="sheet p-4 md:p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-semibold">Latest orders</h2>
            <button type="button" onClick={() => go("orders")} className="font-mono text-sm text-green underline">
              All orders
            </button>
          </div>
          <ul className="mt-3 divide-y divide-ink/10">
            {data.orders.slice(0, 6).map((o) => (
              <li key={o.id} className={`flex items-center gap-3 py-2 ${flashing.has(o.id) ? "animate-pulse bg-butter/60" : ""}`}>
                <span className="typed w-16 shrink-0">{o.name}</span>
                <span className="min-w-0 flex-1 truncate">{o.customer ?? "Customer"}</span>
                <span className="hidden font-mono text-sm text-ink/70 sm:block">{ago(o.createdAt, now)}</span>
                <span className="typed w-24 shrink-0 whitespace-nowrap text-right">{aed(o.ourTotal)}</span>
              </li>
            ))}
            {!data.orders.length && <li className="py-3 font-mono text-sm">No orders in the last 30 days.</li>}
          </ul>
        </section>

        <section className="sheet p-4 md:p-5">
          <h2 className="text-xl font-semibold">Best sellers, 30 days</h2>
          <ol className="mt-3 grid gap-2">
            {stats.top.map((t, i) => (
              <li key={t.title} className="flex items-baseline gap-2">
                <span className="typed w-5">{i + 1}.</span>
                <span className="flex-1">{t.title}</span>
                <span className="font-mono text-sm">{t.quantity} sold</span>
              </li>
            ))}
            {!stats.top.length && <li className="font-mono text-sm">Nothing sold yet.</li>}
          </ol>
        </section>
      </div>

      {attention.length > 0 && (
        <section className="sheet border-l-4 border-pink-deep p-4 md:p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-semibold">Products to check</h2>
            <button type="button" onClick={() => go("products")} className="font-mono text-sm text-green underline">
              All products
            </button>
          </div>
          <ul className="mt-2 grid gap-1">
            {attention.map((p) => (
              <li key={p.id}>
                <span className="font-semibold">{p.title}</span>: <span className="font-mono text-sm">{p.issues.join(" · ")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/* ── Orders ───────────────────────────────────────────────── */

function Badge({ tone, children }: { tone: "good" | "warn" | "plain"; children: React.ReactNode }) {
  const cls = tone === "good" ? "bg-green/15 text-green-deep" : tone === "warn" ? "bg-pink/30 text-pink-deep" : "bg-ink/10";
  return <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${cls}`}>{children}</span>;
}

type OrderFilter = "all" | "send" | "unpaid" | "cancelled";

function Orders({ orders, now, flashing }: { orders: DashOrder[]; now: number; flashing: Set<string> }) {
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [q, setQ] = useState("");
  const list = orders.filter((o) => {
    if (filter === "send" && !(o.counts && o.fulfilment !== "FULFILLED")) return false;
    if (filter === "unpaid" && (o.cancelled || o.counts)) return false;
    if (filter === "cancelled" && !o.cancelled) return false;
    const s = q.trim().toLowerCase();
    return !s || [o.name, o.customer, o.phone, o.email, o.address].some((v) => v?.toLowerCase().includes(s));
  });
  return (
    <section aria-label="Orders" className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", "All"],
            ["send", "To send out"],
            ["unpaid", "Not paid"],
            ["cancelled", "Cancelled"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setFilter(id)} aria-pressed={filter === id} className={`typed rounded-full px-3 py-1.5 text-sm ${filter === id ? "bg-ink text-card" : "bg-card hover:bg-butter"}`}>
            {label}
          </button>
        ))}
        <label className="relative ml-auto w-full sm:w-72">
          <span className="sr-only">Search orders</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 opacity-60" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order, name or phone" className="field !min-h-10 pl-9" />
        </label>
      </div>
      <p className="font-mono text-xs text-ink/60">Last 30 days, newest first. {list.length} shown.</p>

      {list.map((o) => (
        <article key={o.id} className={`sheet grid gap-3 p-4 md:grid-cols-[1.2fr_1.5fr_1fr] md:p-5 ${flashing.has(o.id) ? "ring-4 ring-butter" : ""} ${o.cancelled ? "opacity-60" : ""}`}>
          <div className="grid content-start gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="typed text-lg">{o.name}</span>
              {flashing.has(o.id) && <Badge tone="warn">New</Badge>}
            </div>
            <p className="font-mono text-sm text-ink/75">
              {when(o.createdAt)} · {ago(o.createdAt, now)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {o.cancelled ? <Badge tone="warn">Cancelled</Badge> : <Badge tone={o.counts ? "good" : "warn"}>{words(o.payment)}</Badge>}
              <Badge tone={o.fulfilment === "FULFILLED" ? "good" : "plain"}>{words(o.fulfilment)}</Badge>
              {o.mixed && <Badge tone="plain">With Dough &amp; Co items</Badge>}
            </div>
          </div>
          <div className="grid content-start gap-1">
            <p className="font-semibold">{o.customer ?? "Customer name hidden"}</p>
            {o.phone && (
              <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 font-mono text-sm text-green underline">
                <Phone className="size-3.5" /> {o.phone}
              </a>
            )}
            {o.email && <p className="truncate font-mono text-sm">{o.email}</p>}
            {o.address && <p className="text-sm">{o.address}</p>}
            {o.pin && (
              <a href={o.pin} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-mono text-sm text-green underline">
                <MapPin className="size-3.5" /> Delivery pin
              </a>
            )}
            {o.note && <p className="mt-1 rounded bg-butter/60 px-2 py-1 text-sm">Note: {o.note}</p>}
          </div>
          <div className="grid content-start gap-1">
            <ul className="grid gap-0.5 text-sm">
              {o.lines.map((l, i) => (
                <li key={i} className={`flex justify-between gap-2 ${l.ours ? "" : "text-ink/50"}`}>
                  <span>
                    {l.quantity} × {l.title}
                  </span>
                  <span className="whitespace-nowrap font-mono">{aed(l.total)}</span>
                </li>
              ))}
            </ul>
            <p className="typed mt-1 flex justify-between border-t border-dashed border-ink/30 pt-1">
              <span>Order total</span> <span>{aed(o.orderTotal)}</span>
            </p>
            {o.adminLink !== "#" && (
              <a href={o.adminLink} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1.5 font-mono text-sm text-green underline">
                Open in Shopify <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </article>
      ))}
      {!list.length && <p className="sheet p-4 font-mono text-sm">No orders match.</p>}
    </section>
  );
}

/* ── Abandoned checkouts ─────────────────────────────────── */

function Checkouts({ checkouts, now }: { checkouts: DashCheckout[]; now: number }) {
  return (
    <section aria-label="Abandoned checkouts" className="grid gap-3">
      <p className="font-mono text-xs text-ink/60">
        People who reached checkout in the last 14 days but didn&apos;t pay, including failed payments. Shopify emails them a reminder automatically. &quot;Came back&quot; means they paid later.
      </p>
      {checkouts.map((c) => (
        <article key={c.id} className={`sheet grid gap-3 p-4 md:grid-cols-[1fr_1.4fr_1fr] md:p-5 ${c.recovered ? "opacity-60" : ""}`}>
          <div className="grid content-start gap-1">
            <span className="typed text-lg">{c.name}</span>
            <p className="font-mono text-sm text-ink/75">
              {when(c.createdAt)} · {ago(c.createdAt, now)}
            </p>
            <div>{c.recovered ? <Badge tone="good">Came back and paid</Badge> : <Badge tone="warn">Not paid</Badge>}</div>
          </div>
          <div className="grid content-start gap-1">
            <p className="font-semibold">{c.customer ?? "No name given"}</p>
            {c.phone && (
              <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 font-mono text-sm text-green underline">
                <Phone className="size-3.5" /> {c.phone}
              </a>
            )}
            {c.email && <p className="truncate font-mono text-sm">{c.email}</p>}
          </div>
          <div className="grid content-start gap-1">
            <ul className="grid gap-0.5 text-sm">
              {c.lines.map((l, i) => (
                <li key={i} className={`flex justify-between gap-2 ${l.ours ? "" : "text-ink/50"}`}>
                  <span>
                    {l.quantity} × {l.title}
                  </span>
                  <span className="whitespace-nowrap font-mono">{aed(l.total)}</span>
                </li>
              ))}
            </ul>
            <p className="typed mt-1 flex justify-between border-t border-dashed border-ink/30 pt-1">
              <span>Basket</span> <span>{aed(c.total)}</span>
            </p>
            {c.adminLink !== "#" && (
              <a href={c.adminLink} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1.5 font-mono text-sm text-green underline">
                Open in Shopify <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        </article>
      ))}
      {!checkouts.length && <p className="sheet p-4 font-mono text-sm">No abandoned checkouts in the last 14 days.</p>}
    </section>
  );
}

/* ── Products ─────────────────────────────────────────────── */

function Products({ products }: { products: DashProduct[] }) {
  return (
    <section aria-label="Products" className="sheet overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="font-mono text-xs uppercase tracking-wide text-ink/70">
          <tr className="border-b border-ink/15">
            <th className="p-3">Product</th>
            <th className="p-3">Price</th>
            <th className="p-3">Weight</th>
            <th className="p-3">Stock</th>
            <th className="p-3">Sold, 30 days</th>
            <th className="p-3">To check</th>
            <th className="p-3">
              <span className="sr-only">Links</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {products.map((p) => (
            <tr key={p.id} className="align-top">
              <td className="p-3">
                <p className="font-semibold">{p.title}</p>
                <p className="font-mono text-xs text-ink/70">
                  {p.kind}
                  {p.status && p.status !== "ACTIVE" ? ` · ${words(p.status)}` : ""}
                </p>
              </td>
              <td className="whitespace-nowrap p-3 font-mono">{aed(p.price)}</td>
              <td className="whitespace-nowrap p-3 font-mono">{p.grams ? `${p.grams} g` : "Not set"}</td>
              <td className="whitespace-nowrap p-3 font-mono">
                {!p.available ? <Badge tone="warn">Sold out</Badge> : p.inventory != null ? `${p.inventory} left` : p.tracked === false ? "Not tracked" : "In stock"}
              </td>
              <td className="whitespace-nowrap p-3 font-mono">
                {p.sold30} <span className="text-ink/60">({aed(p.revenue30)})</span>
              </td>
              <td className="p-3">
                {p.issues.length ? (
                  <ul className="grid gap-0.5 text-pink-deep">
                    {p.issues.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-green">All good</span>
                )}
              </td>
              <td className="p-3">
                <div className="flex flex-col gap-1 font-mono text-xs">
                  <a href={p.siteLink} target="_blank" rel="noreferrer" className="text-green underline">
                    On the site
                  </a>
                  {p.adminLink !== "#" && (
                    <a href={p.adminLink} target="_blank" rel="noreferrer" className="text-green underline">
                      In Shopify
                    </a>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
