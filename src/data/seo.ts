/**
 * Search and AI-answer copy, from "The Daily Spread On-Page SEO, GEO & AEO Plan".
 * Prices and sizes are filled in from the live catalogue ({price}, {size}), so they
 * never go stale. FAQs whose answers the plan left as "[confirm ...]" are left out
 * until the brand supplies them.
 */
import type { Product } from "./products";

export const SITE_URL = process.env.SITE_URL ?? "https://thedailyspread.ae";
export const INSTAGRAM_URL = "https://www.instagram.com/thedailyspread_dubai/";
export const CONTACT_EMAIL = "hello@thedailyspread.ae";

export type Faq = { q: string; a: string };

/* ---------- homepage ---------- */

export const home = {
  title: "Flavoured Butter Dubai | Gourmet Spreads | The Daily Spread",
  description:
    "Small-batch flavoured butters and sweet spreads made in Dubai from local A2 butter. Saffron Honey, Karak Chai, Garlic Herb. Free UAE delivery over AED 99.",
  h1: "Gourmet Flavoured Butter, Made in Dubai",
  /** {jars} and {sticks} are counted from the live catalogue. */
  answer:
    "The Daily Spread makes small-batch flavoured butters and sweet spreads in Dubai from locally sourced A2 butter. The range has {jars} jars, including Saffron Honey, Karak Chai and Garlic Herb, and {sticks} butter sticks, all with zero preservatives. Orders ship chilled across the UAE, free over AED 99.",
};

/** Kitchen notes on the homepage (shown on the page and as FAQ data). */
export const homeFaqs: Faq[] = [
  {
    q: "Where can I buy flavoured butter in Dubai?",
    a: "The Daily Spread sells flavoured butters and sweet spreads online, made in small batches in Dubai. Orders ship chilled across the UAE, free over AED 99.",
  },
  {
    q: "Is The Daily Spread butter made in the UAE?",
    a: "Yes. Every jar is blended in small batches in Dubai from locally sourced A2 butter from a UAE farm, with zero preservatives. We source local herbs, while specialty items like our saffron are imported directly from artisan growers in Iran.",
  },
  {
    q: "How long does flavoured butter last?",
    a: "Sealed jars stay fresh for up to 90 days refrigerated or 6 months frozen. Once opened, enjoy within 3 weeks for peak flavour.",
  },
  {
    q: "Why serve it at room temperature?",
    a: "Straight from the fridge, butter is firm and its flavours stay quiet. Leave the jar out at room temperature (about 21°C) for 15 to 20 minutes and it softens enough to spread easily, and the flavours come through properly.",
  },
  {
    q: "Do you have vegan or dairy-free butter?",
    a: "Our vegan butter will be launching soon.",
  },
  {
    q: "How is butter delivered in UAE heat?",
    a: "Orders are packed in insulated thermal bags with cold gel packs and sent by temperature-controlled courier vehicles, so your jars arrive chilled.",
  },
];

/* ---------- product pages ---------- */

type ProductSeo = {
  /** Name used on the site: heading, cards, basket and image descriptions. */
  name: string;
  title: string;
  description: string;
  answer: string;
  faqs: Faq[];
};

const STORAGE_FAQ = (what: string): Faq => ({
  q: `How long does ${what} last?`,
  a: "Sealed jars stay fresh for up to 90 days refrigerated or 6 months frozen. Once opened, enjoy within 3 weeks for peak flavour.",
});

