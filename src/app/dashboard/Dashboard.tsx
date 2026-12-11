"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Bell, BellOff, Check, ChevronDown, ExternalLink, Globe, LayoutDashboard, LogOut, MapPin, Menu, Package, Phone, Receipt,
  RefreshCw, Search, ShoppingCart, TrendingUp, Truck, Volume2, VolumeX, Wallet, X,
} from "lucide-react";
import Logo from "@/components/Logo";
import type { DashboardData, DashCheckout, DashOrder, DashProduct } from "@/lib/dashboard/types";
import { logout, refreshSite } from "./actions";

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
  const [menuOpen, setMenuOpen] = useState(false);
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

  const nav: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number | null; alert?: boolean }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: Receipt, count: data?.stats.toSend || null, alert: Boolean(data?.stats.toSend) },
    { id: "abandoned", label: "Abandoned checkouts", icon: ShoppingCart, count: openCheckouts || null },
    { id: "products", label: "Products", icon: Package, count: issues || null, alert: issues > 0 },
  ];
  const titles: Record<Tab, [string, string]> = {
    overview: ["Overview", "Sales and what needs doing today"],
    orders: ["Orders", "Last 30 days, newest first"],
    abandoned: ["Abandoned checkouts", "Reached checkout in the last 14 days but didn't pay"],
    products: ["Products", "Prices, weights, stock and sales"],
  };
  const go = (t: Tab) => {
    setTab(t);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex items-center gap-3 px-5 py-5">
        <Logo eager className="h-11 w-auto" />
        <span className="rounded-md bg-green/10 px-2 py-0.5 text-xs font-semibold text-green-deep">Admin</span>
      </div>
      <nav className="grid gap-1 px-3" aria-label="Dashboard sections">
        {nav.map(({ id, label, icon: Icon, count, alert }) => (
          <button
            key={id}
            type="button"
            onClick={() => go(id)}
            aria-current={tab === id ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
              tab === id ? "bg-green text-white shadow-sm" : "text-[#3c4a43] hover:bg-[#eef1ec]"
            }`}
          >
            <Icon className="size-[18px] shrink-0" />
            <span className="flex-1">{label}</span>
            {count != null && (
              <span
                className={`min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-semibold ${
                  tab === id ? "bg-white/20 text-white" : alert ? "bg-pink-deep text-white" : "bg-[#e4e8e2] text-[#3c4a43]"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto grid gap-1 border-t border-[#e4e7e1] px-3 py-4">
        <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-[#7a857f]">Site</p>
        <UpdateSiteButton />
        <p className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-[#7a857f]">New order alerts</p>
        <button type="button" onClick={toggleSound} aria-pressed={sound} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#3c4a43] hover:bg-[#eef1ec]">
          {sound ? <Volume2 className="size-[18px] text-green" /> : <VolumeX className="size-[18px] opacity-50" />}
          <span className="flex-1 text-left">Sound</span>
          <Toggle on={sound} />
        </button>
        <button type="button" onClick={toggleNotify} aria-pressed={notify} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#3c4a43] hover:bg-[#eef1ec]">
          {notify ? <Bell className="size-[18px] text-green" /> : <BellOff className="size-[18px] opacity-50" />}
          <span className="flex-1 text-left">Desktop alerts</span>
          <Toggle on={notify} />
        </button>
        <form action={logout} className="mt-2">
          <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#3c4a43] hover:bg-[#fbeaf0] hover:text-pink-deep">
            <LogOut className="size-[18px]" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f5f2] text-[#1d2a23]" style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' }}>
      {/* Sidebar: always there on large screens, a slide-over on small ones. */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#e4e7e1] bg-white lg:block">{sidebar}</aside>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/30" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl">
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="absolute right-3 top-5 z-10 grid size-9 place-items-center rounded-lg hover:bg-[#eef1ec]">
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-[#e4e7e1] bg-white/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 md:px-8">
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#e4e7e1] lg:hidden">
              <Menu className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-semibold md:text-xl">{titles[tab][0]}</h1>
              <p className="hidden truncate text-sm text-[#6b7570] sm:block">{titles[tab][1]}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-full border border-[#e4e7e1] bg-white py-1 pl-3 pr-1 text-xs text-[#5b6660] md:text-sm">
              <span className={`inline-block size-2 rounded-full ${error ? "bg-pink-deep" : "animate-pulse bg-green"}`} aria-hidden />
              <span aria-live="polite" className="whitespace-nowrap">
                {error ? "Connection problem" : data ? (
                  <>
                    Live<span className="hidden sm:inline"> · updated {ago(data.generatedAt, now)}</span>
                  </>
                ) : (
                  "Not loaded"
                )}
              </span>
              <button type="button" onClick={refresh} className="grid size-8 place-items-center rounded-full hover:bg-[#eef1ec]" aria-label="Refresh now">
                <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-4 py-6 md:px-8">
          {data?.mode === "sample" && <Notice>Sample data. These orders are made up so you can try the dashboard; real orders show once the Shopify admin app is connected.</Notice>}
          {data?.mode === "setup" && <Notice>Shopify isn&apos;t connected yet. Add SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET in the hosting settings.</Notice>}
          {error && (
            <Notice>
              {error} {data && "Showing the last data we had."}
            </Notice>
          )}
          {data && data.warnings.length > 0 && (
            <details className="rounded-xl border border-[#e4e7e1] bg-white p-4 text-sm">
              <summary className="cursor-pointer font-medium">Shopify is hiding some details ({data.warnings.length})</summary>
              <ul className="mt-2 list-disc pl-5 text-[#5b6660]">
                {data.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </details>
          )}

          {data && tab === "overview" && <Overview data={data} now={now} flashing={flashing} go={go} />}
          {data && tab === "orders" && <Orders orders={data.orders} now={now} flashing={flashing} />}
          {data && tab === "abandoned" && <Checkouts checkouts={data.checkouts} now={now} />}
          {data && tab === "products" && <Products products={data.products} />}
        </main>
      </div>
    </div>
  );
}

/* ── Building blocks ─────────────────────────────────────── */

const card = "rounded-xl border border-[#e4e7e1] bg-white shadow-[0_1px_2px_rgba(16,40,30,.05)]";
const linkBtn = "text-sm font-medium text-green hover:text-green-deep hover:underline";
const label = "text-xs font-semibold uppercase tracking-wide text-[#7a857f]";

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex items-start gap-3 rounded-xl border border-pink/40 bg-[#fdf1f5] p-4 text-sm text-[#7c2347]">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" /> <span>{children}</span>
    </p>
  );
}

function Toggle({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-green" : "bg-[#cfd5cd]"}`}>
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
  );
}

function Badge({ tone, children }: { tone: "good" | "warn" | "plain" | "info"; children: React.ReactNode }) {
  const cls = {
    good: "bg-[#e3f3ec] text-[#08603f]",
    warn: "bg-[#fde8ef] text-[#a62a5c]",
    info: "bg-[#fff4d1] text-[#8a6100]",
    plain: "bg-[#eef0ec] text-[#4b5650]",
  }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

function PanelHead({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-[#eef0ec] px-5 py-4">
      <h2 className="font-semibold">{title}</h2>
      {action}
    </div>
  );
}

function Lines({ lines, total, name }: { lines: { quantity: number; title: string; total: number; ours: boolean }[]; total: number; name: string }) {
  return (
    <div className="text-sm">
      <ul className="grid gap-1">
        {lines.map((l, i) => (
          <li key={i} className={`flex justify-between gap-3 ${l.ours ? "" : "text-[#9aa39e]"}`}>
            <span>
              <span className="tabular-nums text-[#6b7570]">{l.quantity} ×</span> {l.title}
            </span>
            <span className="whitespace-nowrap tabular-nums">{aed(l.total)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex justify-between border-t border-[#eef0ec] pt-2 font-semibold">
        <span>{name}</span> <span className="tabular-nums">{aed(total)}</span>
      </p>
    </div>
  );
}

function ContactDetails({ name, phone, email, address, pin, note }: { name: string; phone?: string | null; email?: string | null; address?: string | null; pin?: string | null; note?: string | null }) {
  return (
    <div className="grid content-start gap-1.5 text-sm">
      <p className={label}>Customer</p>
      <p className="font-medium">{name}</p>
      {phone && (
        <a href={`tel:${phone.replace(/\s/g, "")}`} className={`${linkBtn} flex w-fit items-center gap-1.5`}>
          <Phone className="size-3.5" /> {phone}
        </a>
      )}
      {email && <p className="truncate text-[#5b6660]">{email}</p>}
      {address && <p className="text-[#5b6660]">{address}</p>}
      {pin && (
        <a href={pin} target="_blank" rel="noreferrer" className={`${linkBtn} flex w-fit items-center gap-1.5`}>
          <MapPin className="size-3.5" /> Delivery pin
        </a>
      )}
      {note && <p className="mt-1 rounded-lg bg-[#fff4d1] px-3 py-2">Note: {note}</p>}
    </div>
  );
}

function ShopifyButton({ href }: { href: string }) {
  if (href === "#") return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-green px-3 py-2 text-sm font-medium text-white hover:bg-green-deep">
      Open in Shopify <ExternalLink className="size-3.5" />
    </a>
  );
}

function Toolbar({ children, q, setQ, placeholder }: { children?: React.ReactNode; q: string; setQ: (s: string) => void; placeholder: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#eef0ec] px-4 py-3">
      {children}
      <label className="relative ml-auto w-full sm:w-72">
        <span className="sr-only">Search</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7a857f]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border border-[#dfe3dc] bg-white pl-9 pr-3 text-sm outline-none focus:border-green focus:ring-2 focus:ring-green/20"
        />
      </label>
    </div>
  );
}

const th = "bg-[#fafbf9] text-xs font-semibold uppercase tracking-wide text-[#6b7570]";

function Expand({ open }: { open: boolean }) {
  return (
    <span aria-hidden className="grid size-7 place-items-center rounded-md hover:bg-[#eef1ec]">
      <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
    </span>
  );
}

/* ── Overview ─────────────────────────────────────────────── */

type Tone = "green" | "pink" | "butter" | "aqua";

function Stat({ title, value, sub, icon: Icon, tone = "green", onClick }: { title: string; value: string; sub?: string; icon: React.ComponentType<{ className?: string }>; tone?: Tone; onClick?: () => void }) {
  const tones: Record<Tone, string> = {
    green: "bg-[#e3f3ec] text-green",
    pink: "bg-[#fde8ef] text-pink-deep",
    butter: "bg-[#fff4d1] text-[#a07400]",
    aqua: "bg-[#e1f4f2] text-[#0b7f73]",
  };
  const inner = (
    <>
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-[#6b7570]">{title}</span>
        <span className="mt-0.5 block text-2xl font-semibold tabular-nums tracking-tight">{value}</span>
        {sub && <span className="mt-0.5 block text-xs text-[#7a857f]">{sub}</span>}
      </span>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={`${card} flex items-start gap-4 p-5 text-left transition-shadow hover:shadow-md`}>
      {inner}
    </button>
  ) : (
    <div className={`${card} flex items-start gap-4 p-5`}>{inner}</div>
  );
}

function Overview({ data, now, flashing, go }: { data: DashboardData; now: number; flashing: Set<string>; go: (t: Tab) => void }) {
  const { stats } = data;
  const attention = data.products.filter((p) => p.issues.length);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const topMax = Math.max(1, ...stats.top.map((t) => t.quantity));
  return (
    <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Sales">
        <Stat icon={Wallet} title="Sales today" value={aed(stats.today.sales)} sub={plural(stats.today.orders, "order")} />
        <Stat icon={TrendingUp} title="Last 7 days" value={aed(stats.week.sales)} sub={plural(stats.week.orders, "order")} tone="aqua" />
        <Stat icon={TrendingUp} title="Last 30 days" value={aed(stats.month.sales)} sub={`${plural(stats.month.orders, "order")} · average ${aed(stats.average)}`} tone="aqua" />
        <Stat icon={Truck} title="To send out" value={String(stats.toSend)} sub="Paid, not yet fulfilled" tone="butter" onClick={() => go("orders")} />
        <Stat icon={ShoppingCart} title="Abandoned, 7 days" value={String(stats.abandoned.count)} sub={`${aed(stats.abandoned.value)} left behind`} tone="pink" onClick={() => go("abandoned")} />
        <Stat icon={Package} title="Products to check" value={String(attention.length)} sub={attention.length ? "Need fixing in Shopify" : "All good"} tone={attention.length ? "pink" : "green"} onClick={() => go("products")} />
      </section>
      <p className="-mt-2 text-xs text-[#7a857f]">Sales count The Daily Spread items only, paid and not cancelled, in Dubai time.</p>

      <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
        <section className={`${card} min-w-0`}>
          <PanelHead
            title="Latest orders"
            action={
              <button type="button" onClick={() => go("orders")} className={linkBtn}>
                View all
              </button>
            }
          />
          <table className="w-full table-fixed text-sm">
            <tbody className="divide-y divide-[#eef0ec]">
              {data.orders.slice(0, 6).map((o) => (
                <tr key={o.id} className={flashing.has(o.id) ? "bg-[#fff8de]" : ""}>
                  <td className="w-20 whitespace-nowrap py-3 pl-5 font-semibold">{o.name}</td>
                  <td className="truncate px-2 py-3">{o.customer ?? "Customer"}</td>
                  <td className="hidden w-40 px-2 py-3 sm:table-cell">
                    <StatusBadges o={o} compact />
                  </td>
                  <td className="hidden w-24 whitespace-nowrap px-2 py-3 text-[#6b7570] md:table-cell">{ago(o.createdAt, now)}</td>
                  <td className="w-24 whitespace-nowrap py-3 pr-5 text-right font-semibold tabular-nums">{aed(o.ourTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.orders.length && <p className="px-5 py-6 text-sm text-[#6b7570]">No orders in the last 30 days.</p>}
        </section>

        <section className={card}>
          <PanelHead title="Best sellers, 30 days" />
          <ol className="grid gap-3 px-5 py-4">
            {stats.top.map((t) => (
              <li key={t.title} className="text-sm">
                <div className="flex justify-between gap-2">
                  <span className="truncate">{t.title}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{t.quantity} sold</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-[#eef0ec]">
                  <div className="h-full rounded-full bg-green" style={{ width: `${(t.quantity / topMax) * 100}%` }} />
                </div>
              </li>
            ))}
            {!stats.top.length && <li className="text-sm text-[#6b7570]">Nothing sold yet.</li>}
          </ol>
        </section>
      </div>

      {attention.length > 0 && (
        <section className={card}>
          <PanelHead
            title="Products to check"
            action={
              <button type="button" onClick={() => go("products")} className={linkBtn}>
                All products
              </button>
            }
          />
          <ul className="divide-y divide-[#eef0ec]">
            {attention.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 text-sm">
                <AlertTriangle className="size-4 shrink-0 text-pink-deep" />
                <span className="font-medium">{p.title}</span>
                <span className="text-[#6b7570]">{p.issues.join(" · ")}</span>
                {p.adminLink !== "#" && (
                  <a href={p.adminLink} target="_blank" rel="noreferrer" className={`${linkBtn} ml-auto`}>
                    Fix in Shopify
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/* ── Orders ───────────────────────────────────────────────── */

function StatusBadges({ o, compact = false }: { o: DashOrder; compact?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {o.cancelled ? <Badge tone="warn">Cancelled</Badge> : <Badge tone={o.counts ? "good" : "warn"}>{words(o.payment)}</Badge>}
      {!o.cancelled && <Badge tone={o.fulfilment === "FULFILLED" ? "good" : "info"}>{words(o.fulfilment)}</Badge>}
      {!compact && o.mixed && <Badge tone="plain">With Dough &amp; Co items</Badge>}
    </span>
  );
}

type OrderFilter = "all" | "send" | "unpaid" | "cancelled";

function matches(o: DashOrder, f: OrderFilter) {
  if (f === "send") return o.counts && o.fulfilment !== "FULFILLED";
  if (f === "unpaid") return !o.cancelled && !o.counts;
  if (f === "cancelled") return o.cancelled;
  return true;
}

function Orders({ orders, now, flashing }: { orders: DashOrder[]; now: number; flashing: Set<string> }) {
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const s = q.trim().toLowerCase();
  const list = orders.filter((o) => matches(o, filter) && (!s || [o.name, o.customer, o.phone, o.email, o.address].some((v) => v?.toLowerCase().includes(s))));

  return (
    <section aria-label="Orders" className={`${card} min-w-0 overflow-hidden`}>
      <Toolbar q={q} setQ={setQ} placeholder="Search order, name or phone">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-[#f1f3ef] p-1">
          {(
            [
              ["all", "All"],
              ["send", "To send out"],
              ["unpaid", "Not paid"],
              ["cancelled", "Cancelled"],
            ] as const
          ).map(([id, name]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${filter === id ? "bg-white shadow-sm" : "text-[#5b6660] hover:text-[#1d2a23]"}`}
            >
              {name} <span className="ml-1 text-xs text-[#7a857f]">{orders.filter((o) => matches(o, id)).length}</span>
            </button>
          ))}
        </div>
      </Toolbar>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className={th}>
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="hidden px-3 py-3 md:table-cell">Date</th>
              <th className="px-3 py-3">Customer</th>
              <th className="hidden px-3 py-3 sm:table-cell">Status</th>
              <th className="hidden px-3 py-3 lg:table-cell">Items</th>
              <th className="px-3 py-3 text-right">Total</th>
              <th className="w-10 px-2 py-3">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef0ec]">
            {list.map((o) => (
              <OrderRow key={o.id} o={o} now={now} isNew={flashing.has(o.id)} isOpen={open === o.id} toggle={() => setOpen(open === o.id ? null : o.id)} />
            ))}
          </tbody>
        </table>
        {!list.length && <p className="px-5 py-8 text-center text-sm text-[#6b7570]">No orders match.</p>}
      </div>
    </section>
  );
}

function OrderRow({ o, now, isNew, isOpen, toggle }: { o: DashOrder; now: number; isNew: boolean; isOpen: boolean; toggle: () => void }) {
  const items = o.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <>
      <tr
        onClick={toggle}
        aria-expanded={isOpen}
        className={`cursor-pointer align-top transition-colors hover:bg-[#fafbf9] ${isNew ? "bg-[#fff8de]" : ""} ${o.cancelled ? "text-[#9aa39e]" : ""}`}
      >
        <td className="whitespace-nowrap px-4 py-3">
          <span className="font-semibold">{o.name}</span>
          {isNew && (
            <span className="ml-2">
              <Badge tone="info">New</Badge>
            </span>
          )}
          <span className="mt-0.5 block text-xs text-[#7a857f] md:hidden">{ago(o.createdAt, now)}</span>
        </td>
        <td className="hidden whitespace-nowrap px-3 py-3 md:table-cell">
          {when(o.createdAt)}
          <span className="block text-xs text-[#7a857f]">{ago(o.createdAt, now)}</span>
        </td>
        <td className="max-w-[14rem] px-3 py-3">
          <span className="block truncate font-medium">{o.customer ?? "Name hidden"}</span>
          {o.phone && <span className="block truncate text-xs text-[#7a857f]">{o.phone}</span>}
        </td>
        <td className="hidden px-3 py-3 sm:table-cell">
          <StatusBadges o={o} />
        </td>
        <td className="hidden whitespace-nowrap px-3 py-3 text-[#5b6660] lg:table-cell">
          {items} item{items === 1 ? "" : "s"}
        </td>
        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">{aed(o.ourTotal)}</td>
        <td className="px-2 py-3">
          <Expand open={isOpen} />
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-[#fafbf9]">
          <td colSpan={7} className="px-4 py-4">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="grid content-start gap-3">
                <ContactDetails name={o.customer ?? "Name hidden"} phone={o.phone} email={o.email} address={o.address} pin={o.pin} note={o.note} />
                <div className="sm:hidden">
                  <StatusBadges o={o} />
                </div>
              </div>
              <div className="grid content-start gap-3">
                <p className={label}>Items</p>
                <Lines lines={o.lines} total={o.orderTotal} name="Order total" />
                <ShopifyButton href={o.adminLink} />
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ── Abandoned checkouts ─────────────────────────────────── */

function Checkouts({ checkouts, now }: { checkouts: DashCheckout[]; now: number }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const s = q.trim().toLowerCase();
  const list = checkouts.filter((c) => !s || [c.name, c.customer, c.phone, c.email].some((v) => v?.toLowerCase().includes(s)));
  return (
    <section aria-label="Abandoned checkouts" className={`${card} min-w-0 overflow-hidden`}>
      <Toolbar q={q} setQ={setQ} placeholder="Search name, email or phone">
        <p className="text-sm text-[#6b7570]">Shopify emails each of them a reminder automatically.</p>
      </Toolbar>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className={th}>
            <tr>
              <th className="px-4 py-3">Checkout</th>
              <th className="hidden px-3 py-3 md:table-cell">Date</th>
              <th className="px-3 py-3">Customer</th>
              <th className="hidden px-3 py-3 sm:table-cell">Status</th>
              <th className="px-3 py-3 text-right">Basket</th>
              <th className="w-10 px-2 py-3">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef0ec]">
            {list.map((c) => (
              <CheckoutRow key={c.id} c={c} now={now} isOpen={open === c.id} toggle={() => setOpen(open === c.id ? null : c.id)} />
            ))}
          </tbody>
        </table>
        {!list.length && <p className="px-5 py-8 text-center text-sm text-[#6b7570]">No abandoned checkouts in the last 14 days.</p>}
      </div>
    </section>
  );
}

function CheckoutRow({ c, now, isOpen, toggle }: { c: DashCheckout; now: number; isOpen: boolean; toggle: () => void }) {
  const status = c.recovered ? <Badge tone="good">Came back and paid</Badge> : <Badge tone="warn">Not paid</Badge>;
  return (
    <>
      <tr onClick={toggle} aria-expanded={isOpen} className={`cursor-pointer align-top transition-colors hover:bg-[#fafbf9] ${c.recovered ? "text-[#9aa39e]" : ""}`}>
        <td className="whitespace-nowrap px-4 py-3">
          <span className="font-semibold">{c.name}</span>
          <span className="mt-0.5 block text-xs text-[#7a857f] md:hidden">{ago(c.createdAt, now)}</span>
        </td>
        <td className="hidden whitespace-nowrap px-3 py-3 md:table-cell">
          {when(c.createdAt)}
          <span className="block text-xs text-[#7a857f]">{ago(c.createdAt, now)}</span>
        </td>
        <td className="max-w-[16rem] px-3 py-3">
          <span className="block truncate font-medium">{c.customer ?? "No name given"}</span>
          {(c.email || c.phone) && <span className="block truncate text-xs text-[#7a857f]">{c.email ?? c.phone}</span>}
        </td>
        <td className="hidden px-3 py-3 sm:table-cell">{status}</td>
        <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums">{aed(c.total)}</td>
        <td className="px-2 py-3">
          <Expand open={isOpen} />
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-[#fafbf9]">
          <td colSpan={6} className="px-4 py-4">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="grid content-start gap-3">
                <ContactDetails name={c.customer ?? "No name given"} phone={c.phone} email={c.email} />
                <div className="sm:hidden">{status}</div>
              </div>
              <div className="grid content-start gap-3">
                <p className={label}>Basket</p>
                <Lines lines={c.lines} total={c.total} name="Basket" />
                <ShopifyButton href={c.adminLink} />
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ── Products ─────────────────────────────────────────────── */

function Products({ products }: { products: DashProduct[] }) {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const list = products.filter((p) => !s || p.title.toLowerCase().includes(s));
  return (
    <section aria-label="Products" className={`${card} min-w-0 overflow-hidden`}>
      <Toolbar q={q} setQ={setQ} placeholder="Search products" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className={th}>
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Weight</th>
              <th className="px-3 py-3">Stock</th>
              <th className="px-3 py-3">Sold, 30 days</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">
                <span className="sr-only">Links</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef0ec]">
            {list.map((p) => (
              <tr key={p.id} className="align-top hover:bg-[#fafbf9]">
                <td className="px-4 py-3">
                  <p className="font-medium">{p.title}</p>
                  <p className="text-xs text-[#7a857f]">
                    {p.kind}
                    {p.status && p.status !== "ACTIVE" ? ` · ${words(p.status)}` : ""}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-3 tabular-nums">{aed(p.price)}</td>
                <td className="whitespace-nowrap px-3 py-3 tabular-nums">{p.grams ? `${p.grams} g` : <span className="text-[#9aa39e]">Not set</span>}</td>
                <td className="whitespace-nowrap px-3 py-3">
                  {!p.available ? (
                    <Badge tone="warn">Sold out</Badge>
                  ) : p.inventory != null ? (
                    `${p.inventory} left`
                  ) : p.tracked === false ? (
                    <span className="text-[#7a857f]">Not tracked</span>
                  ) : (
                    <Badge tone="good">In stock</Badge>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-3 tabular-nums">
                  {p.sold30} <span className="text-[#7a857f]">· {aed(p.revenue30)}</span>
                </td>
                <td className="px-3 py-3">
                  {p.issues.length ? (
                    <ul className="grid gap-1">
                      {p.issues.map((i) => (
                        <li key={i}>
                          <Badge tone="warn">{i}</Badge>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Badge tone="good">All good</Badge>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right">
                  <a href={p.siteLink} target="_blank" rel="noreferrer" className={linkBtn}>
                    View
                  </a>
                  {p.adminLink !== "#" && (
                    <a href={p.adminLink} target="_blank" rel="noreferrer" className={`${linkBtn} ml-3`}>
                      Edit
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="px-5 py-8 text-center text-sm text-[#6b7570]">No products match.</p>}
      </div>
    </section>
  );
}

/**
 * Clears the site's cached Shopify data and tells every open customer page to
 * fetch fresh content, so a change made in Shopify shows without anyone refreshing.
 */
function UpdateSiteButton() {
  const [state, setState] = useState<"idle" | "working" | "done" | "failed">("idle");
  const run = async () => {
    setState("working");
    try {
      const res = await refreshSite();
      setState(res.ok ? "done" : "failed");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 4000);
  };
  return (
    <button
      type="button"
      onClick={run}
      disabled={state === "working"}
      title="Use after changing products, prices or photos in Shopify. Open customer pages update within a minute."
      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 ${
        state === "done" ? "bg-green text-white" : state === "failed" ? "bg-[#fde8ef] text-pink-deep" : "border border-green/40 bg-[#f2f8f4] text-green-deep hover:bg-[#e3f3ec]"
      }`}
    >
      {state === "done" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <Globe className={`size-4 ${state === "working" ? "animate-spin" : ""}`} aria-hidden />}
      <span aria-live="polite">{state === "working" ? "Updating…" : state === "done" ? "Site updated" : state === "failed" ? "Try again" : "Update site now"}</span>
    </button>
  );
}
