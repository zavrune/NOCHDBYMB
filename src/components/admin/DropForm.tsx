"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveDropAction } from "@/app/nochdbymb25/actions";
import { uploadImage } from "@/lib/upload-client";
import { ADMIN_PATH, slugify } from "@/lib/format";

export type DropFormInitial = {
  id?: number;
  name: string;
  subtitle: string;
  slug: string;
  description: string;
  coverImage: string;
  published: boolean;
  sortOrder: number | "";
  productIds: number[];
};

export type DropFormProduct = {
  id: number;
  name: string;
  published: boolean;
  categoryName: string | null;
  image: string | null;
  price: string;
};

const lbl = "mb-2 block text-[0.68rem] uppercase tracking-[0.2em] text-concrete";

export default function DropForm({
  initial,
  products,
}: {
  initial: DropFormInitial;
  products: DropFormProduct[];
}) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof DropFormInitial>(k: K, v: DropFormInitial[K]) => {
    setSaved(false);
    setF((p) => ({ ...p, [k]: v }));
  };

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  /** Selected products first, in assignment order, then everything else. */
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const selected = f.productIds.map((id) => byId.get(id)).filter((p): p is DropFormProduct => Boolean(p));
    const rest = products.filter((p) => !f.productIds.includes(p.id));
    const pool = [...selected, ...rest];
    return q ? pool.filter((p) => p.name.toLowerCase().includes(q) || (p.categoryName ?? "").toLowerCase().includes(q)) : pool;
  }, [byId, f.productIds, products, query]);

  function add(id: number) {
    if (f.productIds.includes(id)) return;
    set("productIds", [...f.productIds, id]);
  }
  function remove(id: number) {
    set("productIds", f.productIds.filter((x) => x !== id));
  }
  function move(id: number, dir: -1 | 1) {
    const arr = [...f.productIds];
    const i = arr.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set("productIds", arr);
  }

  async function onCover(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      set("coverImage", await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    start(async () => {
      const res = await saveDropAction({
        id: f.id,
        name: f.name,
        subtitle: f.subtitle,
        slug: f.slug,
        description: f.description,
        coverImage: f.coverImage,
        published: f.published,
        sortOrder: Number(f.sortOrder || 0),
        productIds: f.productIds,
      });
      if (!res.ok) {
        setError(res.error ?? "Could not save.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (!f.id) router.push(`${ADMIN_PATH}/drops/${res.id}`);
      else {
        setSaved(true);
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && <p role="alert" className="border border-[#c4574a]/60 bg-[#c4574a]/10 p-4 text-sm text-[#e9a79e]">{error}</p>}
      {saved && <p role="status" className="border border-[#7fbf7a]/50 bg-[#7fbf7a]/10 p-4 text-sm text-[#a9d6a4]">Drop saved. Changes are live.</p>}

      <section className="space-y-5 border border-line bg-panel p-6 md:p-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">The drop</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className={lbl}>Drop name</span>
            <input
              className="field"
              required
              maxLength={80}
              placeholder="DROP_001"
              value={f.name}
              onChange={(e) => {
                const name = e.target.value;
                setF((p) => ({ ...p, name, ...(slugTouched ? {} : { slug: slugify(name) }) }));
                setSaved(false);
              }}
            />
          </label>
          <label className="block">
            <span className={lbl}>Subtitle</span>
            <input
              className="field uppercase"
              maxLength={80}
              placeholder="AFTER DARK"
              value={f.subtitle}
              onChange={(e) => set("subtitle", e.target.value)}
            />
          </label>
          <label className="block">
            <span className={lbl}>URL slug</span>
            <input
              className="field"
              value={f.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
              placeholder="auto-generated"
            />
          </label>
          <label className="block">
            <span className={lbl}>Display order</span>
            <input
              className="field"
              type="number"
              min={0}
              max={99999}
              value={f.sortOrder}
              onChange={(e) => set("sortOrder", e.target.value === "" ? "" : Number(e.target.value))}
            />
            <span className="mt-1.5 block text-xs text-concrete">Lower numbers appear first.</span>
          </label>
        </div>
        <label className="block">
          <span className={lbl}>Description</span>
          <textarea
            className="field leading-relaxed"
            rows={5}
            maxLength={5000}
            placeholder="The story of this release…"
            value={f.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#f2f0e8]"
            checked={f.published}
            onChange={(e) => set("published", e.target.checked)}
          />
          Published (visible on the website at /drops)
        </label>
      </section>

      <section className="border border-line bg-panel p-6 md:p-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Cover image</h2>
        <p className="mt-2 text-xs text-concrete">Landscape or portrait both work. Portrait 4:5 is recommended.</p>
        <div className="mt-5 flex flex-wrap items-start gap-5">
          <div className="aspect-[4/5] w-40 shrink-0 overflow-hidden border border-line bg-ink">
            {f.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={f.coverImage} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="grid h-full place-items-center text-[0.6rem] uppercase tracking-[0.2em] text-concrete">None</span>
            )}
          </div>
          <div className="min-w-[240px] flex-1 space-y-3">
            <input
              className="field !py-2.5 text-xs"
              placeholder="Image URL or upload"
              value={f.coverImage}
              onChange={(e) => set("coverImage", e.target.value)}
              aria-label="Cover image URL"
            />
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={(e) => onCover(e.target.files?.[0])}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="border border-bone px-5 py-3 text-[0.68rem] uppercase tracking-[0.2em] hover:bg-bone hover:text-ink disabled:opacity-40"
              >
                {uploading ? "Uploading…" : "Upload cover"}
              </button>
              {f.coverImage && (
                <button
                  type="button"
                  onClick={() => set("coverImage", "")}
                  className="text-[0.65rem] uppercase tracking-[0.2em] text-concrete hover:text-bone"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border border-line bg-panel p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Assigned products</h2>
            <p className="mt-2 text-xs text-concrete">
              {f.productIds.length} assigned. Order here is the order shown on the drop page.
            </p>
          </div>
          <input
            className="field !w-64 !py-2.5 text-xs"
            placeholder="Search products…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
        </div>

        {f.productIds.length > 0 && (
          <ol className="mt-5 divide-y divide-line border border-line">
            {f.productIds.map((id, i) => {
              const p = byId.get(id);
              if (!p) return null;
              return (
                <li key={id} className="flex items-center gap-4 p-3">
                  <span className="w-6 shrink-0 text-[0.65rem] text-concrete">{String(i + 1).padStart(2, "0")}</span>
                  <div className="h-14 w-11 shrink-0 overflow-hidden bg-ink">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{p.name}</p>
                    <p className="text-xs text-concrete">
                      {p.categoryName ?? "No category"}
                      {!p.published && <span className="text-[#e08b80]"> · hidden</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => move(id, -1)} disabled={i === 0} className="px-2 py-1 text-xs hover:bg-bone/10 disabled:opacity-30" aria-label="Move up">↑</button>
                    <button type="button" onClick={() => move(id, 1)} disabled={i === f.productIds.length - 1} className="px-2 py-1 text-xs hover:bg-bone/10 disabled:opacity-30" aria-label="Move down">↓</button>
                    <button type="button" onClick={() => remove(id)} className="px-2 py-1 text-sm text-[#e08b80] hover:bg-bone/10" aria-label="Remove from drop">×</button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <div className="mt-6 max-h-[420px] overflow-y-auto border border-line">
          <ul className="divide-y divide-line">
            {visible.map((p) => {
              const on = f.productIds.includes(p.id);
              return (
                <li key={p.id} className={`flex items-center gap-4 p-3 ${on ? "bg-bone/[0.04]" : ""}`}>
                  <div className="h-12 w-9 shrink-0 overflow-hidden bg-ink">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.image && <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{p.name}</p>
                    <p className="text-xs text-concrete">
                      {p.categoryName ?? "No category"} · {p.price}
                      {!p.published && <span className="text-[#e08b80]"> · hidden</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (on ? remove(p.id) : add(p.id))}
                    className={`shrink-0 border px-4 py-2 text-[0.62rem] uppercase tracking-[0.18em] transition-colors ${
                      on ? "border-bone text-bone hover:bg-bone hover:text-ink" : "border-line text-concrete hover:border-bone hover:text-bone"
                    }`}
                  >
                    {on ? "✓ Added" : "+ Add"}
                  </button>
                </li>
              );
            })}
            {visible.length === 0 && (
              <li className="p-10 text-center text-sm text-concrete">
                {products.length === 0 ? "No products exist yet. Create one in Products first." : "No products match that search."}
              </li>
            )}
          </ul>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="bg-bone px-8 py-4 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-80 disabled:opacity-40"
        >
          {pending ? "Saving…" : f.id ? "Save drop" : "Create drop"}
        </button>
        {f.id && f.published && (
          <a
            href={`/drops/${f.slug}`}
            target="_blank"
            rel="noreferrer"
            className="text-[0.68rem] uppercase tracking-[0.2em] text-concrete hover:text-bone"
          >
            View drop on site ↗
          </a>
        )}
      </div>
    </form>
  );
}
