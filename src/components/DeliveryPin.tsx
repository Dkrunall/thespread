"use client";

import { useEffect, useRef, useState } from "react";
import { Crosshair, MapPin } from "lucide-react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useCart } from "@/context/CartContext";

type Pin = { lat: number; lng: number };

/** Downtown Dubai, where the map opens when there is no pin yet. */
const DUBAI: Pin = { lat: 25.1972, lng: 55.2744 };

const PIN_HTML = `<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
  <path d="M12 23s-8-7.6-8-13.5A8 8 0 0 1 20 9.5C20 15.4 12 23 12 23Z" fill="#E4577C" stroke="#12332A" stroke-width="1.5"/>
  <circle cx="12" cy="9.5" r="3" fill="#FFF8E5" stroke="#12332A" stroke-width="1.5"/>
</svg>`;

/**
 * Optional map pin for the delivery address. Shopify's checkout (Basic plan) can't
 * show a map, so the pin is saved on the cart and arrives on the order under
 * "Additional details" as a Google Maps link for the rider.
 */
export default function DeliveryPin() {
  const { shopifyCart, savePin } = useCart();
  const saved = shopifyCart?.pin ?? null;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Pin | null>(null);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<Marker | null>(null);

  // Leaflet only loads once the shopper opens the map.
  useEffect(() => {
    if (!open || !box.current || map.current) return;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !box.current) return;
      const start = saved ?? DUBAI;
      const m = L.map(box.current, { scrollWheelZoom: false, zoomControl: true }).setView([start.lat, start.lng], saved ? 17 : 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(m);
      const icon = L.divIcon({ html: PIN_HTML, className: "", iconSize: [40, 40], iconAnchor: [20, 38] });
      const place = (p: Pin) => {
        setDraft(p);
        setStatus(null);
        if (marker.current) marker.current.setLatLng([p.lat, p.lng]);
        else {
          marker.current = L.marker([p.lat, p.lng], { icon, draggable: true, keyboard: true, title: "Your delivery pin" })
            .addTo(m)
            .on("dragend", (e) => {
              const ll = (e.target as Marker).getLatLng();
              setDraft({ lat: ll.lat, lng: ll.lng });
              setStatus(null);
            });
        }
      };
      if (saved) place(saved);
      m.on("click", (e) => place({ lat: e.latlng.lat, lng: e.latlng.lng }));
      map.current = m;
      (box.current as HTMLDivElement & { place?: (p: Pin) => void }).place = place;
    })();
    return () => {
      cancelled = true;
    };
  }, [open, saved]);

  // Tidy up Leaflet when the panel closes or the page changes.
  useEffect(() => {
    if (open) return;
    map.current?.remove();
    map.current = null;
    marker.current = null;
  }, [open]);
  useEffect(() => () => void map.current?.remove(), []);

  const placeAt = (p: Pin, zoom = 17) => {
    (box.current as (HTMLDivElement & { place?: (p: Pin) => void }) | null)?.place?.(p);
    map.current?.setView([p.lat, p.lng], zoom);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setStatus({ tone: "error", text: "Your browser can't share its location. Tap the map instead." });
      return;
    }
    setStatus({ tone: "ok", text: "Finding you…" });
    navigator.geolocation.getCurrentPosition(
      (pos) => placeAt({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setStatus({ tone: "error", text: "We couldn't get your location. Tap the map where we should deliver." }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    const ok = await savePin(draft);
    setBusy(false);
    if (ok) {
      setStatus(null);
      setOpen(false);
    } else setStatus({ tone: "error", text: "That pin couldn't be saved. Please pin a spot in the UAE and try again." });
  };

  const remove = async () => {
    setBusy(true);
    await savePin(null);
    setBusy(false);
    setDraft(null);
  };

  if (!shopifyCart) return null;

  return (
    <section aria-labelledby="pin-title" className="sheet mt-8 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <MapPin className="mt-1 size-6 shrink-0 text-pink-deep" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 id="pin-title" className="typed text-lg">
            {saved ? "Delivery pin saved" : "Help our rider find you"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed">
            {saved
              ? "We'll send this spot to the rider with your order. You'll still enter your address at checkout."
              : "Optional: drop a pin on your building so the rider goes straight to the right door."}
          </p>
          {!open && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn btn-line" onClick={() => setOpen(true)} disabled={busy}>
                {saved ? "Move pin" : "Drop a pin"}
              </button>
              {saved && (
                <button type="button" className="font-mono text-sm underline underline-offset-4 px-2 py-2 hover:text-pink-deep" onClick={remove} disabled={busy}>
                  Remove pin
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-5">
          <div ref={box} className="relative isolate z-0 h-72 md:h-80 w-full overflow-hidden rounded-sm border-2 border-ink/20" aria-label="Map: tap where we should deliver" />
          <p className="mt-2 font-mono text-sm">{draft ? "Drag the pin to fine-tune it." : "Tap the map where we should deliver, or use your location."}</p>
          {status && (
            <p role={status.tone === "error" ? "alert" : "status"} className={`mt-2 font-mono text-sm ${status.tone === "error" ? "text-pink-deep" : "text-green"}`}>
              {status.text}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-line" onClick={locate}>
              <Crosshair className="size-4" aria-hidden /> Use my location
            </button>
            <button type="button" className="btn" onClick={save} disabled={!draft || busy}>
              {busy ? "Saving…" : "Save pin"}
            </button>
            <button type="button" className="font-mono text-sm underline underline-offset-4 px-2 py-2 hover:text-pink-deep" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
