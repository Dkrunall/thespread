import { getCatalog } from "@/lib/catalog";
import { fill, home, productSeo, SITE_URL, CONTACT_EMAIL } from "@/data/seo";
import { unitOf } from "@/data/products";

// A plain-text summary for AI assistants (https://llmstxt.org), built from the live
// catalogue so prices and flavours never go out of date.
export const revalidate = 3600;

export async function GET() {
  const products = await getCatalog();
  const jars = products.filter((p) => !p.format);
  const sticks = products.filter((p) => p.format === "stick");
  const breads = products.filter((p) => p.format === "bread");
  const range = (list: typeof products) => {
    const prices = list.map((p) => p.price);
    return prices.length ? `AED ${Math.min(...prices)}–${Math.max(...prices)}` : "";
  };
  const line = (p: (typeof products)[number]) => {
    const seo = productSeo(p);
    const desc = seo ? fill(seo.description, p, unitOf(p)) : `${p.name}, AED ${p.price}.`;
    return `- [${p.name}](${SITE_URL}/spreads/${p.id}): ${desc}`;
  };

  const body = `# The Daily Spread

> ${home.answer.replace("{jars}", String(jars.length)).replace("{sticks}", String(sticks.length))}

Key facts:
- Range: ${jars.length} jars (${range(jars)}) and ${sticks.length} butter sticks (${range(sticks)}).
- Flavours: ${jars.map((p) => p.name).join(", ")}.
- Made in Dubai in batches of no more than 24 jars; 82% butterfat; zero preservatives.
- Storage: sealed 90 days refrigerated or 6 months frozen; once opened, within 3 weeks.
- Delivery: insulated thermal bags with cold gel packs, temperature-controlled couriers; free over AED 99.
- Contact: ${CONTACT_EMAIL}

## Main pages
- [${home.title}](${SITE_URL}/): ${home.description}

## Jars
${jars.map(line).join("\n")}

## Butter sticks
${sticks.map(line).join("\n")}
${breads.length ? `\n## Breads\n${breads.map(line).join("\n")}\n` : ""}
## Policies
- [Privacy Policy](${SITE_URL}/privacy)
- [Terms of Service](${SITE_URL}/terms)
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
