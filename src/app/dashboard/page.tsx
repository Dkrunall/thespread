import type { Metadata } from "next";
import { isDashboardConfigured, isSignedIn } from "@/lib/dashboard/auth";
import { getDashboard } from "@/lib/dashboard/data";
import type { DashboardData } from "@/lib/dashboard/types";
import Dashboard from "./Dashboard";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Dashboard | The Daily Spread",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  if (!isDashboardConfigured) {
    return (
      <main className="mx-auto max-w-md px-5 py-24">
        <div className="sheet p-6">
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="mt-3">The dashboard isn&apos;t switched on yet. Add a DASHBOARD_PASSWORD (at least 8 characters) in the hosting settings.</p>
        </div>
      </main>
    );
  }
  if (!(await isSignedIn())) return <LoginForm />;

  let initial: DashboardData | null = null;
  let error: string | null = null;
  try {
    initial = await getDashboard();
  } catch (e) {
    console.error("Dashboard data failed", e);
    error = "Could not reach Shopify. Trying again shortly.";
  }
  return <Dashboard initial={initial} initialError={error} />;
}
