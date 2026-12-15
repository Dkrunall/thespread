import { Lock, MapPin, Snowflake } from "lucide-react";

const items = [
  { Icon: Snowflake, text: "Chilled delivery" },
  { Icon: MapPin, text: "Made in Dubai" },
  { Icon: Lock, text: "Secure checkout by Shopify" },
];

/** Three quick reassurances right under Add to basket. */
export default function TrustStrip() {
  return (
    <ul aria-label="Why order from us" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm text-ink/80">
      {items.map(({ Icon, text }) => (
        <li key={text} className="flex items-center gap-1.5">
          <Icon className="size-4 text-green" aria-hidden strokeWidth={1.8} />
          {text}
        </li>
      ))}
    </ul>
  );
}
