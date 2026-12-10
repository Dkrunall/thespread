/** Shapes the staff dashboard sends to the browser (no secrets, only what is shown). */

export type DashLine = { title: string; quantity: number; total: number; ours: boolean };

export type DashOrder = {
  id: string;
  name: string;
  createdAt: string;
  cancelled: boolean;
  /** Shopify's payment status, e.g. PAID, PENDING, REFUNDED. */
  payment: string | null;
  /** Shopify's fulfilment status, e.g. UNFULFILLED, FULFILLED. */
  fulfilment: string;
  customer: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  /** Google Maps link from the basket's delivery pin. */
  pin: string | null;
  note: string | null;
  lines: DashLine[];
  /** The Daily Spread lines only. */
  ourTotal: number;
  orderTotal: number;
  /** Also has Dough & Co items. */
  mixed: boolean;
  /** Paid and not cancelled, so it counts towards sales. */
  counts: boolean;
  adminLink: string;
};

export type DashCheckout = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /** The customer came back and paid. */
  recovered: boolean;
  customer: string | null;
  email: string | null;
  phone: string | null;
  lines: DashLine[];
  total: number;
  adminLink: string;
};

export type DashProduct = {
  id: string;
  handle: string;
  title: string;
  kind: "Jar" | "Butter stick";
  price: number;
  grams: number | null;
  available: boolean;
  status: string | null;
  /** Units in stock, or null when Shopify doesn't track stock for it. */
  inventory: number | null;
  tracked: boolean | null;
  sold30: number;
  revenue30: number;
  issues: string[];
  adminLink: string;
  siteLink: string;
};

export type Period = { sales: number; orders: number };

export type DashboardData = {
  /** live: real Shopify data. sample: made-up data for trying the dashboard locally. setup: Shopify admin access isn't set up. */
  mode: "live" | "sample" | "setup";
  /** Which version of the site produced this, so open dashboards reload after an update. */
  build: string;
  generatedAt: string;
  stats: {
    today: Period;
    week: Period;
    month: Period;
    average: number;
    /** Paid orders not yet sent out. */
    toSend: number;
    abandoned: { count: number; value: number };
    top: { title: string; quantity: number }[];
  };
  orders: DashOrder[];
  checkouts: DashCheckout[];
  products: DashProduct[];
  warnings: string[];
};
