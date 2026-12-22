export interface Product {
  id: string;
  name: string;
  price: number;
  /** The usual price before the discount, shown crossed out. Only set when it is above price. */
  compareAt?: number;
  description: string;
  category: "savory" | "sweet" | "specialty" | "vegan" | "bread";
  color: string;
  tags: string[];
  imageBg: string; // Tailwind class for the brand colour behind the product

  /* Filled in from Shopify when the store is connected (see src/lib/catalog.ts). */
  /** Shopify variant to put in the cart. */
  variantId?: string;
  /** Shopify's numeric product ID (used to file reviews in Judge.me). */
  shopifyId?: number;
  /** False when Shopify says it can't be bought right now. */
  available?: boolean;
  /** Shopify product photo, used when the site has no artwork of its own. */
  image?: string;
  /** Subscription plans set up in Shopify (Subscriptions app). Empty when there are none. */
  plans?: SellingPlan[];

  /** Weight of one unit in grams, from the variant's weight in Shopify. */
  grams?: number;

  /** "stick" for butter sticks, "bread" for the bakery; jars leave it out. */
  format?: "stick" | "bread";
  /** What one unit is, when it isn't a jar or stick, e.g. "big loaf". */
  unit?: string;
  /** For a butter stick, the jar flavour it shares its look and pairings with. */
  base?: string;
}

export interface SellingPlan {
  id: string;
  name: string;
  /** Discount as a fraction, e.g. 0.15 for 15% off. */
  off: number;
}

/** Every jar we have details for, on sale or not. */
const jars: Product[] = [
  {
    id: "herb-garlic",
    name: "Herb & Garlic",
    price: 35,
    description: "Classic, aromatic and perfect on everything.",
    category: "savory",
    color: "#BCD49A", /* Lime Accent Alternative */
    tags: ["Herb & Savory", "Everyday"],
    imageBg: "bg-bag-lime-alt",
  },
  {
    id: "spicy-thai",
    name: "Zesty Thai",
    price: 35,
    description: "Bold, zesty and slightly spicy.",
    category: "savory",
    color: "#F587B2", /* Pink Accent Alternative */
    tags: ["Herb & Savory", "Zesty"],
    imageBg: "bg-rose-blush-alt",
  },
  {
    id: "sundried-tomatoes",
    name: "Sundried Tomatoes",
    price: 35,
    description: "Rich, tangy and full of flavour.",
    category: "savory",
    color: "#418764", /* Secondary Green */
    tags: ["Herb & Savory", "Tangy"],
    imageBg: "bg-[#418764]",
  },
  {
    id: "curry-cumin",
    name: "Curry Leaves & Cumin",
    price: 28,
    description: "Fragrant, earthy and deeply comforting.",
    category: "savory",
    color: "#07745B", /* Primary Green */
    tags: ["Herb & Savory", "Earthy"],
    imageBg: "bg-[#07745B]",
  },
  {
    id: "raspberry",
    name: "Raspberry Spread",
    price: 27,
    description: "Fruity, bright and irresistibly smooth.",
    category: "sweet",
    color: "#F587B2", /* Pink Accent Alternative */
    tags: ["Sweet & Indulgent", "Toast"],
    imageBg: "bg-rose-blush-alt",
  },
  {
    id: "chocolate-hazelnut",
    name: "Chocolate Hazelnut",
    price: 48,
    description: "Decadent, creamy and seriously moreish.",
    category: "sweet",
    color: "#418764", /* Secondary Green */
    tags: ["Sweet & Indulgent", "Decadent"],
    imageBg: "bg-[#418764]",
  },
  {
    id: "peanut-butter",
    name: "Classic Peanut",
    price: 28,
    description: "Nutty, creamy and perfectly balanced.",
    category: "sweet",
    color: "#BCD49A", /* Lime Accent Alternative */
    tags: ["Sweet & Indulgent", "Snack"],
    imageBg: "bg-bag-lime-alt",
  },
  {
    id: "date-miso",
    name: "Date Miso Butter",
    price: 35,
    description: "Sweet, umami and naturally unique.",
    category: "sweet",
    color: "#04AE97", /* Accent Teal */
    tags: ["Sweet & Indulgent", "Signature"],
    imageBg: "bg-[#04AE97]",
  },
  {
    id: "saffron-honey",
    name: "Saffron Honey",
    price: 38,
    description: "Luxurious, floral and delicately sweet.",
    category: "specialty",
    color: "#8BD2CE", /* Light Aqua Alternative */
    tags: ["Specialty", "Giftable"],
    imageBg: "bg-bag-aqua-alt",
  },
  {
    id: "karak-chai",
    name: "Karak Chai Butter",
    price: 36,
    description: "Warm, spiced and full of nostalgic comfort.",
    category: "specialty",
    color: "#418764", /* Secondary Green */
    tags: ["Specialty", "Cozy"],
    imageBg: "bg-[#418764]",
  },
  {
    id: "vegan-butter",
    name: "Vegan Butter",
    price: 31,
    description: "Creamy, rich and perfectly spreadable.",
    category: "vegan",
    color: "#BCD49A", /* Lime Accent Alternative */
    tags: ["Specialty", "Plant-Based"],
    imageBg: "bg-bag-lime-alt",
  },
  {
    id: "vegan-garlic-butter",
    name: "Vegan Garlic Butter",
    price: 32,
    description: "Buttery, garlicky and full of flavour.",
    category: "vegan",
    color: "#07745B", /* Primary Green */
    tags: ["Specialty", "Plant-Based"],
    imageBg: "bg-[#07745B]",
  },
  {
    id: "smoked-chilli",
    name: "Smoked Chilli",
    price: 29,
    description: "Smoky, spicy and packed with flavour.",
    category: "savory",
    color: "#F587B2", /* Pink Accent Alternative */
    tags: ["Salt & Smoke", "Bold"],
    imageBg: "bg-rose-blush-alt",
  },
  {
    id: "bourbon",
    name: "Bourbon Butter",
    price: 32,
    description: "Smoky and sweet gourmet infusion.",
    category: "specialty",
    color: "#04AE97", /* Accent Teal */
    tags: ["Salt & Smoke", "Indulgent"],
    imageBg: "bg-[#04AE97]",
  },
];

