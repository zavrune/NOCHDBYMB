import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SETTING_DEFAULTS } from "@/lib/content-defaults";
import { getSettings } from "@/lib/data";
import { cleanPublicLabel, cleanStoreCopy } from "@/lib/store-copy";
import "./globals.css";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#FBFAF8",
  colorScheme: "light",
};

export async function generateMetadata(): Promise<Metadata> {
  let s;
  try {
    s = await getSettings();
  } catch {
    return {
      title: {
        default: SETTING_DEFAULTS.seo_title,
        template: `%s — ${SETTING_DEFAULTS.brand_name}`,
      },
      description: SETTING_DEFAULTS.seo_description,
      openGraph: {
        title: SETTING_DEFAULTS.seo_title,
        description: SETTING_DEFAULTS.seo_description,
        siteName: SETTING_DEFAULTS.brand_name,
        type: "website",
      },
    };
  }

  const brandName = cleanPublicLabel(s.brand_name, SETTING_DEFAULTS.brand_name);
  const seoTitle = cleanStoreCopy(s.seo_title, SETTING_DEFAULTS.seo_title);
  const seoDescription = cleanStoreCopy(s.seo_description, SETTING_DEFAULTS.seo_description);

  return {
    title: { default: seoTitle, template: `%s — ${brandName}` },
    description: seoDescription,
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      siteName: brandName,
      type: "website",
      images: s.hero_image ? [s.hero_image] : undefined,
    },
    icons: s.favicon_url ? { icon: s.favicon_url } : undefined,
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink text-bone antialiased">{children}</body>
    </html>
  );
}
