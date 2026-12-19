/** Chef's pairings for each flavour, from "The Chef's Butter Playbook" doc. Keyed by the jar's id. */
export type PlaybookNote = {
  id: string;
  name: string;
  tagline: string;
  pairings: string[];
  tip: string;
  unexpected?: string;
};

export const playbook: PlaybookNote[] = [
  {
    id: "herb-garlic",
    name: "Garlic Herb",
    tagline: "Fresh, fragrant and effortlessly versatile.",
    pairings: ["Toasted sourdough & warm focaccia", "Grilled steak", "Roast chicken", "Garlic prawns", "Grilled mushrooms", "Roasted baby potatoes"],
    tip: "Toss through freshly cooked pasta, melt over a juicy steak or spread generously over a baguette before baking for the ultimate garlic bread.",
  },
  {
    id: "spicy-thai",
    name: "Zesty Thai",
    tagline: "Bold, aromatic and packing a little heat.",
    pairings: ["Grilled prawns & seafood", "Pan-seared salmon", "Chicken skewers", "Grilled corn on the cob", "Jasmine rice", "Steamed dumplings"],
    tip: "Toss through noodles, stir into fried rice or melt over grilled seafood with a squeeze of fresh lime.",
  },
  {
    id: "date-miso",
    name: "Date Miso",
    tagline: "Sweet, savoury and unapologetically umami.",
    pairings: ["Grilled aubergine", "Seared steak", "Roasted sweet potatoes", "Warm brioche", "Grilled halloumi", "Miso-glazed salmon"],
    tip: "Use as a finishing butter over roasted vegetables or brush onto grilled chicken for a beautifully caramelised, sweet-savoury glaze.",
  },
  {
    id: "sundried-tomatoes",
    name: "Sun-Dried Tomato",
    tagline: "A little Mediterranean sunshine in every bite.",
    pairings: ["Burrata & toasted sourdough", "Freshly baked focaccia", "Grilled chicken", "Scrambled eggs", "Grilled cheese sandwiches", "Ricotta ravioli"],
    tip: "Stir through hot pasta with Parmesan, spread onto a sandwich or melt over baked fish for an instant Mediterranean twist.",
  },
  {
    id: "saffron-honey",
    name: "Saffron Honey",
    tagline: "Delicately floral, luxuriously rich and subtly sweet.",
    pairings: ["Warm croissants", "French toast", "Pancakes & waffles", "Freshly baked scones", "Brie & Camembert", "Toasted pistachio brioche", "Over biryani rice"],
    tip: "Melt over French toast, drizzle over roasted peaches or add to a cheeseboard for an indulgent finishing touch.",
  },
  {
    id: "karak-chai",
    name: "Karak Chai",
    tagline: "All the comfort of your favourite karak, in a butter.",
    pairings: ["Warm parathas", "Butter croissants", "Banana bread", "Cinnamon rolls", "Pancakes & waffles", "Toasted milk bread"],
    tip: "Spread over a warm paratha, melt over caramelised bananas or use it to make a delicious karak-inspired French toast.",
  },
  {
    id: "chocolate-hazelnut",
    name: "Chocolate Hazelnut",
    tagline: "Rich, nutty and guilt-free indulgence.",
    pairings: [
      "Warm croissants", "Fresh strawberries & bananas", "Pancakes & Belgian waffles", "Toasted brioche",
      "Banana bread", "Crêpes with toasted hazelnuts", "Greek yoghurt & granola", "Medjool dates",
      "Rice cakes", "Freshly baked churros", "Pretzels & sea salt crackers", "Vanilla ice cream",
    ],
    tip: "Swirl into your morning porridge, spread between layers of French toast, blend into a banana smoothie or melt over warm brownies for an extra indulgent chocolate-hazelnut finish.",
    unexpected: "Spread over toasted sourdough with sliced bananas, a sprinkle of flaky sea salt and crushed roasted hazelnuts. Sweet, salty, crunchy and creamy, all in one bite.",
  },
  {
    id: "spiced-christmas-butter",
    name: "Spiced Christmas Butter",
    tagline: "Warm, aromatic and packed with festive goodness. Christmas in every bite.",
    pairings: [
      "Warm croissants & toasted brioche", "Traditional Christmas stollen", "Freshly baked scones", "Pancakes & French toast",
      "Cinnamon rolls", "Caramelised apples & roasted pears", "Baked Brie & Camembert", "Gingerbread cookies",
      "Roasted sweet potatoes", "Christmas pudding", "Glazed roast turkey", "Warm banana bread",
    ],
    tip: "Melt over warm French toast, brush onto freshly baked cinnamon rolls or use it to caramelise apples for a delicious festive dessert.",
    unexpected: "Spread over toasted sourdough, top with creamy Brie and finish with toasted pecans for the perfect sweet, savoury and festive bite.",
  },
];

export const playbookFor = (flavourId: string) => playbook.find((n) => n.id === flavourId);
