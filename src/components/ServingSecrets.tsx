import { Plus } from "lucide-react";
import Cutout from "./Cutout";

const notes = [
  {
    question: "Why serve it at room temperature?",
    answer:
      "Straight from the fridge, butter is firm and its flavours stay quiet. Leave the jar out at room temperature (about 21°C) for 15-20 minutes and it softens enough to spread easily, and the flavours come through properly.",
  },
  {
    question: "How long do the artisanal spreads remain fresh?",
    answer:
      "We make every jar in small batches and add zero preservatives. Sealed jars stay fresh for up to 90 days refrigerated, or up to 6 months frozen. Once opened, we recommend enjoying within 3 weeks for peak sensory flavor.",
  },
  {
    question: "Is the butter sourced locally in the UAE?",
    answer:
      "Yes. We use locally sourced A2 butter from a UAE farm. For flavours we source local herbs, while specialty items like our saffron are imported directly from artisan growers in Iran.",
  },
  {
    question: "Do you offer plant-based or dairy-free spread options?",
    answer:
      "Our vegan butter will be launching soon.",
  },
  {
    question: "How are delivery temperature constraints managed during UAE shipping?",
    answer:
      "All orders are hand-batched, labeled, and packed inside custom insulated thermal bags with cold gel packs. Our express delivery courier vehicles are fully temperature-controlled, guaranteeing your jars arrive chilled and ready.",
  },
];

export default function ServingSecrets() {
  return (
    <section id="secrets" className="overflow-x-clip scroll-mt-32">
      <div className="relative mx-auto max-w-[1100px] px-4 md:px-12 pb-20 md:pb-32">
        <Cutout name="art/garlic" className="absolute -right-2 -top-12 z-10 w-28 md:w-40 h-auto rotate-12" sizes="160px" />
        <div className="ruled shadow-paper py-12 pl-11 md:pl-[92px] pr-5 md:pr-14">
          <h2 className="display text-green text-5xl md:text-7xl">Kitchen notes</h2>
          <div className="mt-8">
            {notes.map((n, i) => (
              <details key={n.question} name="notes" open={i === 0} className="group border-b-2 border-dashed border-ink/25 py-5">
                <summary className="flex list-none items-start justify-between gap-5 text-xl md:text-2xl font-semibold leading-snug hover:text-pink-deep [&::-webkit-details-marker]:hidden">
                  {n.question}
                  <Plus aria-hidden className="mt-1 size-6 shrink-0 text-pink-deep transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-[62ch] text-lg leading-relaxed">{n.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
