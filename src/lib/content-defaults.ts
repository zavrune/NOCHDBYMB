/**
 * Every editable piece of website content / store setting lives in the
 * `site_settings` table. These are the defaults used until the admin edits them.
 */
export const SETTING_DEFAULTS = {
  // Store settings
  brand_name: "NØCHD™",
  category_label: "CLOTHING & CULTURE",
  established: "EST. 2026",
  currency: "DZD",
  store_open: "true",
  seo_title: "NØCHD™ — Clothing & Culture",
  seo_description:
    "NØCHD™ is a premium streetwear label for the parts of us that only exist after dark. Order directly, delivered across all of Algeria.",
  logo_url: "",
  favicon_url: "",

  // Announcement banner
  announcement_enabled: "false",
  announcement_text: "",

  // Homepage
  hero_headline: "SOME PARTS OF US ONLY EXIST AFTER DARK.",
  hero_subtext: "Clothing & Culture — made for the hours that belong to you.",
  hero_image: "/images/hero.jpg",
  hero_cta: "Shop Now",
  story_preview_title: "THE HOUR THAT BELONGS TO YOU",
  story_preview_text:
    "When the noise of the day fades, something else takes its place. Ambition. Doubt. Freedom. NØCHD is made for the person who appears after dark — the one nobody is asked to be at noon.",
  story_preview_image: "/images/story.jpg",
  editorial_image_1: "/images/editorial-1.jpg",
  editorial_caption_1: "Weight. Texture. Silence.",
  editorial_image_2: "/images/editorial-2.jpg",
  editorial_caption_2: "Own paths. Own hours.",
  newsletter_title: "STAY IN THE DARK",
  newsletter_text: "First access to every drop. No noise, only release dates.",

  // About
  about_title: "AFTER DARK, WE ARE HONEST.",
  about_intro:
    "NØCHD represents the hidden side of people — the one that only appears when the day is over.",
  about_story: `Daytime has its rules. Expectations, schedules, the version of ourselves that is easy for others to understand.

Then the light leaves, and another person arrives. Quieter. Sharper. Less afraid. The one who writes the plan nobody has seen, who feels everything we could not say out loud, who decides to leave the path that was drawn for us and make our own.

NØCHD was founded in 2026 for that person. Not as a costume, and not as a slogan — as a uniform for the part of you that is real.

Night is not sadness here. Night is space. It is freedom, creativity, reflection, and the first honest conversation you have with yourself all day.

Every piece is cut with weight and restraint. Heavy fabrics, clean lines, nothing that shouts. Garments built to disappear into the dark and to feel unmistakably like you when you are in it.

We make clothing for people who think differently, who refuse to live according to expectations, and who already know that the best parts of them exist after dark.`,
  about_image_1: "/images/story.jpg",
  about_image_2: "/images/editorial-2.jpg",
  about_closing: "SOME PARTS OF US ONLY EXIST AFTER DARK.",

  // Contact
  contact_intro: "Questions about an order, sizing or a drop? Reach out — we answer after dark and before noon.",
  contact_email: "",
  contact_phone: "",
  contact_whatsapp: "",
  contact_address: "Algeria",
  contact_hours: "Daily · 10:00 – 22:00",
  instagram_url: "",
  tiktok_url: "",
  facebook_url: "",

  // Footer
  footer_text: "Clothing & Culture. Delivered across all 58 wilayas of Algeria.",
  footer_copyright: "© 2026 NØCHD™. All rights reserved.",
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
