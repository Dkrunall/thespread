import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { aed } from "@/data/offers";
import { fetchCustomer, getSession, isCustomerAccountConfigured } from "@/lib/customer-account";

export const metadata: Metadata = { title: "My account | The Daily Spread", robots: { index: false } };

const ERRORS: Record<string, string> = {
  signin: "We couldn't sign you in. Please try again.",
  expired: "Your session has ended. Please sign in again.",
};

const STATUS_LABELS: Record<string, string> = {
  PAID: "Paid",
  PENDING: "Payment pending",
  AUTHORIZED: "Authorised",
  PARTIALLY_PAID: "Partially paid",
  REFUNDED: "Refunded",
  PARTIALLY_REFUNDED: "Partially refunded",
  VOIDED: "Cancelled",
};

const dateFormat = new Intl.DateTimeFormat("en-AE", { day: "numeric", month: "long", year: "numeric" });

/** Shopify's own account page, used while this site's sign-in isn't set up. */
const shopifyAccount = process.env.SHOPIFY_STORE_DOMAIN ? `https://${process.env.SHOPIFY_STORE_DOMAIN}/account` : "/";

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  if (!isCustomerAccountConfigured) {
    return <SignIn message="Accounts on this site aren't switched on yet. You can still see your orders on Shopify." href={shopifyAccount} />;
  }

  const session = await getSession();
  if (!session) return <SignIn message={error ? ERRORS[error] : undefined} />;
  if (session.expired) redirect("/account/refresh");

  const customer = await fetchCustomer(session.accessToken);
  if (!customer) return <SignIn message={ERRORS.expired} />;

  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ");
  const email = customer.emailAddress?.emailAddress;
  const orders = customer.orders.nodes;
  const addresses = [...customer.addresses.nodes].sort(
    (a, b) => Number(b.id === customer.defaultAddress?.id) - Number(a.id === customer.defaultAddress?.id),
  );

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="typed text-pink-deep">My account</p>
          <h1 className="display text-green mt-2 text-6xl md:text-8xl">Hello{customer.firstName ? `, ${customer.firstName}` : ""}.</h1>
        </div>
        <form action="/account/logout" method="post">
          <button className="btn-line">Sign out</button>
        </form>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
        <section className="sheet p-6 md:p-10">
          <h2 className="typed text-xl">Your orders</h2>
          {orders.length === 0 ? (
            <div className="mt-6 grid justify-items-start gap-5">
              <p className="hand text-pink-deep text-4xl">Nothing on the table yet.</p>
              <Link href="/#shop" className="btn">
                Pick your first spread
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y-2 divide-dashed divide-ink/20">
              {orders.map((order) => (
                <li key={order.id} className="flex flex-col gap-4 py-6 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-2xl font-semibold">Order {order.name}</p>
                    <p className="font-mono text-ink/75">
                      {dateFormat.format(new Date(order.processedAt))}
                      {order.financialStatus && ` · ${STATUS_LABELS[order.financialStatus] ?? order.financialStatus}`}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {order.lineItems.nodes.map((item, i) => (
                        <li key={i} className="typed rounded-sm bg-paper px-3 py-1 text-sm">
                          {item.quantity} × {item.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex items-center gap-6 md:flex-col md:items-end md:gap-2">
                    <span className="typed text-xl">{aed(Number(order.totalPrice.amount))}</span>
                    <a href={order.statusPageUrl} className="typed text-green underline underline-offset-4 hover:text-pink-deep">
                      View order →
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="grid content-start gap-10">
          <section className="ruled pl-11 pr-5 py-5 shadow-paper md:pl-[92px]">
            <h2 className="typed py-2">Your details</h2>
            <dl className="grid gap-3 pb-2 text-lg">
              {name && (
                <div>
                  <dt className="font-mono text-sm text-ink/70">Name</dt>
                  <dd>{name}</dd>
                </div>
              )}
              {email && (
                <div>
                  <dt className="font-mono text-sm text-ink/70">Email</dt>
                  <dd className="break-all">{email}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className="sheet p-6">
            <h2 className="typed">Addresses</h2>
            {addresses.length === 0 ? (
              <p className="mt-3 text-ink/80">Addresses you use at checkout are saved here.</p>
            ) : (
              <ul className="mt-4 grid gap-5 leading-relaxed">
                {addresses.map((address) => (
                  <li key={address.id}>
                    {address.id === customer.defaultAddress?.id && <p className="typed text-sm text-green">Default</p>}
                    {address.formatted.map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </Page>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 pt-36 pb-20 md:px-12 md:pt-44">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>
      <Footer />
    </>
  );
}

function SignIn({ message, href = "/account/login" }: { message?: string; href?: string }) {
  return (
    <Page>
      <div className="sheet mx-auto max-w-2xl p-8 text-center md:p-14">
        <p className="typed text-pink-deep">My account</p>
        <h1 className="display text-green mt-3 text-6xl md:text-7xl">Welcome back.</h1>
        <p className="mx-auto mt-5 max-w-[36ch] text-xl leading-snug">
          Sign in to see your orders and saved addresses. We&apos;ll email you a one-time code, no password needed.
        </p>
        {message && <p className="typed mt-6 text-pink-deep">{message}</p>}
        {/* Plain link: the sign-in route redirects to Shopify, so it must not be prefetched. */}
        <a href={href} className="btn mt-8">
          Sign in
        </a>
        <p className="mt-6 font-mono text-sm text-ink/70">One account works for The Daily Spread and Dough &amp; Co.</p>
      </div>
    </Page>
  );
}
