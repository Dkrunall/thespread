import { CandyOff, ChefHat, CookingPot, FlaskConicalOff, HeartHandshake, Leaf, MapPin, Milk, Sprout, Vegan, type LucideIcon } from "lucide-react";
import { badgesFor } from "@/data/trust";

const icons: Record<string, LucideIcon> = { Milk, MapPin, Leaf, CandyOff, CookingPot, FlaskConicalOff, HeartHandshake, ChefHat, Sprout, Vegan };

/** Grid of trust icons for one flavour. */
export default function TrustBadges({ flavourId }: { flavourId: string }) {
  const badges = badgesFor(flavourId);
  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-7 border-y-2 border-dashed border-ink/20 py-8 text-center sm:grid-cols-3">
      {badges.map((b) => {
        const Icon = icons[b.icon];
        return (
          <li key={b.title} className="flex flex-col items-center">
            <span className="grid size-14 place-items-center rounded-full bg-card text-green shadow-paper">
              <Icon className="size-7" strokeWidth={1.6} aria-hidden />
            </span>
            <p className="typed mt-3 leading-tight">{b.title}</p>
            <p className="mt-1 text-sm leading-snug text-ink/70">{b.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
