"use client";

import { useState } from "react";
import { formatMoney } from "@/lib/format";
import type { PublicWilaya } from "@/lib/data";
import OrderModal from "./OrderModal";

export type ViewProduct = {
  id: number;
  name: string;
  price: number;
  description: string;
  details: string;
  care: string;
  category: string | null;
  images: string[];
  sizes: { size: string; stock: number }[];
};

function Lines({ text }: { text: string }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return <p className="text-concrete">—</p>;
  return (
    <ul className="space-y-2">
      {lines.map((l, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-[0.7em] h-px w-3 shrink-0 bg-concrete" />
          <span>{l}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ProductView({
  product,
  wilayas,
  currency,
  storeOpen,
}: {
  product: ViewProduct;
  wilayas: PublicWilaya[];
  currency: string;
  storeOpen: boolean;
}) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);

  const totalStock = product.sizes.reduce((a, s) => a + s.stock, 0);
  const soldOut = totalStock === 0;
  const selected = product.sizes.find((s) => s.size === size);
  const images = product.images;

  const stockLabel = soldOut
    ? { text: "Sold out", cls: "text-danger" }
    : selected
      ? selected.stock <= 3
        ? { text: `Only ${selected.stock} left in ${selected.size}`, cls: "text-bone" }
        : { text: `In stock · ${selected.size}`, cls: "text-bone" }
      : { text: "In stock — select your size", cls: "text-concrete" };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      {/* Gallery */}
      <div className="grid gap-3 md:grid-cols-[84px_1fr]">
        <div className="order-2 flex gap-3 overflow-x-auto md:order-1 md:flex-col">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden border transition-colors md:w-full ${
                i === active ? "border-bone" : "border-line opacity-60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <div className="relative order-1 aspect-[4/5] overflow-hidden bg-panel md:order-2">
          {images.length ? (
            images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src + i}
                src={src}
                alt={`${product.name} — view ${i + 1}`}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              />
            ))
          ) : (
            <div className="absolute inset-0 grid place-items-center text-xs uppercase tracking-[0.3em] text-concrete">No image</div>
          )}
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => setActive((active - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center bg-ink/60 backdrop-blur transition hover:bg-ink"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => setActive((active + 1) % images.length)}
                className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center bg-ink/60 backdrop-blur transition hover:bg-ink"
              >
                →
              </button>
            </>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="lg:sticky lg:top-32 lg:self-start">
        {product.category && <p className="label">{product.category}</p>}
        <h1 className="mt-3 text-3xl font-semibold uppercase leading-tight tracking-[0.1em] md:text-4xl">{product.name}</h1>
        <p className="mt-5 text-2xl tracking-[0.06em]">{formatMoney(product.price, currency)}</p>

        {product.description && (
          <p className="mt-8 whitespace-pre-line text-[0.92rem] leading-[1.9] text-bone/75">{product.description}</p>
        )}

        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <p className="label">Size</p>
            <p className={`text-[0.7rem] uppercase tracking-[0.15em] ${stockLabel.cls}`}>{stockLabel.text}</p>
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
            {product.sizes.map((s) => {
              const out = s.stock <= 0;
              const sel = s.size === size;
              return (
                <button
                  key={s.size}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={out}
                  onClick={() => {
                    setSize(s.size);
                    setHint(false);
                  }}
                  className={`min-w-14 border px-4 py-3.5 text-xs uppercase tracking-[0.18em] transition-colors ${
                    sel
                      ? "border-bone bg-bone text-ink"
                      : out
                        ? "cursor-not-allowed border-line text-concrete/40 line-through"
                        : "border-line hover:border-bone"
                  }`}
                >
                  {s.size}
                </button>
              );
            })}
          </div>
          {hint && !size && <p className="mt-3 text-xs text-danger">Please select a size to continue.</p>}
        </div>

        <button
          type="button"
          disabled={soldOut || !storeOpen}
          onClick={() => {
            if (!size) setHint(true);
            setOpen(true);
          }}
          className="btn-primary mt-8 w-full py-5 text-sm"
        >
          {soldOut ? "Sold out" : !storeOpen ? "Orders closed" : "Order now"}
        </button>
        {!storeOpen && <p className="mt-3 text-xs text-concrete">The store is temporarily not taking orders.</p>}
        {!soldOut && storeOpen && (
          <p className="mt-4 text-center text-[0.65rem] uppercase tracking-[0.2em] text-concrete">
            Direct order · No account · Delivered to your wilaya
          </p>
        )}

        <div className="mt-12 divide-y divide-line border-y border-line">
          {[
            { title: "Product details", body: product.details },
            { title: "Care instructions", body: product.care },
          ].map((a) => (
            <details key={a.title} className="group py-5" open={a.title === "Product details"}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-[0.72rem] uppercase tracking-[0.25em]">
                {a.title}
                <span className="text-lg leading-none transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <div className="mt-5 text-sm leading-relaxed text-bone/75">
                <Lines text={a.body} />
              </div>
            </details>
          ))}
        </div>
      </div>

      {open && (
        <OrderModal
          product={{ id: product.id, name: product.name, price: product.price, image: images[0] ?? null }}
          sizes={product.sizes}
          initialSize={size}
          wilayas={wilayas}
          currency={currency}
          onClose={() => setOpen(false)}
          onSizeChange={setSize}
        />
      )}
    </div>
  );
}
