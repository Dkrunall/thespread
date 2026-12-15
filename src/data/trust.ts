/** Trust badges shown under each flavour's details on its product page. */
export type TrustBadge = { icon: string; title: string; text: string; onlyFor?: string[] };

/**
 * Flavours (jar ids) that can carry the sugar badges. Left empty until the
 * team confirms which recipes have no refined sugar / are date-sweetened;
 * a savoury butter shouldn't claim "Sweetened with Dates".
 * e.g. ["date-miso", "chocolate-hazelnut"]
 */
export const NO_REFINED_SUGAR: string[] = [];
export const DATE_SWEETENED: string[] = [];

export const trustBadges: TrustBadge[] = [
  { icon: "Milk", title: "Made with A2 Butter", text: "Goodness starts at the source." },
  { icon: "MapPin", title: "Locally Sourced Butter", text: "From a UAE farm." },
  { icon: "Leaf", title: "Real Ingredients", text: "Real food. Big flavours." },
  { icon: "CandyOff", title: "No Refined Sugar", text: "Sweetness, reimagined.", onlyFor: NO_REFINED_SUGAR },
  { icon: "CookingPot", title: "Small Batch Crafted", text: "Made with a little extra love." },
  { icon: "FlaskConicalOff", title: "No Added Preservatives", text: "Keeping it simple." },
  { icon: "HeartHandshake", title: "Proudly Made in UAE", text: "Local love in every jar." },
  { icon: "ChefHat", title: "Chef Crafted", text: "Flavours with a little flair." },
  { icon: "Sprout", title: "Sweetened with Dates", text: "Naturally sweet, deliciously different.", onlyFor: DATE_SWEETENED },
];

export const badgesFor = (flavourId: string) => trustBadges.filter((b) => !b.onlyFor || b.onlyFor.includes(flavourId));
