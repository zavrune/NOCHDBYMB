/**
 * Every editable piece of website content / store setting lives in the
 * `site_settings` table. These are the defaults used until the admin edits them.
 */
export const SETTING_DEFAULTS = {
  // Store settings
  brand_name: "5HIFT",
  category_label: "5HIFT",
  established: "",
  currency: "DZD",
  store_open: "true",
  seo_title: "5HIFT — Shop",
  seo_description: "Browse products, review details, and place orders directly through 5HIFT.",
  logo_url: "",
  favicon_url: "",

  // Announcement banner
  announcement_enabled: "false",
  announcement_text: "",

  // Homepage
  hero_headline: "SHOP THE 5HIFT CATALOGUE.",
  hero_subtext: "Browse products and review details, sizes and delivery options before ordering.",
  hero_image: "/images/hero.jpg",
  hero_cta: "Shop Now",
  story_preview_title: "SHOPPING AT 5HIFT",
  story_preview_text:
    "Browse the 5HIFT catalogue, review product details and sizes, and place an order directly from a product page.",
  story_preview_image: "/images/story.jpg",
  editorial_image_1: "/images/editorial-1.jpg",
  editorial_caption_1: "Featured products.",
  editorial_image_2: "/images/editorial-2.jpg",
  editorial_caption_2: "Browse by category.",
  newsletter_title: "STORE UPDATES",
  newsletter_text: "Get updates on new products and store information.",

  // About
  about_title: "ABOUT 5HIFT",
  about_intro: "Browse products and place orders directly through 5HIFT.",
  about_story: `Explore products in the 5HIFT catalogue and review their details and available sizes.

Choose a delivery option and place an order directly from a product page.`,
  about_image_1: "/images/story.jpg",
  about_image_2: "/images/editorial-2.jpg",
  about_closing: "EXPLORE THE 5HIFT CATALOGUE.",

  // Contact
  contact_intro: "Questions about an order, product details, sizing or delivery? Contact us using the details below.",
  contact_email: "",
  contact_phone: "",
  contact_whatsapp: "",
  contact_address: "Algeria",
  contact_hours: "Daily · 10:00 – 22:00",
  instagram_url: "",
  tiktok_url: "",
  facebook_url: "",

  // Footer
  footer_text: "Browse products and place orders directly through 5HIFT.",
  footer_copyright: "© 5HIFT. All rights reserved.",
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, string>;

export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];

export const BOOLEAN_KEYS: SettingKey[] = ["store_open", "announcement_enabled"];

export const URL_KEYS: SettingKey[] = [
  "hero_image",
  "story_preview_image",
  "editorial_image_1",
  "editorial_image_2",
  "about_image_1",
  "about_image_2",
  "logo_url",
  "favicon_url",
  "instagram_url",
  "tiktok_url",
  "facebook_url",
];

export const LONG_KEYS: SettingKey[] = ["about_story", "seo_description", "story_preview_text", "about_intro", "contact_intro"];
