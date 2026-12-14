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

// Paper look for each note: page tint, tape colour and tilt.
const paper = [
  { note: "#fffbec", tape: "#f283ae", tilt: "-rotate-1" },
  { note: "#eaf6f2", tape: "#ffdf7e", tilt: "rotate-1 lg:translate-y-6" },
  { note: "#fdeef3", tape: "#87d1cc", tilt: "-rotate-[0.6deg]" },
  { note: "#f3f7e6", tape: "#f283ae", tilt: "rotate-[0.6deg]" },
  { note: "#fff6dc", tape: "#bdd39e", tilt: "-rotate-1 lg:translate-y-6" },
  { note: "#fdeef3", tape: "#ffdf7e", tilt: "rotate-1" },
  { note: "#fffbec", tape: "#87d1cc", tilt: "-rotate-[0.4deg]" },
];

export default function UseItEverywhere() {
  const last = notes.length - 1;
  return (
    <section id="use-everywhere" className="gingham overflow-x-clip">
      <div className="mx-auto max-w-[1400px] px-5 md:px-12 py-16 md:py-24">
        <header className="sheet relative mx-auto max-w-3xl -rotate-1 px-6 py-10 text-center md:px-12">
          <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 opacity-80 bg-aqua" />
          <h2 className="display text-green text-5xl md:text-7xl">The Chef&rsquo;s Butter Playbook</h2>
          <p className="hand mt-4 text-4xl md:text-5xl text-pink-deep">Big flavors. Endless possibilities.</p>
          <p className="mx-auto mt-4 max-w-[52ch] text-lg leading-snug">
            Chef-approved pairings, delicious little hacks and unexpected combinations to make every bite a little butter.
          </p>
          <p className="typed mt-4 text-green">Spread it. Melt it. Toss it. Cook with it.</p>
        </header>

        <ol className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3 lg:pb-6">
          {notes.map((n, i) => {
            const look = paper[i % paper.length];
            const wide = i === last;
            return (
              <li
                key={n.id}
                style={{ ["--note" as string]: look.note }}
                className={`note relative flex flex-col px-6 pb-7 pt-8 transition-transform duration-300 hover:rotate-0 ${look.tilt} ${
                  wide ? "md:col-span-2 lg:col-span-3 lg:mx-auto lg:max-w-5xl lg:translate-y-0" : ""
                }`}
              >
                <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 opacity-80" style={{ background: look.tape }} />

                <div className="flex items-start justify-between gap-4 border-b-2 border-pink pb-3">
                  <div>
                    <span className="hand text-4xl text-pink-deep">{String(i + 1).padStart(2, "0")}.</span>
                    <h3 className="display text-3xl md:text-4xl text-green">
                      <Link href={`/spreads/${n.id}`} className="hover:underline">{n.name}</Link>
                    </h3>
                    <p className="mt-1 italic leading-snug">{n.tagline}</p>
                  </div>
                  <Link
                    href={`/spreads/${n.id}`}
                    aria-label={`Shop ${n.name}`}
                    className={`relative shrink-0 bg-white p-1.5 pb-4 shadow-[var(--shadow-paper)] transition-transform hover:rotate-0 ${i % 2 ? "-rotate-6" : "rotate-6"}`}
                  >
                    <span aria-hidden className="absolute -top-1.5 left-1/2 z-10 size-3 -translate-x-1/2 rounded-full bg-pink-deep shadow" />
                    <Image src={`/photos/${n.id}.webp`} alt="" width={72} height={96} sizes="72px" className="h-24 w-[72px] object-cover" />
                  </Link>
                </div>

                <div className={wide ? "lg:grid lg:grid-cols-2 lg:gap-10" : "flex flex-1 flex-col"}>
                  <div>
                    <p className="typed mt-5 text-sm uppercase tracking-wide text-green">Perfect pairings</p>
                    <ul className={`mt-2 space-y-1 leading-[28px] ${wide ? "sm:columns-2 sm:gap-6" : ""}`}>
                      {n.pairings.map((p) => (
                        <li key={p} className="flex gap-2 break-inside-avoid">
                          <span aria-hidden className="text-pink-deep">&#10003;</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={wide ? "" : "mt-auto"}>
                    <p className="mt-6 rotate-1 bg-butter/80 p-4 leading-snug shadow-[var(--shadow-paper)]">
                      <span className="hand block text-3xl text-pink-deep">Chef&rsquo;s tip</span>
                      {n.tip}
                    </p>
                    {n.unexpected && (
                      <p className="mt-5 -rotate-1 bg-pink/40 p-4 leading-snug shadow-[var(--shadow-paper)]">
                        <span className="hand block text-3xl text-pink-deep">Unexpected pairing</span>
                        {n.unexpected}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="sheet mt-16 px-6 py-12 md:px-14 md:py-14">
          <ul className="grid gap-y-12 gap-x-8 grid-cols-2 lg:grid-cols-4">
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
