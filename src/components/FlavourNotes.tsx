import { playbookFor } from "@/data/playbook";

/** The chef's pairings, tip and unexpected pairing for one flavour, as a pinned paper note. */
export default function FlavourNotes({ flavourId }: { flavourId: string }) {
  const n = playbookFor(flavourId);
  if (!n) return null;
  return (
    <section aria-label={`How to use ${n.name}`} className="note relative mt-12 -rotate-[0.6deg] px-6 pb-7 pt-8 md:px-8">
      <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 -rotate-2 bg-pink opacity-80" />
      <div className="border-b-2 border-pink pb-3">
        <p className="hand text-3xl text-pink-deep">The Chef&rsquo;s Butter Playbook</p>
        <h2 className="display text-3xl md:text-4xl text-green">How to use it</h2>
        <p className="mt-1 italic leading-snug">{n.tagline}</p>
      </div>
      <p className="typed mt-5 text-sm uppercase tracking-wide text-green">Perfect pairings</p>
      <ul className="mt-2 space-y-1 leading-[28px] sm:columns-2 sm:gap-6">
        {n.pairings.map((p) => (
          <li key={p} className="flex gap-2 break-inside-avoid">
            <span aria-hidden className="text-pink-deep">&#10003;</span>
            {p}
          </li>
        ))}
      </ul>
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
    </section>
  );
}
