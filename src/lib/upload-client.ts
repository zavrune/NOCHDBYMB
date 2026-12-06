/** Browser-side helper: downsizes photos then uploads them to the protected upload endpoint. */
async function downscale(file: File, maxSide: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Image conversion failed"))), "image/jpeg", 0.86),
  );
}

export async function uploadImage(file: File, opts: { keepFormat?: boolean } = {}): Promise<string> {
  let payload: Blob = file;
  const photo = /^image\/(jpeg|png|webp)$/.test(file.type);
  if (photo && !opts.keepFormat && file.size > 600 * 1024) {
    try {
      payload = await downscale(file, 2200);
    } catch {
      payload = file;
    }
  }
  const fd = new FormData();
  fd.append("file", payload, file.name);
  const res = await fetch("/api/nochdbymb25/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Upload failed.");
  return data.url as string;
}