/** Jars, keyed by product id. */
const jars: Record<string, ProductSeo> = {
  "herb-garlic": {
    name: "Garlic Herb Butter",
    title: "Garlic Herb Butter Dubai | Gourmet Butter | The Daily Spread",
    description:
      "Garlic Herb butter, {price}. Small-batch in Dubai from local A2 butter with zero preservatives. Melt over pasta and eggs or finish steak. Chilled UAE delivery.",
    answer:
      "Garlic Herb is a savoury flavoured butter from The Daily Spread, blended in small batches in Dubai from local A2 butter with zero preservatives. Melt it over pasta, noodles, eggs or rice, or finish steak, salmon, chicken and roasted vegetables. {price} per {size}.",
    faqs: [
      { q: "What does Garlic Herb butter go with?", a: "Pasta, noodles, rice, eggs and corn, or as a finish for steak, salmon, chicken and roasted vegetables." },
      STORAGE_FAQ("Garlic Herb butter"),
    ],
  },
  "spicy-thai": {
    name: "Zesty Thai Butter",
    title: "Zesty Thai Butter Dubai | Flavoured Butter for Noodles",
    description:
      "Zesty Thai butter, {price}: a bold flavoured butter for eggs and noodles, made in small batches in Dubai from local A2 butter. Chilled UAE delivery.",
    answer:
      "Zesty Thai is a bold savoury flavoured butter from The Daily Spread, made in small batches in Dubai from local A2 butter. It is made for eggs and noodles, and also melts well over rice and corn. {price} per {size}.",
    faqs: [
      { q: "What is Zesty Thai butter?", a: "A bold flavoured butter for eggs and noodles, made in Dubai from local A2 butter." },
      STORAGE_FAQ("Zesty Thai butter"),
    ],
  },
  "sundried-tomatoes": {
    name: "Sundried Tomato Butter",
    title: "Sundried Tomato Butter Dubai | Gourmet Pasta Butter",
    description:
      "Sundried Tomato butter, {price}. A savoury flavoured butter made in small batches in Dubai from A2 butter. Melt over pasta, eggs and vegetables. UAE delivery.",
    answer:
      "Sundried Tomato is a savoury flavoured butter from The Daily Spread, made in small batches in Dubai from local A2 butter. Melt it over pasta, rice, eggs and roasted vegetables. {price} per {size}.",
    faqs: [
      { q: "What can I use Sundried Tomato butter for?", a: "Melt it over pasta, rice, eggs and roasted vegetables." },
      { q: "Does it contain preservatives?", a: "No. Every Daily Spread butter has zero preservatives." },
    ],
  },
  "chocolate-hazelnut": {
    name: "Chocolate Hazelnut Butter Spread",
    title: "Chocolate Hazelnut Spread Dubai | Butter Spread UAE",
    description:
      "Chocolate Hazelnut butter spread, {price}. Made in small batches in Dubai from local A2 butter, zero preservatives. Great on toast and pancakes. UAE delivery.",
    answer:
      "Chocolate Hazelnut is a sweet butter spread from The Daily Spread, made in small batches in Dubai from local A2 butter with zero preservatives. Spread it on toast, pancakes or croissants. {price} per {size}.",
    faqs: [{ q: "How much is the Chocolate Hazelnut butter spread?", a: "{price} per {size}." }],
  },
  "date-miso": {
    name: "Date Miso Butter",
    title: "Date Miso Butter Dubai | Sweet & Savoury Butter UAE",
    description:
      "Date Miso butter, {price}. A sweet and savoury flavoured butter made in small batches in Dubai from A2 butter. Chilled UAE delivery, free over AED 99.",
    answer:
      "Date Miso is a flavoured butter from The Daily Spread that blends sweet dates with savoury miso, made in small batches in Dubai from local A2 butter. {price} per {size}.",
    faqs: [STORAGE_FAQ("Date Miso butter")],
  },
  "saffron-honey": {
    name: "Saffron Honey Butter",
    title: "Saffron Honey Butter Dubai | Gourmet Butter Spread UAE",
    description:
      "Saffron Honey butter, {size}, {price}. Luxurious, floral and delicately sweet, made in small batches in Dubai from A2 butter. Chilled UAE delivery.",
    answer:
      "Saffron Honey is a luxurious, floral and delicately sweet flavoured butter from The Daily Spread, made in small batches in Dubai from local A2 butter. A {size} is {price}. Spread it on toast and pancakes or melt it over croissants.",
    faqs: [
      { q: "Where does the saffron come from?", a: "Specialty items such as saffron are imported directly from artisan growers in Iran." },
      { q: "What size is the Saffron Honey jar?", a: "{size}, {price}." },
      { q: "What is Saffron Honey butter good on?", a: "Toast, pancakes and croissants." },
    ],
  },
  "karak-chai": {
    name: "Karak Chai Butter",
    title: "Karak Chai Butter Dubai | Sweet Spiced Chai Spread UAE",
    description:
      "Karak Chai butter, {price}: cardamom, chai and warm toast in a jar. Made in small batches in Dubai from local A2 butter. Chilled UAE delivery.",
    answer:
      "Karak Chai is a sweet specialty butter from The Daily Spread that brings cardamom and chai to warm toast, made in small batches in Dubai from local A2 butter. {price} per {size}.",
    faqs: [{ q: "What is Karak Chai butter?", a: "A sweet butter spread with cardamom and chai flavours, made in Dubai from local A2 butter." }],
  },
  "spiced-christmas-butter": {
    name: "Spiced Christmas Butter",
    title: "Spiced Christmas Butter Dubai | Festive Butter Spread UAE",
    description:
      "Spiced Christmas butter, {size}, {price}. Warm, aromatic and festive, made in small batches in Dubai from A2 butter. Chilled UAE delivery.",
    answer:
      "Spiced Christmas Butter is a festive specialty butter from The Daily Spread, warm, aromatic and packed with festive goodness, made in small batches in Dubai from local A2 butter.",
    faqs: [STORAGE_FAQ("Spiced Christmas Butter")],
  },
};

