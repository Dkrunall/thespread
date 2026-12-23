/** Trust badges shown under each flavour's details on its product page. */
export type TrustBadge = { icon: string; title: string; text: string; onlyFor?: string[]; notFor?: string[] };

/**
 * Flavours (jar ids) that can carry the sugar badges. A savoury butter
 * shouldn't claim "Sweetened with Dates". NO_REFINED_SUGAR stays empty until
 * the team confirms which recipes qualify.
 */
export const NO_REFINED_SUGAR: string[] = [];
export const DATE_SWEETENED: string[] = ["chocolate-hazelnut", "date-miso"];

/** Plant-based spreads: they get the Vegan badge and skip the butter badges. */
export const VEGAN: string[] = ["chocolate-hazelnut"];

export const trustBadges: TrustBadge[] = [
  { icon: "Vegan", title: "Vegan", text: "100% plant-based.", onlyFor: VEGAN },
  { icon: "Sprout", title: "Sweetened Naturally with Dates", text: "Naturally sweet, deliciously different.", onlyFor: DATE_SWEETENED },
  { icon: "Milk", title: "Made with A2 Butter", text: "Goodness starts at the source.", notFor: VEGAN },
  { icon: "MapPin", title: "Locally Sourced Butter", text: "From a UAE farm.", notFor: VEGAN },
  { icon: "Leaf", title: "Real Ingredients", text: "Real food. Big flavours." },
  { icon: "CandyOff", title: "No Refined Sugar", text: "Sweetness, reimagined.", onlyFor: NO_REFINED_SUGAR },
  { icon: "CookingPot", title: "Small Batch Crafted", text: "Made with a little extra love." },
  { icon: "FlaskConicalOff", title: "No Added Preservatives", text: "Keeping it simple." },
  { icon: "HeartHandshake", title: "Proudly Made in Dubai", text: "Local love in every jar." },
  { icon: "ChefHat", title: "Chef Crafted", text: "Flavours with a little flair." },
];

export const badgesFor = (flavourId: string) =>
  trustBadges.filter((b) => (!b.onlyFor || b.onlyFor.includes(flavourId)) && !b.notFor?.includes(flavourId));
