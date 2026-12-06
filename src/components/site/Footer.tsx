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
          <p className="text-3xl font-semibold tracking-[0.35em] md:text-4xl">{s.brand_name}</p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-concrete">{s.footer_text}</p>
          <p className="label mt-8">{s.category_label} · {s.established}</p>
        </div>
        <div>
          <p className="label mb-6">Navigate</p>
          <ul className="space-y-3 text-sm uppercase tracking-[0.2em]">
            <li><Link href="/shop" className="text-bone/80 hover:text-bone">Shop</Link></li>
            <li><Link href="/about" className="text-bone/80 hover:text-bone">About</Link></li>
            <li><Link href="/contact" className="text-bone/80 hover:text-bone">Contact</Link></li>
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
