"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Settings } from "@/lib/content-defaults";
import { cleanPublicLabel, cleanStoreCopy } from "@/lib/store-copy";

export default function Footer({ s }: { s: Settings }) {
  const isHomePage = usePathname() === "/";
  const brandName = "5HIFT";
  const footerFallback = "Explore the 5HIFT catalogue.";
  const footerText = cleanStoreCopy(s.footer_text, footerFallback);
  const categoryLabel = cleanPublicLabel(s.category_label, "5HIFT");
  const established = cleanStoreCopy(s.established, "");
  const footerLabel = [categoryLabel, established].filter(Boolean).join(" · ");
  const footerCopyright = cleanStoreCopy(s.footer_copyright, "© 5HIFT. All rights reserved.");
  const socials = [
    { label: "Instagram", href: s.instagram_url },
    { label: "TikTok", href: s.tiktok_url },
    { label: "Facebook", href: s.facebook_url },
  ].filter((x) => x.href);

  return (
    <footer className="border-t border-line px-5 pb-10 pt-20 md:px-10">
      <div className="mx-auto grid max-w-[1500px] gap-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={`${brandName} — home`} className="inline-block text-3xl font-semibold tracking-[0.35em] md:text-4xl">
            {brandName}
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-concrete">{footerText}</p>
          <p className="label mt-8">{footerLabel}</p>
          {!isHomePage && (
            <p className="mt-6 max-w-xs text-[0.68rem] uppercase leading-relaxed tracking-[0.22em] text-bone/50">
              Explore products and place orders directly through 5HIFT.
            </p>
          )}
        </div>
        <div>
          <p className="label mb-6">Navigate</p>
          <ul className="space-y-3 text-sm uppercase tracking-[0.2em]">
            {[
              { href: "/shop", label: "Shop" },
              { href: "/categories", label: "Categories" },
              { href: "/drops", label: "Drops" },
              { href: "/about", label: "About" },
              { href: "/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-bone/80 hover:text-bone">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label mb-6">Follow</p>
          {socials.length ? (
            <ul className="space-y-3 text-sm uppercase tracking-[0.2em]">
              {socials.map((x) => (
                <li key={x.label}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer" className="text-bone/80 hover:text-bone">
                    {x.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-concrete">Follow for store updates.</p>
          )}
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-[1500px] flex-col gap-3 border-t border-line pt-8 text-[0.65rem] uppercase tracking-[0.2em] text-concrete md:flex-row md:justify-between">
        <p>{footerCopyright}</p>
        <p>Direct orders · Delivery across all of Algeria</p>
      </div>
    </footer>
  );
}
