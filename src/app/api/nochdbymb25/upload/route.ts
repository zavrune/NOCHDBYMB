import { db } from "@/db";
import { media } from "@/db/schema";
import { getAdminForApi } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);
const MAX_BYTES = 4 * 1024 * 1024;

function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buf.subarray(0, 3).toString("ascii") === "GIF") return "image/gif";
  if (buf.subarray(4, 8).toString("ascii") === "ftyp" && buf.subarray(8, 12).toString("ascii").startsWith("avif")) return "image/avif";
  if (buf[0] === 0 && buf[1] === 0 && buf[2] === 1 && buf[3] === 0) return "image/x-icon";
  return null;
}

export async function POST(req: Request) {
  const admin = await getAdminForApi();
  if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });

  // CSRF defence: the request must originate from this site.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Image too large (max 4 MB)." }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime || !ALLOWED.has(mime)) {
    return Response.json({ error: "Unsupported image type." }, { status: 415 });
  }

  const [row] = await db.insert(media).values({ mime, data: buf, size: buf.length }).returning({ id: media.id });
  return Response.json({ url: `/api/media/${row.id}` });
}
