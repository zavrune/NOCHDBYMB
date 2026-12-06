import Link from "next/link";
import type { Settings } from "@/lib/content-defaults";

export default function Footer({ s }: { s: Settings }) {
  const socials = [
    { label: "Instagram", href: s.instagram_url },
    { label: "TikTok", href: s.tiktok_url },
    { label: "Facebook", href: s.facebook_url },
  ].filter((x) => x.href);

  return (
    <footer className="border-t border-line px-5 pb-10 pt-20 md:px-10">
      <div className="mx-auto grid max-w-[1500px] gap-14 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label={`${s.brand_name} — home`} className="inline-block text-3xl font-semibold tracking-[0.35em] md:text-4xl">
            {s.brand_name}
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-concrete">{s.footer_text}</p>
          <p className="label mt-8">{s.category_label} · {s.established}</p>
          <p className="mt-6 max-w-xs text-[0.68rem] uppercase leading-relaxed tracking-[0.22em] text-bone/50">
            Some parts of us only exist after dark.
          </p>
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
            <p className="text-sm text-concrete">After dark.</p>
          )}
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-[1500px] flex-col gap-3 border-t border-line pt-8 text-[0.65rem] uppercase tracking-[0.2em] text-concrete md:flex-row md:justify-between">
        <p>{s.footer_copyright}</p>
        <p>Direct orders · Delivery across all of Algeria</p>
      </div>
    </footer>
  );
}