/** Butter sticks and their prices, keyed by the jar flavour they come from. */
const stickPrices: Record<string, number> = {
  "herb-garlic": 18,
  "spicy-thai": 18,
  "sundried-tomatoes": 18,
  "date-miso": 18,
  "saffron-honey": 22,
  "karak-chai": 20,
};

const sticks: Product[] = jars
  .filter((j) => j.id in stickPrices)
  .map((j) => ({
    ...j,
    id: `${j.id}-stick`,
    name: `${j.name.replace(/ Butter$/, "")} Butter Stick`,
    price: stickPrices[j.id],
    tags: ["Butter Sticks"],
    format: "stick",
    base: j.id,
  }));

/**
 * Sourdough and bakes. Loaves that come small or big are sold big.
 * They all share one picture, public/photos/breads.webp.
 */
const bread = (id: string, name: string, price: number, unit: string, description: string): Product => ({
  id,
  name,
  price,
  unit,
  description,
  category: "bread",
  color: "#FFDF7E", /* Butter */
  tags: ["Breads"],
  imageBg: "bg-butter",
  format: "bread",
});

const breads: Product[] = [
  bread("sourdough-baguette", "Sourdough Baguette", 22, "baguette", "Crisp crust, open crumb, made for butter."),
  bread("plain-sourdough", "Plain Sourdough", 25, "big loaf", "Our everyday sourdough loaf."),
  bread("whole-wheat-batard", "Whole Wheat Batard", 27, "big loaf", "Nutty whole wheat sourdough."),
  bread("cranberry-almond-sourdough", "Cranberry Almond Sourdough", 45, "big loaf", "Sourdough with cranberries and almonds."),
  bread("italian-herbs-sourdough", "Italian Herbs Sourdough", 38, "big loaf", "Sourdough baked with Italian herbs."),
  bread("box-of-5-butter-croissants", "Box of 5 Butter Croissants", 75, "box", "A box of five butter croissants."),
  bread("box-of-10-soft-rolls", "Box of 10 Soft Rolls", 72, "box", "A box of ten soft rolls."),
  bread("bread-sticks", "Bread Sticks", 85, "400g", "Crunchy bread sticks for dipping."),
];

/**
 * Original prices, shown crossed out before the sale price (from the price list).
 * Shopify's "Compare-at price" wins when it is filled in.
 */
const originalPrices: Record<string, number> = {
  "saffron-honey": 42,
  "spicy-thai": 39,
  "date-miso": 39,
  "herb-garlic": 39,
  "sundried-tomatoes": 39,
  "karak-chai": 40,
  "chocolate-hazelnut": 52,
  "saffron-honey-stick": 24,
  "spicy-thai-stick": 20,
  "date-miso-stick": 20,
  "herb-garlic-stick": 29,
  "sundried-tomatoes-stick": 20,
  "karak-chai-stick": 22,
};

