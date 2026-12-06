import type { Metadata } from "next";
import Link from "next/link";
import BackToShop from "@/components/site/BackToShop";
import Reveal from "@/components/site/Reveal";
import { getCategories, getCategoryCounts, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Categories",
  description: "Browse NØCHD by category — hoodies, t-shirts, pants and more.",
};

export default async function CategoriesPage() {
  const [s, cats, counts] = await Promise.all([getSettings(), getCategories(), getCategoryCounts()]);
  /* Categories without published pieces stay visible but are clearly marked —
     an edited catalogue never produces a broken or empty page. */
  const items = cats.map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }));
  const live = items.filter((c) => c.count > 0).length;

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <BackToShop />

      <div className="anim-up flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="label">The Archive</p>
          <h1 className="mt-3 text-4xl font-semibold uppercase tracking-[0.12em] md:text-7xl">Categories</h1>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-concrete">
          Every piece, filed by silhouette. {live > 0 ? `${live} ${live === 1 ? "range" : "ranges"} in stock now.` : "Ranges are being prepared."}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="py-32 text-center">
          <p className="text-xl uppercase tracking-[0.2em]">Categories are being prepared</p>
          <Link href="/shop" className="btn-ghost mt-8">Shop all pieces</Link>
        </div>
      ) : (
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 90}>
              <Link
                href={`/categories/${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden border border-line bg-panel sm:aspect-[3/4]"
              >
                {c.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.imageUrl}
                    alt={c.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-80 transition-all duration-[1400ms] ease-out group-hover:scale-105 group-hover:opacity-100"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="absolute inset-0 grid place-items-center text-[clamp(3rem,10vw,6rem)] font-semibold uppercase tracking-[0.18em] text-bone/[0.06] transition-transform duration-[1400ms] group-hover:scale-110"
                  >
                    {c.name.slice(0, 2)}
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-7">
                  <span>
                    <span className="block text-xl font-semibold uppercase tracking-[0.16em] md:text-2xl">{c.name}</span>
                    {c.description ? (
                      <span className="mt-2 block max-w-[22ch] text-[0.7rem] uppercase leading-relaxed tracking-[0.18em] text-bone/60">
                        {c.description}
                      </span>
                    ) : (
                      <span className="mt-2 block text-[0.62rem] uppercase tracking-[0.24em] text-concrete">
                        {c.count} {c.count === 1 ? "piece" : "pieces"}
                      </span>
                    )}
                  </span>
                  <span className="label shrink-0 text-bone/80 transition-transform duration-500 group-hover:-translate-y-1">
                    {c.count} →
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      )}

      <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-line pt-10 sm:flex-row sm:items-center">
        <p className="max-w-md text-sm leading-relaxed text-concrete">
          Looking for a specific drop edition? Releases are archived separately.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/drops" className="btn-ghost">Browse drops</Link>
          <Link href="/shop" className="btn-primary">Shop all</Link>
        </div>
      </div>
    </div>
  );
}
