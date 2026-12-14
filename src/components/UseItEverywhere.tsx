import Image from "next/image";
import Link from "next/link";
import Cutout from "./Cutout";

// From "The Chef's Butter Playbook" (Butter pairing doc).
const notes = [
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
];

const uses = [
  { title: "Spread", text: "Toast, bagels, croissants, crackers.", art: "toast", r: "-rotate-6" },
  { title: "Melt", text: "Pasta, noodles, rice, corn, eggs.", art: "chilli", r: "rotate-6" },
  { title: "Finish", text: "Salmon, steak, chicken, roasted veg.", art: "basil", r: "-rotate-3" },
  { title: "Gift", text: "Butter boards, brunch boxes, press kits.", art: "postcard", r: "rotate-6" },
];

export default function UseItEverywhere() {
  return (
    <section id="use-everywhere" className="gingham">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12 py-16 md:py-24">
        <div className="sheet px-6 py-12 md:px-14 md:py-16">
          <h2 className="display text-center text-green text-5xl md:text-7xl">The Chef&rsquo;s Butter Playbook</h2>
          <p className="display mt-5 text-center text-2xl md:text-3xl text-pink-deep">Big flavors. Endless possibilities.</p>
          <p className="mx-auto mt-4 max-w-[52ch] text-center text-lg leading-snug">
            Chef-approved pairings, delicious little hacks and unexpected combinations to make every bite a little butter.
          </p>
          <p className="typed mt-4 text-center text-green">Spread it. Melt it. Toss it. Cook with it.</p>

          <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((n, i) => (
              <li
                key={n.id}
                className={`flex flex-col rounded-[4px] bg-paper p-6 shadow-[inset_0_0_0_1.5px_rgba(7,116,91,0.18)] ${
                  i === notes.length - 1 ? "md:col-span-2 lg:col-span-3" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <Link href={`/spreads/${n.id}`} className="shrink-0" aria-label={`Shop ${n.name}`}>
                    <Image
                      src={`/photos/${n.id}.webp`}
                      alt=""
                      width={72}
                      height={96}
                      sizes="72px"
                      className="h-24 w-[72px] rounded-[3px] object-cover"
                    />
                  </Link>
                  <div>
                    <p className="typed text-sm text-pink-deep">{String(i + 1).padStart(2, "0")}.</p>
                    <h3 className="display text-3xl text-green">
                      <Link href={`/spreads/${n.id}`} className="hover:underline">{n.name}</Link>
                    </h3>
                    <p className="mt-1 leading-snug">{n.tagline}</p>
                  </div>
                </div>

                <div className={i === notes.length - 1 ? "lg:grid lg:grid-cols-2 lg:gap-8" : ""}>
                  <div>
                    <p className="typed mt-5 text-sm uppercase tracking-wide text-green">Perfect pairings</p>
                    <ul className={`mt-2 list-disc space-y-1 pl-5 leading-snug ${i === notes.length - 1 ? "sm:columns-2 sm:gap-6" : ""}`}>
                      {n.pairings.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mt-5 leading-snug">
                      <span className="typed text-pink-deep">Chef&rsquo;s tip: </span>
                      {n.tip}
                    </p>
                    {n.unexpected && (
                      <p className="mt-4 leading-snug">
                        <span className="typed text-pink-deep">Unexpected pairing: </span>
                        {n.unexpected}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <ul className="mt-16 grid gap-y-12 gap-x-8 grid-cols-2 lg:grid-cols-4">
            {uses.map((u) => (
              <li key={u.title} className="text-center">
                <div className="grid h-36 md:h-44 place-items-center">
                  <Cutout name={`art/${u.art}`} className={`max-h-36 md:max-h-44 w-auto max-w-[85%] object-contain ${u.r}`} sizes="200px" />
                </div>
                <h3 className="display mt-5 text-4xl text-pink-deep">{u.title}</h3>
                <p className="mx-auto mt-2 max-w-[20ch] text-lg leading-snug">{u.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
