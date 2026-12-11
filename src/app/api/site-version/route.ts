import { contentVersion, siteBuild } from "@/lib/site-version";

export const dynamic = "force-dynamic";

/** Polled by open pages; tiny, and never cached so a change shows up at once. */
export function GET() {
  return Response.json(
    { build: siteBuild, content: contentVersion() },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
