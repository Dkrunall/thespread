import { NextResponse } from "next/server";
import { isSignedIn } from "@/lib/dashboard/auth";
import { getDashboard } from "@/lib/dashboard/data";

/** The dashboard's live data, checked by the open page every 15 seconds. Never cached. */

const noStore = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow" };

export async function GET() {
  if (!(await isSignedIn())) return NextResponse.json({ error: "signed-out" }, { status: 401, headers: noStore });
  try {
    return NextResponse.json(await getDashboard(), { headers: noStore });
  } catch (e) {
    console.error("Dashboard data failed", e);
    return NextResponse.json({ error: "Could not reach Shopify. Trying again shortly." }, { status: 502, headers: noStore });
  }
}
