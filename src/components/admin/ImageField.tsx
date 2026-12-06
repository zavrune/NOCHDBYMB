"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/lib/upload-client";

export default function ImageField({
  name,
  label,
  defaultValue = "",
  keepFormat = false,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  keepFormat?: boolean;
}) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      setValue(await uploadImage(file, { keepFormat }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <span className="mb-2 block text-[0.68rem] uppercase tracking-[0.2em] text-concrete">{label}</span>
      <div className="flex items-start gap-4">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden border border-line bg-panel text-[0.6rem] uppercase tracking-widest text-concrete">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            "None"
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input type="hidden" name={name} value={value} />
          <input
            className="field !py-2 text-xs"
            placeholder="Image URL or upload"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label={`${label} URL`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/x-icon"
              className="hidden"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="border border-line px-4 py-2 text-[0.65rem] uppercase tracking-[0.2em] hover:border-bone disabled:opacity-40"
            >
              {busy ? "Uploading…" : "Upload"}
            </button>
            {value && (
              <button type="button" onClick={() => setValue("")} className="text-[0.65rem] uppercase tracking-[0.2em] text-concrete hover:text-bone">
                Remove
              </button>
            )}
            {error && <span className="text-xs text-[#e08b80]">{error}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
