import type { Metadata } from "next";
import Link from "next/link";
import BackToShop from "@/components/site/BackToShop";
import Reveal from "@/components/site/Reveal";
import { getSettings, listDrops } from "@/lib/data";
import { displayDropCopy } from "@/lib/store-copy";

export const dynamic = "force-dynamic";
const pageTitle = "DROPS — 5HIFT";
const pageDescription = "Explore 5HIFT releases and the pieces associated with each drop.";
export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    siteName: "5HIFT",
    type: "website",
  },
};

export default async function DropsPage() {
  const [s, drops] = await Promise.all([getSettings(), listDrops({ published: true })]);
  const publicDrops = drops.map(displayDropCopy);

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <BackToShop />

      <div className="anim-up flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="label">5HIFT Releases</p>
          <h1 className="mt-3 text-4xl font-semibold uppercase tracking-[0.12em] md:text-7xl">Drops</h1>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-concrete">
          Browse releases and the pieces associated with each drop.
        </p>
      </div>

      {publicDrops.length === 0 ? (
        <div className="py-32 text-center">
          <p className="text-xl uppercase tracking-[0.2em]">No published drops</p>
          <p className="mx-auto mt-4 max-w-sm text-sm text-concrete">
            Explore products in the shop while you browse the release archive.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-primary">Shop everything</Link>
            <Link href="/categories" className="btn-ghost">Browse categories</Link>
          </div>
        </div>
      ) : (
        <div className="mt-14 space-y-4">
          {publicDrops.map((d, i) => (
            <Reveal key={d.id} delay={i * 60}>
              <Link
                href={`/drops/${d.slug}`}
                className="group grid overflow-hidden border border-line bg-panel md:grid-cols-[1.05fr_1fr]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-ink md:aspect-auto md:min-h-[380px]">
                  {d.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={d.coverImage}
                      alt={`${d.name} — ${d.subtitle}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-85 transition-all duration-[1600ms] ease-out group-hover:scale-105 group-hover:opacity-100"
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-[clamp(2rem,6vw,4rem)] font-semibold uppercase tracking-[0.2em] text-bone/10">
                      {d.name}
                    </span>
                  )}
                  <span className="absolute left-5 top-5 border border-bone/40 bg-ink/70 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.25em] backdrop-blur">
                    {d.products.length} {d.products.length === 1 ? "piece" : "pieces"}
                  </span>
                </div>
                <div className="flex flex-col justify-between gap-8 p-7 md:p-12">
                  <div>
                    <p className="label">{d.name}</p>
                    <h2 className="mt-4 text-3xl font-semibold uppercase leading-tight tracking-[0.08em] md:text-5xl">
                      {d.subtitle || d.name}
                    </h2>
                    {d.description && (
                      <p className="mt-6 line-clamp-3 max-w-md text-sm leading-[1.9] text-bone/70">{d.description}</p>
                    )}
                    {d.products.length > 0 && (
                      <p className="mt-6 flex flex-wrap gap-x-3 gap-y-1 text-[0.65rem] uppercase tracking-[0.18em] text-concrete">
                        {d.products.slice(0, 4).map((p) => (
                          <span key={p.id}>{p.name}</span>
                        ))}
                        {d.products.length > 4 && <span>+{d.products.length - 4}</span>}
                      </p>
                    )}
                  </div>
                  <span className="label text-bone transition-transform duration-500 group-hover:translate-x-2">
                    Enter drop →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}

      <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-line pt-10 sm:flex-row sm:items-center">
        <p className="max-w-md text-sm leading-relaxed text-concrete">
          Browse products in the shop.
        </p>
        <Link href="/shop" className="btn-primary">Shop all</Link>
      </div>
    </div>
  );
}