/** Flavour names for the stick pattern ("Garlic Herb Butter Stick"). */
const stickFlavour: Record<string, string> = {
  "herb-garlic": "Garlic Herb",
  "spicy-thai": "Zesty Thai",
  "sundried-tomatoes": "Sundried Tomato",
  "date-miso": "Date Miso",
  "saffron-honey": "Saffron Honey",
  "karak-chai": "Karak Chai",
};

/** Sweet sticks get breakfast ideas instead of the savoury steak-and-pasta line. */
const sweetSticks = new Set(["saffron-honey", "karak-chai"]);

function stickSeo(base: string): ProductSeo | undefined {
  const f = stickFlavour[base];
  if (!f) return undefined;
  const uses = sweetSticks.has(base) ? "toast, pancakes, croissants and porridge" : "steak, pasta, eggs and vegetables";
  const short = sweetSticks.has(base) ? "toast, pancakes and croissants" : "steak, pasta and eggs";
  return {
    name: `${f} Butter Stick`,
    title: `${f} Butter Stick Dubai | Compound Butter UAE`,
    description: `${f} butter stick, {price}. Flavoured compound butter made in Dubai from local A2 butter. Slice or melt onto ${short}. Chilled UAE delivery.`,
    answer: `The ${f} Butter Stick is a flavoured compound butter from The Daily Spread, made in Dubai from local A2 butter. Slice or melt it onto ${uses}. {price} per {size}.`,
    faqs: [
      { q: "How do I use a butter stick?", a: `Slice or melt it onto ${uses}.` },
      { q: `Is there a ${f} butter jar?`, a: `Yes. ${jars[base]?.name ?? f + " Butter"} also comes in a jar.` },
    ],
  };
}

export function productSeo(p: Pick<Product, "id" | "base" | "format">) {
  return p.format === "stick" && p.base ? stickSeo(p.base) : jars[p.id];
}

/** The site-wide name for a product, e.g. "Garlic Herb" -> "Garlic Herb Butter". */
export const seoName = (p: Pick<Product, "id" | "base" | "format">) => productSeo(p)?.name;

/** Fills {price} and {size} from the live product. */
export function fill(text: string, p: Pick<Product, "price">, size: string) {
  return text.replaceAll("{price}", `AED ${p.price}`).replaceAll("{size}", size);
}

/** Breadcrumb collection for a product page. */
export const collectionLabel = (p: Pick<Product, "format" | "category">) =>
  p.format === "stick" ? "Butter Sticks" : p.category === "savory" ? "Savoury Butter" : "Sweet Spreads";

/** Safe JSON-LD for a <script type="application/ld+json">. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
