"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatMoney, isValidAlgerianPhone, normalizePhone } from "@/lib/format";
import type { PublicWilaya } from "@/lib/data";
import { cleanPublicLabel } from "@/lib/store-copy";

type Method = "home" | "desk";

type Props = {
  product: { id: number; name: string; price: number; image: string | null };
  sizes: { size: string; stock: number }[];
  initialSize: string;
  wilayas: PublicWilaya[];
  currency: string;
  onClose: () => void;
  onSizeChange: (s: string) => void;
};

type Done = { reference: string; total: number; fee: number; productName: string };

function FieldLabel({ en, ar, htmlFor }: { en: string; ar: string; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 flex items-baseline justify-between text-[0.68rem] uppercase tracking-[0.2em] text-concrete">
      <span>{en}</span>
      <span dir="rtl" className="text-[0.8rem] normal-case tracking-normal">{ar}</span>
    </label>
  );
}

export default function OrderModal({ product, sizes, initialSize, wilayas, currency, onClose, onSizeChange }: Props) {
  const [size, setSize] = useState(initialSize);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState<number | "">("");
  const [municipality, setMunicipality] = useState("");
  const [methodChoice, setMethodChoice] = useState<Method | "">("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const wilaya = useMemo(() => wilayas.find((w) => w.code === wilayaCode) ?? null, [wilayas, wilayaCode]);
  const homeFee = wilaya?.homePrice ?? null;
  const deskFee = wilaya?.deskPrice ?? null;

  /* The chosen method is only honoured while the selected wilaya still offers it,
     so switching wilaya can never leave an unavailable (or wrong-priced) method selected. */
  const method: Method | "" =
    wilaya && ((methodChoice === "home" && wilaya.homePrice !== null) || (methodChoice === "desk" && wilaya.deskPrice !== null))
      ? methodChoice
      : "";

  const fee = method === "home" ? homeFee : method === "desk" ? deskFee : null;
  const total = product.price + (fee ?? 0);
  const safeProductName = cleanPublicLabel(product.name, "5HIFT Product");
  const safeConfirmationProductName = done
    ? cleanPublicLabel(done.productName, safeProductName)
    : safeProductName;

  function validate() {
    const e: Record<string, string> = {};
    if (!size) e.size = "Select a size.";
    if (firstName.trim().length < 2) e.firstName = "Required.";
    if (lastName.trim().length < 2) e.lastName = "Required.";
    if (!isValidAlgerianPhone(normalizePhone(phone))) e.phone = "Enter a valid phone number (e.g. 0555 12 34 56).";
    if (wilayaCode === "") e.wilayaCode = "Select your wilaya.";
    if (municipality.trim().length < 2) e.municipality = "Required.";
    if (!method) e.deliveryMethod = wilaya ? "Choose a delivery method." : "Select a wilaya first.";
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = panelRef.current?.querySelector<HTMLElement>("[data-error='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          size,
          firstName,
          lastName,
          phone,
          wilayaCode,
          municipality,
          deliveryMethod: method,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.error || "Something went wrong.");
      }
      setDone(data as Done);
      panelRef.current?.scrollTo({ top: 0 });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  const err = (k: string) => errors[k];
  const inv = (k: string) => ({ "aria-invalid": Boolean(err(k)), "data-error": Boolean(err(k)) }) as const;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-bone/80 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Order form">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div ref={panelRef} className="modal-in relative max-h-[96svh] w-full overflow-y-auto border border-line bg-ink sm:max-w-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ink px-6 py-4">
          <p className="text-[0.72rem] uppercase tracking-[0.3em]">{done ? "Order confirmed" : "Order now"}</p>
          <button type="button" onClick={onClose} className="text-2xl leading-none text-concrete hover:text-bone" aria-label="Close">×</button>
        </div>

        {done ? (
          <div className="px-6 py-14 text-center sm:px-12">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-bone text-2xl">✓</div>
            <h2 className="mt-8 text-2xl font-semibold uppercase tracking-[0.15em] sm:text-3xl">Thank you, {firstName.trim()}</h2>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-bone/70">
              Your order has been received. We will call you on <span className="text-bone">{normalizePhone(phone)}</span> to confirm delivery.
            </p>
            <div className="mt-10 border border-line p-6">
              <p className="label">Order reference</p>
              <p className="mt-2 select-all text-2xl font-semibold tracking-[0.2em]">{done.reference}</p>
            </div>
            <dl className="mt-6 space-y-3 border-t border-line pt-6 text-left text-sm">
              <div className="flex justify-between gap-4"><dt className="text-concrete">Product</dt><dd className="text-right">{safeConfirmationProductName} · {size}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-concrete">Delivery</dt><dd>{formatMoney(done.fee, currency)}</dd></div>
              <div className="flex justify-between gap-4 border-t border-line pt-3 text-base"><dt>Total</dt><dd className="font-semibold">{formatMoney(done.total, currency)}</dd></div>
            </dl>
            <p className="mt-6 text-xs text-concrete">Keep your reference to follow up on your order.</p>
            <button type="button" onClick={onClose} className="btn-primary mt-8 w-full">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="px-6 py-8 sm:px-10">
            {/* honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            {/* Selected product (auto-attached) */}
            <div className="mb-8 flex items-center gap-4 border border-line p-3">
              {product.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.image} alt="" className="h-20 w-16 shrink-0 object-cover" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium uppercase tracking-[0.15em]">{safeProductName}</p>
                <p className="mt-1 text-sm text-concrete">{formatMoney(product.price, currency)}</p>
              </div>
            </div>

            {/* Size */}
            <div className="mb-6" data-error={Boolean(err("size"))}>
              <FieldLabel en="Size" ar="المقاس" />
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    disabled={s.stock <= 0}
                    onClick={() => {
                      setSize(s.size);
                      onSizeChange(s.size);
                      setErrors((x) => ({ ...x, size: "" }));
                    }}
                    className={`min-w-14 border px-4 py-3 text-xs uppercase tracking-[0.18em] transition-colors ${
                      size === s.size ? "border-bone bg-bone text-ink" : s.stock <= 0 ? "cursor-not-allowed border-line text-concrete/40 line-through" : "border-line hover:border-bone"
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
              {err("size") && <p className="mt-2 text-xs text-danger">{err("size")}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <FieldLabel en="First name" ar="الاسم" htmlFor="o-first" />
                <input id="o-first" className="field" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={60} {...inv("firstName")} />
                {err("firstName") && <p className="mt-1.5 text-xs text-danger">{err("firstName")}</p>}
              </div>
              <div>
                <FieldLabel en="Last name" ar="اللقب" htmlFor="o-last" />
                <input id="o-last" className="field" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={60} {...inv("lastName")} />
                {err("lastName") && <p className="mt-1.5 text-xs text-danger">{err("lastName")}</p>}
              </div>
            </div>

            <div className="mt-5">
              <FieldLabel en="Phone number" ar="رقم الهاتف" htmlFor="o-phone" />
              <input id="o-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="05 / 06 / 07 …" className="field" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={25} {...inv("phone")} />
              {err("phone") && <p className="mt-1.5 text-xs text-danger">{err("phone")}</p>}
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <FieldLabel en="Wilaya" ar="الولاية" htmlFor="o-wilaya" />
                <select
                  id="o-wilaya"
                  className="field"
                  value={wilayaCode}
                  onChange={(e) => setWilayaCode(e.target.value ? Number(e.target.value) : "")}
                  {...inv("wilayaCode")}
                >
                  <option value="">Select…</option>
                  {wilayas.map((w) => {
                    const na = w.homePrice === null && w.deskPrice === null;
                    return (
                      <option key={w.code} value={w.code} disabled={na}>
                        {String(w.code).padStart(2, "0")} — {w.name}
                        {na ? " (unavailable)" : ""}
                      </option>
                    );
                  })}
                </select>
                {err("wilayaCode") && <p className="mt-1.5 text-xs text-danger">{err("wilayaCode")}</p>}
              </div>
              <div>
                <FieldLabel en="Municipality" ar="البلدية" htmlFor="o-muni" />
                <input id="o-muni" className="field" autoComplete="address-level2" value={municipality} onChange={(e) => setMunicipality(e.target.value)} maxLength={80} {...inv("municipality")} />
                {err("municipality") && <p className="mt-1.5 text-xs text-danger">{err("municipality")}</p>}
              </div>
            </div>

            {/* Delivery method */}
            <div className="mt-6" data-error={Boolean(err("deliveryMethod"))}>
              <FieldLabel en="Delivery method" ar="طريقة التوصيل" />
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
                {([
                  { key: "home", en: "Home Delivery", ar: "التوصيل للمنزل", fee: homeFee },
                  { key: "desk", en: "Stop Desk Delivery", ar: "التوصيل للمكتب", fee: deskFee },
                ] as const).map((o) => {
                  const unavailable = wilaya !== null && o.fee === null;
                  const disabled = unavailable || !wilaya;
                  const sel = method === o.key;
                  return (
                    <button
                      key={o.key}
                      type="button"
                      role="radio"
                      aria-checked={sel}
                      disabled={unavailable}
                      onClick={() => {
                        if (!wilaya) {
                          setErrors((x) => ({ ...x, deliveryMethod: "Select a wilaya first." }));
                          return;
                        }
                        setMethodChoice(o.key);
                        setErrors((x) => ({ ...x, deliveryMethod: "" }));
                      }}
                      className={`border p-4 text-left transition-colors ${
                        sel ? "border-bone bg-bone/10" : unavailable ? "cursor-not-allowed border-line opacity-40" : "border-line hover:border-bone/70"
                      } ${!wilaya && !unavailable ? "opacity-70" : ""}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${sel ? "border-bone" : "border-concrete"}`}>
                          {sel && <span className="h-2 w-2 rounded-full bg-bone" />}
                        </span>
                        <span className="text-xs font-medium uppercase tracking-[0.15em]">{o.en}</span>
                      </span>
                      <span dir="rtl" className="mt-1 block pr-7 text-xs text-concrete">{o.ar}</span>
                      <span className="mt-3 block pl-7 text-sm">
                        {disabled && !unavailable ? "—" : unavailable ? "Unavailable" : formatMoney(o.fee ?? 0, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {err("deliveryMethod") && <p className="mt-2 text-xs text-danger">{err("deliveryMethod")}</p>}
            </div>

            {/* Summary */}
            <div className="mt-8 border border-line p-5">
              <p className="label mb-4">Order summary</p>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-concrete">Product</dt><dd className="text-right">{safeProductName}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-concrete">Size</dt><dd>{size || "—"}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-concrete">Price</dt><dd>{formatMoney(product.price, currency)}</dd></div>
                <div className="flex justify-between gap-4">
                  <dt className="text-concrete">Delivery{wilaya ? ` · ${wilaya.name}` : ""}</dt>
                  <dd>{fee === null ? "—" : formatMoney(fee, currency)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-semibold">
                  <dt>Total</dt>
                  <dd>{fee === null ? `${formatMoney(product.price, currency)} + delivery` : formatMoney(total, currency)}</dd>
                </div>
              </dl>
            </div>

            {serverError && (
              <p role="alert" className="mt-5 border border-danger/60 bg-danger/10 p-4 text-sm text-danger">
                {serverError}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full py-5 text-sm">
              {submitting ? "Placing order…" : "Confirm order"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
