"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveProductAction } from "@/app/nochdbymb25/actions";
import { uploadImage } from "@/lib/upload-client";
import { ADMIN_PATH, slugify } from "@/lib/format";

export type ProductFormInitial = {
  id?: number;
  name: string;
  slug: string;
  description: string;
  details: string;
  care: string;
  price: number | "";
  categoryId: number | null;
  featured: boolean;
  published: boolean;
  sizes: { size: string; stock: number | "" }[];
  images: string[];
};

const PRESETS = ["XS", "S", "M", "L", "XL", "XXL"];

const lbl = "mb-2 block text-[0.68rem] uppercase tracking-[0.2em] text-concrete";

export default function ProductForm({
  initial,
  categories,
}: {
  initial: ProductFormInitial;
  categories: { id: number; name: string }[];
}) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [newCategory, setNewCategory] = useState("");
  const [urlDraft, setUrlDraft] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof ProductFormInitial>(k: K, v: ProductFormInitial[K]) => {
    setSaved(false);
    setF((p) => ({ ...p, [k]: v }));
  };

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) urls.push(await uploadImage(file));
      set("images", [...f.images, ...urls]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function move(i: number, d: -1 | 1) {
    const arr = [...f.images];
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set("images", arr);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    start(async () => {
      const res = await saveProductAction({
        id: f.id,
        name: f.name,
        slug: f.slug,
        description: f.description,
        details: f.details,
        care: f.care,
        price: Number(f.price),
        categoryId: f.categoryId,
        newCategory: newCategory || undefined,
        featured: f.featured,
        published: f.published,
        sizes: f.sizes.map((s) => ({ size: s.size, stock: Number(s.stock || 0) })),
        images: f.images,
      });
      if (!res.ok) {
        setError(res.error ?? "Could not save.");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (!f.id) router.push(`${ADMIN_PATH}/products/${res.id}`);
      else {
        setSaved(true);
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && <p role="alert" className="border border-[#c4574a]/60 bg-[#c4574a]/10 p-4 text-sm text-[#e9a79e]">{error}</p>}
      {saved && <p role="status" className="border border-[#7fbf7a]/50 bg-[#7fbf7a]/10 p-4 text-sm text-[#a9d6a4]">Product saved. It is live on the website.</p>}

      <section className="space-y-5 border border-line bg-panel p-6 md:p-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Basics</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className={lbl}>Name</span>
            <input
              className="field"
              required
              maxLength={120}
              value={f.name}
              onChange={(e) => {
                set("name", e.target.value);
                if (!slugTouched) setF((p) => ({ ...p, name: e.target.value, slug: slugify(e.target.value) }));
              }}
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
            <span className={lbl}>Price (DZD)</span>
            <input className="field" type="number" min={0} step={50} required value={f.price} onChange={(e) => set("price", e.target.value === "" ? "" : Number(e.target.value))} />
          </label>
          <label className="block">
            <span className={lbl}>Category</span>
            <select className="field" value={f.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)}>
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input className="field mt-2 !py-2 text-xs" placeholder="…or create a new category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} maxLength={60} />
          </label>
        </div>
        <label className="block">
          <span className={lbl}>Description</span>
          <textarea className="field leading-relaxed" rows={5} value={f.description} onChange={(e) => set("description", e.target.value)} />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className={lbl}>Product details (one per line)</span>
            <textarea className="field leading-relaxed" rows={6} value={f.details} onChange={(e) => set("details", e.target.value)} placeholder={"450 GSM heavyweight cotton\nOversized fit\nMade in Algeria"} />
          </label>
          <label className="block">
            <span className={lbl}>Care instructions (one per line)</span>
            <textarea className="field leading-relaxed" rows={6} value={f.care} onChange={(e) => set("care", e.target.value)} placeholder={"Machine wash cold, inside out\nDo not bleach\nHang dry"} />
          </label>
        </div>
        <div className="flex flex-wrap gap-8 pt-2">
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-[#f2f0e8]" checked={f.published} onChange={(e) => set("published", e.target.checked)} />
            Published (visible on website)
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-[#f2f0e8]" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} />
            Featured on homepage
          </label>
        </div>
      </section>

      <section className="border border-line bg-panel p-6 md:p-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Sizes & stock</h2>
        <p className="mt-2 text-xs text-concrete">Each size has its own stock. A size at 0 shows as sold out. Use “ONE SIZE” for accessories.</p>
        <div className="mt-5 space-y-3">
          {f.sizes.map((s, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                className="field !w-32 uppercase"
                value={s.size}
                maxLength={20}
                onChange={(e) => set("sizes", f.sizes.map((x, j) => (j === i ? { ...x, size: e.target.value } : x)))}
                aria-label="Size"
                placeholder="Size"
              />
              <input
                className="field !w-32"
                type="number"
                min={0}
                value={s.stock}
                onChange={(e) => set("sizes", f.sizes.map((x, j) => (j === i ? { ...x, stock: e.target.value === "" ? "" : Number(e.target.value) } : x)))}
                aria-label="Stock"
                placeholder="Stock"
              />
              <button type="button" onClick={() => set("sizes", f.sizes.filter((_, j) => j !== i))} className="px-2 text-xl text-concrete hover:text-[#e08b80]" aria-label="Remove size">×</button>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {PRESETS.filter((p) => !f.sizes.some((s) => s.size.toUpperCase() === p)).map((p) => (
            <button key={p} type="button" onClick={() => set("sizes", [...f.sizes, { size: p, stock: 0 }])} className="border border-line px-3 py-2 text-[0.65rem] uppercase tracking-[0.18em] hover:border-bone">+ {p}</button>
          ))}
          <button type="button" onClick={() => set("sizes", [...f.sizes, { size: "", stock: 0 }])} className="border border-line px-3 py-2 text-[0.65rem] uppercase tracking-[0.18em] hover:border-bone">+ Custom</button>
        </div>
      </section>

      <section className="border border-line bg-panel p-6 md:p-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em]">Images</h2>
        <p className="mt-2 text-xs text-concrete">The first image is the main photo. Portrait 4:5 works best.</p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {f.images.map((url, i) => (
            <div key={url + i} className="border border-line">
              <div className="aspect-[4/5] bg-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between p-2 text-xs">
                <span className="text-concrete">{i === 0 ? "Main" : `#${i + 1}`}</span>
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="px-2 py-1 hover:bg-bone/10 disabled:opacity-30" aria-label="Move earlier">←</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === f.images.length - 1} className="px-2 py-1 hover:bg-bone/10 disabled:opacity-30" aria-label="Move later">→</button>
                  <button type="button" onClick={() => set("images", f.images.filter((_, j) => j !== i))} className="px-2 py-1 text-[#e08b80] hover:bg-bone/10" aria-label="Remove image">×</button>
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
          <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="border border-bone px-5 py-3 text-[0.68rem] uppercase tracking-[0.2em] hover:bg-bone hover:text-ink disabled:opacity-40">
            {uploading ? "Uploading…" : "Upload images"}
          </button>
          <input className="field !w-64 !py-2.5 text-xs" placeholder="…or paste an image URL" value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} />
          <button
            type="button"
            onClick={() => {
              if (urlDraft.trim()) {
                set("images", [...f.images, urlDraft.trim()]);
                setUrlDraft("");
              }
            }}
            className="border border-line px-4 py-3 text-[0.68rem] uppercase tracking-[0.2em] hover:border-bone"
          >
            Add URL
          </button>
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-line bg-ink/95 px-4 py-4 backdrop-blur md:-mx-10 md:px-10">
        <button type="submit" disabled={pending || uploading} className="bg-bone px-8 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-ink hover:opacity-80 disabled:opacity-40">
          {pending ? "Saving…" : f.id ? "Save product" : "Create product"}
        </button>
        <button type="button" onClick={() => router.push(`${ADMIN_PATH}/products`)} className="text-xs uppercase tracking-[0.2em] text-concrete hover:text-bone">Back to products</button>
      </div>
    </form>
  );
}
