import { Star } from "lucide-react";

/** Five stars filled to `value` (0–5, halves allowed). Decorative; pass a label for screen readers. */
export default function Stars({ value, className = "size-5", label }: { value: number; className?: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-pink-deep" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <span key={n} className="relative inline-block">
            <Star className={`${className} text-pink-deep/30`} strokeWidth={1.6} />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={`${className} fill-current`} strokeWidth={1.6} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
