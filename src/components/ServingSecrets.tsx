import { Plus } from "lucide-react";
import Cutout from "./Cutout";
import { homeFaqs } from "@/data/seo";

// Same questions and answers as the FAQ data on the homepage (src/data/seo.ts).
const notes = homeFaqs.map((f) => ({ question: f.q, answer: f.a }));

export default function ServingSecrets() {
  return (
    <section id="secrets" className="overflow-x-clip scroll-mt-32">
      <div className="relative mx-auto max-w-[1100px] px-4 md:px-12 pb-20 md:pb-32">
        <Cutout name="art/garlic" className="absolute -right-2 -top-12 z-10 w-28 md:w-40 h-auto rotate-12" sizes="160px" />
        <div className="ruled shadow-paper py-12 pl-11 md:pl-[92px] pr-5 md:pr-14">
          <h2 className="display text-green text-5xl md:text-7xl">
            Kitchen notes<span className="sr-only">: frequently asked questions</span>
          </h2>
          <div className="mt-8">
            {notes.map((n, i) => (
              <details key={n.question} name="notes" open={i === 0} className="group border-b-2 border-dashed border-ink/25 py-5">
                <summary className="flex list-none items-start justify-between gap-5 text-xl md:text-2xl font-semibold leading-snug hover:text-pink-deep [&::-webkit-details-marker]:hidden">
                  <h3>{n.question}</h3>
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
