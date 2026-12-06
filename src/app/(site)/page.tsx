import Link from "next/link";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import NewsletterForm from "@/components/site/NewsletterForm";
import { getCategories, getSettings, listDrops, listProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [s, featured, newest, all, drops, cats] = await Promise.all([
    getSettings(),
    listProducts({ published: true, featured: true, limit: 4 }),
    listProducts({ published: true, sort: "newest", limit: 4 }),
    listProducts({ published: true, limit: 1 }),
    listDrops({ published: true }),
    getCategories(),
  ]);
  const hasProducts = all.length > 0;
  const latestDrop = drops[0] ?? null;
  const marquee = `${s.brand_name} — AFTER DARK — ${s.category_label} — ${s.established} — `;

  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-14 pt-32 md:px-10 md:pb-20">
        {s.hero_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.hero_image} alt="" className="hero-img absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/40 to-transparent" />

        <div className="relative mx-auto w-full max-w-[1500px]">
          <p className="anim-up label text-bone/70" style={{ animationDelay: "0.3s" }}>
            {s.category_label} &nbsp;·&nbsp; {s.established}
          </p>
          <h1
            className="anim-up mt-6 max-w-5xl text-[clamp(2.4rem,7.5vw,6.5rem)] font-semibold uppercase leading-[0.95] tracking-[-0.01em]"
            style={{ animationDelay: "0.5s" }}
          >
            {s.hero_headline}
          </h1>
          <p className="anim-up mt-6 max-w-md text-sm leading-relaxed text-bone/75" style={{ animationDelay: "0.8s" }}>
            {s.hero_subtext}
          </p>
          <div className="anim-up mt-10 flex items-center gap-8" style={{ animationDelay: "1s" }}>
            <Link href="/shop" className="btn-primary">
              {s.hero_cta} <span aria-hidden>→</span>
            </Link>
            <Link href="/about" className="hidden text-[0.72rem] uppercase tracking-[0.28em] text-bone/70 underline-offset-8 hover:text-bone hover:underline sm:block">
              Our story
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 right-6 hidden h-16 w-px bg-bone/20 md:block md:right-10">
          <div className="scroll-line h-full w-full bg-bone" />
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-line py-4" aria-hidden>
        <div className="marquee-track flex w-max whitespace-nowrap text-[0.7rem] uppercase tracking-[0.5em] text-concrete">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="pr-6">
              {marquee.repeat(2)}
            </span>
          ))}
        </div>
      </div>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 py-24 md:px-10 md:py-32">
          <Reveal>
            <div className="mb-12 flex items-end justify-between">
              <div>
                <p className="label">Selected</p>
                <h2 className="mt-3 text-3xl font-semibold uppercase tracking-[0.12em] md:text-5xl">Featured</h2>
              </div>
              <Link href="/shop" className="text-[0.72rem] uppercase tracking-[0.28em] text-bone/70 underline-offset-8 hover:text-bone hover:underline">
                View all
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} currency={s.currency} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {!hasProducts && (
        <section className="mx-auto max-w-[1500px] px-5 py-32 text-center md:px-10">
          <Reveal>
            <p className="label">Collection</p>
            <h2 className="mt-4 text-3xl font-semibold uppercase tracking-[0.12em] md:text-5xl">The first drop is coming</h2>
            <p className="mx-auto mt-5 max-w-md text-sm text-concrete">
              Pieces are being finished after dark. Subscribe below to hear first.
            </p>
          </Reveal>
        </section>
      )}


      {/* LATEST DROP */}
      {latestDrop && (
        <section className="border-y border-line">
          <div className="mx-auto grid max-w-[1500px] md:grid-cols-2">
            <Link
              href={`/drops/${latestDrop.slug}`}
              className="group relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[680px]"
            >
              {latestDrop.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={latestDrop.coverImage}
                  alt={`${latestDrop.name} — ${latestDrop.subtitle}`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[2000ms] group-hover:scale-105"
                />
              ) : (
                <span className="absolute inset-0 bg-panel" />
              )}
              <span className="absolute inset-0 bg-ink/25" />
            </Link>
            <div className="flex flex-col justify-center px-6 py-20 md:px-16 lg:px-24">
              <Reveal>
                <p className="label">Current Drop · {latestDrop.name}</p>
                <h2 className="mt-5 text-3xl font-semibold uppercase leading-[1.05] tracking-[0.06em] md:text-5xl">
                  {latestDrop.subtitle || latestDrop.name}
                </h2>
                {latestDrop.description && (
                  <p className="mt-8 max-w-md text-[0.95rem] leading-[1.9] text-bone/75">{latestDrop.description}</p>
                )}
                {latestDrop.products.length > 0 && (
                  <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-[0.65rem] uppercase tracking-[0.2em] text-concrete">
                    {latestDrop.products.slice(0, 4).map((p) => (
                      <Link key={p.id} href={`/product/${p.slug}`} className="hover:text-bone">
                        {p.name}
                      </Link>
                    ))}
                  </div>
                )}
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link href={`/drops/${latestDrop.slug}`} className="btn-primary">
                    Enter the drop
                  </Link>
                  {drops.length > 1 && (
                    <Link href="/drops" className="btn-ghost">
                      All drops
                    </Link>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* STORY */}
      <section className="border-y border-line">
        <div className="mx-auto grid max-w-[1500px] md:grid-cols-2">
          <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[720px]">
            {s.story_preview_image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.story_preview_image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            )}
          </div>
          <div className="flex flex-col justify-center px-6 py-20 md:px-16 lg:px-24">
            <Reveal>
              <p className="label">The Concept</p>
              <h2 className="mt-5 text-3xl font-semibold uppercase leading-[1.05] tracking-[0.06em] md:text-5xl">
                {s.story_preview_title}
              </h2>
              <p className="mt-8 max-w-md text-[0.95rem] leading-[1.9] text-bone/75">{s.story_preview_text}</p>
              <Link href="/about" className="btn-ghost mt-10">
                Read the story
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      {newest.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 py-24 md:px-10 md:py-32">
          <Reveal>
            <div className="mb-12 flex items-end justify-between">
              <div>
                <p className="label">Just landed</p>
                <h2 className="mt-3 text-3xl font-semibold uppercase tracking-[0.12em] md:text-5xl">New Arrivals</h2>
              </div>
              <Link href="/shop?sort=newest" className="text-[0.72rem] uppercase tracking-[0.28em] text-bone/70 underline-offset-8 hover:text-bone hover:underline">
                Shop all
              </Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {newest.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <ProductCard product={p} currency={s.currency} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* EDITORIAL */}
      <section className="mx-auto grid max-w-[1500px] gap-4 px-5 pb-24 md:grid-cols-2 md:gap-6 md:px-10 md:pb-32">
        {[
          { img: s.editorial_image_1, cap: s.editorial_caption_1, offset: "" },
          { img: s.editorial_image_2, cap: s.editorial_caption_2, offset: "md:mt-24" },
        ].map((e, i) => (
          <Reveal key={i} delay={i * 120} className={e.offset}>
            <figure className="relative aspect-[3/4] overflow-hidden bg-panel">
              {e.img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.img} alt={e.cap} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[2000ms] hover:scale-105" />
              )}
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-6 text-[0.72rem] uppercase tracking-[0.3em]">
                {e.cap}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </section>


      {/* CATEGORIES */}
      {cats.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 pb-24 md:px-10 md:pb-32">
          <Reveal>
            <div className="mb-8 flex items-end justify-between border-t border-line pt-10">
              <div>
                <p className="label">Browse</p>
                <h2 className="mt-3 text-2xl font-semibold uppercase tracking-[0.12em] md:text-4xl">Categories</h2>
              </div>
              <Link href="/categories" className="text-[0.72rem] uppercase tracking-[0.28em] text-bone/70 underline-offset-8 hover:text-bone hover:underline">
                View all
              </Link>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <Link
                  key={c.id}
                  href={`/categories/${c.slug}`}
                  className="border border-line px-5 py-3 text-[0.68rem] uppercase tracking-[0.22em] text-bone/75 transition-colors hover:border-bone hover:text-bone"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* NEWSLETTER */}
      <section className="relative border-t border-line px-5 py-28 text-center md:px-10 md:py-36">
        <Reveal>
          <p className="label">Newsletter</p>
          <h2 className="mt-4 text-3xl font-semibold uppercase tracking-[0.14em] md:text-5xl">{s.newsletter_title}</h2>
          <p className="mx-auto mb-10 mt-5 max-w-md text-sm text-concrete">{s.newsletter_text}</p>
          <NewsletterForm />
        </Reveal>
      </section>
    </>
  );
}
