import type { Metadata } from "next";
import BackToShop from "@/components/site/BackToShop";
import Reveal from "@/components/site/Reveal";
import { getSettings } from "@/lib/data";
import { cleanStoreCopy } from "@/lib/store-copy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "CONTACT 5HIFT" },
  description: "Contact 5HIFT with questions about orders, products, or delivery.",
};

export default async function ContactPage() {
  const s = await getSettings();
  const waDigits = s.contact_whatsapp.replace(/\D/g, "");
  const contactIntro = cleanStoreCopy(
    s.contact_intro,
    "For questions about an order, product details, or delivery, use the contact options below.",
  );

  const rows: { label: string; value: string; href?: string }[] = [
    s.contact_email && { label: "Email", value: s.contact_email, href: `mailto:${s.contact_email}` },
    s.contact_phone && { label: "Phone", value: s.contact_phone, href: `tel:${s.contact_phone.replace(/\s/g, "")}` },
    waDigits && { label: "WhatsApp", value: s.contact_whatsapp, href: `https://wa.me/${waDigits}` },
    s.contact_address && { label: "Location", value: s.contact_address },
    s.contact_hours && { label: "Hours", value: s.contact_hours },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  const socials = [
    { label: "Instagram", href: s.instagram_url },
    { label: "TikTok", href: s.tiktok_url },
    { label: "Facebook", href: s.facebook_url },
  ].filter((x) => x.href);

  return (
    <div className="mx-auto max-w-[1500px] px-5 pb-32 md:px-10">
      <BackToShop />

      <div className="anim-up">
        <p className="label">5HIFT CONTACT</p>
        <h1 className="mt-3 text-4xl font-semibold uppercase tracking-[0.12em] md:text-7xl">Contact</h1>
        <p className="mt-8 max-w-xl text-[0.95rem] leading-[1.9] text-bone/70">{contactIntro}</p>
      </div>

      <div className="mt-20 grid gap-16 border-t border-line pt-14 md:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <dl className="divide-y divide-line">
            {rows.map((r) => (
              <div key={r.label} className="grid gap-2 py-6 sm:grid-cols-[160px_1fr]">
                <dt className="label">{r.label}</dt>
                <dd className="min-w-0 break-words text-lg tracking-[0.04em]">
                  {r.href ? (
                    <a
                      href={r.href}
                      target={r.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="break-words underline-offset-8 hover:underline"
                    >
                      {r.value}
                    </a>
                  ) : (
                    r.value
                  )}
                </dd>
              </div>
            ))}
            {rows.length === 0 && <p className="py-6 text-concrete">No contact details are currently listed.</p>}
          </dl>
        </Reveal>
        <Reveal delay={120}>
          <p className="label mb-6">Social</p>
          {socials.length ? (
            <ul className="space-y-1">
              {socials.map((x) => (
                <li key={x.label}>
                  <a
                    href={x.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between border-b border-line py-5 text-2xl uppercase tracking-[0.14em] transition-colors hover:text-concrete"
                  >
                    {x.label}
                    <span className="transition-transform duration-300 group-hover:translate-x-2" aria-hidden>→</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-concrete">No social links are currently listed.</p>
          )}
        </Reveal>
      </div>
    </div>
  );
}
