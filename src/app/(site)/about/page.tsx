import type { Metadata } from "next";
import Link from "next/link";
import BackToShop from "@/components/site/BackToShop";
import Reveal from "@/components/site/Reveal";
import { SETTING_DEFAULTS } from "@/lib/content-defaults";
import { getSettings } from "@/lib/data";
import { cleanStoreCopy } from "@/lib/store-copy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "ABOUT 5HIFT" },
  description: "Browse products and place orders directly through the 5HIFT storefront.",
};

export default async function AboutPage() {
  const s = await getSettings();
  const title = cleanStoreCopy(s.about_title, SETTING_DEFAULTS.about_title);
  const intro = cleanStoreCopy(s.about_intro, SETTING_DEFAULTS.about_intro);
  const story = cleanStoreCopy(s.about_story, SETTING_DEFAULTS.about_story);
  const closing = cleanStoreCopy(s.about_closing, SETTING_DEFAULTS.about_closing);
  const paragraphs = story
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const image1 = s.about_image_1.trim();
  const image2 = s.about_image_2.trim();

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-28 md:px-10">
      <BackToShop />

      <section className="border-b border-line pb-16 md:pb-24">
        <p className="label">5HIFT</p>
        <h1 className="mt-5 max-w-4xl text-[clamp(2.8rem,7vw,6.25rem)] font-semibold uppercase leading-[0.94] tracking-[-0.055em]">
          {title}
        </h1>

        <div className="mt-8 grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <p className="max-w-2xl text-lg leading-[1.8]">{intro}</p>
          <p className="max-w-xl text-sm leading-[1.9] text-concrete md:text-base">
            Review product details, sizing and delivery options before ordering.
          </p>
        </div>

        <Link href="/shop" className="btn-primary mt-9">
          Browse products
        </Link>

        {image1 && (
          <div className="relative mt-12 aspect-[4/3] max-h-[680px] overflow-hidden bg-panel md:aspect-[16/7]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image1} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}
      </section>

      <section className="mx-auto max-w-3xl py-20 md:py-28">
        <Reveal>
          <div className="space-y-7">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-[0.98rem] leading-[2] text-bone/75">
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      {image2 && (
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] max-h-[900px] w-full max-w-[1500px] overflow-hidden bg-panel md:aspect-[16/9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image2} alt="" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </Reveal>
      )}

      <section className="border-t border-line px-6 py-20 text-center md:py-28">
        <Reveal>
          <p className="mx-auto max-w-4xl text-2xl font-semibold uppercase leading-[1.15] tracking-[0.1em] md:text-5xl">
            {closing}
          </p>
          <Link href="/shop" className="btn-primary mt-10">
            Browse products
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
