"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play } from "lucide-react";
import type { ProductVideo } from "@/data/product-media";

type Item = { kind: "photo" } | { kind: "texture"; src: string } | { kind: "video"; video: ProductVideo };

const tilts = ["-rotate-3", "rotate-2", "-rotate-2", "rotate-3"];
const tapes = ["#87d1cc", "#f283ae", "#bdd39e", "#ffdf7e"];

/** The product photo, with its texture close-up and videos pinned underneath as little polaroids. */
export default function ProductGallery({
  name,
  color,
  photo,
  thumb,
  tall,
  texture,
  videos = [],
}: {
  name: string;
  color: string;
  photo: ReactNode;
  thumb: ReactNode;
  tall: boolean;
  texture?: string;
  videos?: ProductVideo[];
}) {
  const items: Item[] = [
    { kind: "photo" },
    ...(texture ? [{ kind: "texture" as const, src: texture }] : []),
    ...videos.map((video) => ({ kind: "video" as const, video })),
  ];
  const [current, setCurrent] = useState(0);
  const item = items[current];
  const caption = (it: Item) => (it.kind === "photo" ? "the jar" : it.kind === "texture" ? "up close" : it.video.sound ? "recipe" : "The Texture");

  // On big screens the gallery stays pinned while the page scrolls. When it is taller than the window,
  // it pins higher up so the polaroids stay in view.
  const box = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(128);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setTop(Math.min(128, window.innerHeight - el.offsetHeight - 24));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <div ref={box} className="lg:sticky lg:self-start" style={{ top }}>
      <div className={`relative ${tall ? "aspect-[3/4]" : "aspect-square"} overflow-hidden rounded-sm`} style={{ background: color }}>
        {item.kind === "photo" && photo}
        {item.kind === "texture" && (
          <Image src={item.src} alt={`Close-up of ${name}`} fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
        )}
        {item.kind === "video" && (
          <video
            key={item.video.src}
            src={item.video.src}
            poster={item.video.poster}
            aria-label={`${item.video.label}, ${name}`}
            autoPlay
            muted={!item.video.sound}
            loop={!item.video.sound}
            controls={item.video.sound}
            playsInline
            preload="metadata"
            className={`absolute inset-0 h-full w-full ${item.video.sound ? "bg-ink object-contain" : "object-cover"}`}
          />
        )}
      </div>

      {items.length > 1 && (
        <ul className="mt-7 flex gap-4 px-1 md:gap-5" aria-label={`${name} photos and videos`}>
          {items.map((it, i) => {
            const on = i === current;
            const label = it.kind === "photo" ? "Photo" : it.kind === "texture" ? "Texture close-up" : it.video.label;
            return (
              <li key={i} className="min-w-0 max-w-[5.5rem] flex-1">
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={label}
                  aria-pressed={on}
                  className={`relative block w-full bg-white p-1.5 pb-1 shadow-paper transition-transform duration-300 ${
                    on ? "-translate-y-1 rotate-0" : `${tilts[i % tilts.length]} hover:rotate-0`
                  }`}
                >
                  {on && (
                    <span
                      aria-hidden
                      className="absolute -top-2.5 left-1/2 z-10 h-4 w-12 -translate-x-1/2 -rotate-3 opacity-85"
                      style={{ background: tapes[i % tapes.length] }}
                    />
                  )}
                  <span className="relative block aspect-[4/5] overflow-hidden" style={{ background: color }}>
                    {it.kind === "photo" && thumb}
                    {it.kind === "texture" && <Image src={it.src} alt="" fill sizes="88px" className="object-cover" />}
                    {it.kind === "video" && (
                      <>
                        <Image src={it.video.poster} alt="" fill sizes="88px" className="object-cover" />
                        <span aria-hidden className="absolute inset-0 grid place-items-center">
                          <span className="grid size-7 place-items-center rounded-full bg-card/90 text-green shadow-paper">
                            <Play className="size-3.5 translate-x-px fill-current" />
                          </span>
                        </span>
                      </>
                    )}
                  </span>
                  <span aria-hidden className={`hand block pt-1 text-center text-xl ${on ? "text-pink-deep" : "text-ink/70"}`}>
                    {caption(it)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
