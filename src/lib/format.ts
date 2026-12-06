export const ADMIN_PATH = "/nochdbymb25";

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function formatMoney(n: number, currency = "DZD") {
  return `${new Intl.NumberFormat("en-US").format(n)} ${currency}`;
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ø/g, "o")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Algiers",
  }).format(date);
}

/** Only allow same-site paths or http(s) URLs (no javascript:, data:, etc.). */
export function isSafeUrl(url: string) {
  if (!url) return true;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  return /^https?:\/\/[^\s]+$/i.test(url);
}

export function normalizePhone(raw: string) {
  let p = raw.replace(/[\s.\-()]/g, "");
  if (p.startsWith("+213")) p = "0" + p.slice(4);
  else if (p.startsWith("00213")) p = "0" + p.slice(5);
  else if (p.startsWith("213") && p.length === 12) p = "0" + p.slice(3);
  return p;
}

export function isValidAlgerianPhone(p: string) {
  return /^0[567]\d{8}$/.test(p) || /^0[23489]\d{7,8}$/.test(p);
}