/** Everything we have details for, on sale or not: jars first, then butter sticks, then breads. */
export const catalogue: Product[] = [...jars, ...sticks, ...breads].map((p) => ({ ...p, compareAt: originalPrices[p.id] }));

/** The crossed-out price to show before the sale price, if there is one. */
export const wasPrice = (p: Product) => (p.compareAt && p.compareAt > p.price ? p.compareAt : undefined);

/** The flavour a product belongs to (a stick's jar), for pairings and illustrations. */
export const flavourOf = (p: Product) => p.base ?? p.id;

/** Grams in one unit: Shopify's weight, or a 200g jar when it isn't set. */
export const gramsIn = (p: Product) => p.grams ?? 200;

/** What one unit is, e.g. "200g jar". A stick without a weight in Shopify is just "butter stick". */
export const unitOf = (p: Product) =>
  p.unit ??
  (p.format === "stick" ? (p.grams ? `${p.grams}g butter stick` : "butter stick") : `${gramsIn(p)}g jar`);

/** Jars only: not butter sticks, not breads. */
export const isJar = (p: Product) => !p.format;

/**
 * Flavours that are not on sale yet, used only when Shopify isn't connected.
 * With Shopify connected, the shop shows whatever is in the the-daily-spread
 * collection instead.
 */
export const comingLater = new Set(["raspberry", "peanut-butter", "vegan-butter", "vegan-garlic-butter", "smoked-chilli", "bourbon", "curry-cumin", "chocolate-hazelnut"]);

/** The flavours on sale when Shopify isn't connected. */
export const products = catalogue.filter((p) => !comingLater.has(p.id));

export type CollectionId = "herb" | "sweet" | "specialty" | "smoke" | "sticks" | "breads";

export const allCollections: { id: CollectionId; label: string; tag: string }[] = [
  { id: "herb", label: "Herb & Savory", tag: "Herb & Savory" },
  { id: "sweet", label: "Sweet & Indulgent", tag: "Sweet & Indulgent" },
  { id: "specialty", label: "Specialty", tag: "Specialty" },
  { id: "smoke", label: "Salt & Smoke", tag: "Salt & Smoke" },
  { id: "sticks", label: "Butter Sticks", tag: "Butter Sticks" },
  { id: "breads", label: "Breads", tag: "Breads" },
];

/** Collections with at least one of these flavours in them. */
export const collectionsFor = (list: Product[]) => allCollections.filter((c) => list.some((p) => p.tags.includes(c.tag)));

export const collections = collectionsFor(products);

export const pairings: { id: string; label: string; pairsWith: string[] }[] = [
  {
    id: "toast",
    label: "toast",
    pairsWith: ["herb-garlic", "raspberry", "saffron-honey", "karak-chai", "vegan-butter", "peanut-butter"],
  },
  {
    id: "pancakes",
    label: "pancakes",
    pairsWith: ["saffron-honey", "chocolate-hazelnut", "raspberry", "karak-chai"],
  },
  {
    id: "pasta",
    label: "pasta",
    pairsWith: ["herb-garlic", "vegan-garlic-butter", "smoked-chilli"],
  },
  {
    id: "crackers",
    label: "crackers",
    pairsWith: ["sundried-tomatoes", "date-miso", "herb-garlic", "smoked-chilli"],
  },
  {
    id: "veg",
    label: "roasted veg",
    pairsWith: ["curry-cumin", "herb-garlic", "smoked-chilli", "vegan-garlic-butter"],
  },
];

/** Cut-outs shown around each jar. Names match files in /public/art. */
export const productArt: Record<string, string[] | undefined> = {
  "herb-garlic": ["garlic", "basil"],
  "spicy-thai": ["chilli", "lime"],
  "sundried-tomatoes": ["tomato", "basil"],
  "curry-cumin": ["curryleaf", "chilli"],
  raspberry: ["raspberry", "toast"],
  "chocolate-hazelnut": ["hazelnut", "croissant"],
  "peanut-butter": ["peanut", "toast"],
  "date-miso": ["date", "knife"],
  "saffron-honey": ["crocus", "dipper"],
  "karak-chai": ["chai", "croissant"],
  "vegan-butter": ["olive", "toast"],
  "vegan-garlic-butter": ["garlic", "olive"],
  "smoked-chilli": ["chilli", "tomato"],
  bourbon: ["croissant", "date"],
};

export const getProduct = (id: string) => products.find((p) => p.id === id);
