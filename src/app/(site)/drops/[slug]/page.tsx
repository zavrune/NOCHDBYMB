import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToShop from "@/components/site/BackToShop";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import { getDropBy, getSettings, listDrops } from "@/lib/data";
import { displayDropCopy, dropMetadataCopy } from "@/lib/store-copy";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const drop = await getDropBy("slug", slug);
  if (!drop || !drop.published) {
    return {
      title: { absolute: "Drop not found — 5HIFT" },
      description: "This 5HIFT release is unavailable.",
    };
  }

  const metadata = dropMetadataCopy(drop);

  return {
    title: { absolute: metadata.title },
    description: metadata.description,
    openGraph: {
      title: metadata.title,
      description: metadata.description,
      siteName: "5HIFT",
      type: "website",
      images: drop.coverImage ? [drop.coverImage] : undefined,
    },
  };
}

export default async function DropPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const storedDrop = await getDropBy("slug", slug);
  if (!storedDrop || !storedDrop.published) notFound();
  const drop = displayDropCopy(storedDrop);

  const [s, storedDrops] = await Promise.all([getSettings(), listDrops({ published: true })]);
  const all = storedDrops.map(displayDropCopy);
  const products = drop.products.filter((p) => p.published);
  const index = all.findIndex((d) => d.id === drop.id);
  const next = index >= 0 ? all[index + 1] ?? null : null;
  const prev = index > 0 ? all[index - 1] : null;

  return (
    <div>
      <BackToShop className="mx-auto max-w-[1500px] px-5 md:px-10" />

      {/* HERO */}
      <section className="relative flex min-h-[78svh] items-end overflow-hidden px-5 pb-12 pt-16 md:px-10 md:pb-16">
        {drop.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={drop.coverImage} alt={`${drop.name} — ${drop.subtitle}`} className="hero-img absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-panel" />
        )}
        <div className="absolute inset-0 bg-ink/60" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/50 to-transparent" />

        <div className="relative mx-auto w-full max-w-[1500px]">
          <nav className="label mb-8 flex flex-wrap items-center gap-3" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-bone">Home</Link>
            <span>/</span>
            <Link href="/drops" className="hover:text-bone">Drops</Link>
            <span>/</span>
            <span className="text-bone">{drop.name}</span>
          </nav>
          <p className="anim-up label text-bone/70">5HIFT Drop</p>
          <h1 className="anim-up mt-4 text-[clamp(2.4rem,8vw,6rem)] font-semibold uppercase leading-[0.95] tracking-[0.02em]" style={{ animationDelay: "0.15s" }}>
            {drop.subtitle || drop.name}
          </h1>
          {drop.description && (
            <p className="anim-up mt-7 max-w-lg text-sm leading-[1.9] text-bone/75" style={{ animationDelay: "0.35s" }}>
              {drop.description}
            </p>
          )}
          <div className="anim-up mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: "0.5s" }}>
            <Link href="/drops" className="btn-ghost">All drops</Link>
          </div>
        </div>
      </section>

      {/* PIECES */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 md:px-10 md:py-28">
        <Reveal>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
            <div>
              <p className="label">The Release</p>
              <h2 className="mt-3 text-3xl font-semibold uppercase tracking-[0.12em] md:text-5xl">
                {products.length} {products.length === 1 ? "Piece" : "Pieces"}
              </h2>
            </div>
            <Link href="/shop" className="text-[0.72rem] uppercase tracking-[0.28em] text-bone/70 underline-offset-8 hover:text-bone hover:underline">
              Shop all
            </Link>
          </div>
        </Reveal>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 80}>
                <ProductCard product={p} currency={s.currency} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-xl uppercase tracking-[0.2em]">Pieces are being added</p>
            <p className="mx-auto mt-4 max-w-sm text-sm text-concrete">
              This drop is live but its pieces are not published yet.
            </p>
            <Link href="/shop" className="btn-primary mt-8">Shop all pieces</Link>
          </div>
        )}
      </section>

      {/* PREV / NEXT + ESCAPE ROUTES */}
      <section className="border-t border-line px-5 py-12 md:px-10">
        <div className="mx-auto grid max-w-[1500px] gap-6 md:grid-cols-2">
          <div>
            {prev ? (
              <Link href={`/drops/${prev.slug}`} className="group block">
                <p className="label">← Previous drop</p>
                <p className="mt-2 text-lg font-semibold uppercase tracking-[0.14em] group-hover:text-bone/70">
                  {prev.name} · {prev.subtitle}
                </p>
              </Link>
            ) : (
              <p className="label">First drop in the archive</p>
            )}
          </div>
          <div className="md:text-right">
            {next ? (
              <Link href={`/drops/${next.slug}`} className="group block">
                <p className="label">Next drop →</p>
                <p className="mt-2 text-lg font-semibold uppercase tracking-[0.14em] group-hover:text-bone/70">
                  {next.name} · {next.subtitle}
                </p>
              </Link>
            ) : (
              <p className="label">Latest drop</p>
            )}
          </div>
        </div>
        <div className="mx-auto mt-12 flex max-w-[1500px] flex-wrap gap-3 border-t border-line pt-10">
          <Link href="/shop" className="btn-primary">Back to Shop</Link>
          <Link href="/drops" className="btn-ghost">All drops</Link>
          <Link href="/" className="btn-ghost">Homepage</Link>
        </div>
      </section>
    </div>
  );
}
