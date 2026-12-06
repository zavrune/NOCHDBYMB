import type { Metadata } from "next";
import Link from "next/link";
import BackToShop from "@/components/site/BackToShop";
import Reveal from "@/components/site/Reveal";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const s = await getSettings();
  const paragraphs = s.about_story
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const mid = Math.ceil(paragraphs.length / 2);
  const firstHalf = paragraphs.slice(0, mid);
  const secondHalf = paragraphs.slice(mid);

  return (
    <div>
      <BackToShop className="mx-auto max-w-[1500px] px-5 md:px-10" />

      <section className="relative flex min-h-[85svh] items-end overflow-hidden px-5 pb-16 pt-40 md:px-10 md:pb-24">
        {s.about_image_1 && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.about_image_1} alt="" className="hero-img absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-ink/60" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink to-transparent" />
        <div className="relative mx-auto w-full max-w-[1500px]">
          <p className="anim-up label text-bone/70">The Story · {s.established}</p>
          <h1 className="anim-up mt-5 max-w-4xl text-[clamp(2.2rem,6.5vw,5.5rem)] font-semibold uppercase leading-[0.98]" style={{ animationDelay: "0.2s" }}>
            {s.about_title}
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-24 md:py-36">
        <Reveal>
          <p className="text-xl leading-[1.6] md:text-3xl md:leading-[1.5]">{s.about_intro}</p>
        </Reveal>
        <div className="mt-16 space-y-8">
          {firstHalf.map((p, i) => (
            <Reveal key={i} delay={i * 60}>
              <p className="text-[0.98rem] leading-[2] text-bone/75">{p}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {s.about_image_2 && (
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] max-h-[900px] w-full max-w-[1500px] overflow-hidden px-0 md:aspect-[16/9] md:px-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.about_image_2} alt="" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </Reveal>
      )}

      {secondHalf.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-8 px-6 py-24 md:py-36">
          {secondHalf.map((p, i) => (
            <Reveal key={i} delay={i * 60}>
              <p className="text-[0.98rem] leading-[2] text-bone/75">{p}</p>
            </Reveal>
          ))}
        </section>
      )}

      <section className="border-t border-line px-6 py-28 text-center md:py-40">
        <Reveal>
          <p className="mx-auto max-w-4xl text-2xl font-semibold uppercase leading-[1.15] tracking-[0.1em] md:text-5xl">
            {s.about_closing}
          </p>
          <Link href="/shop" className="btn-primary mt-12">
            Shop the collection
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
