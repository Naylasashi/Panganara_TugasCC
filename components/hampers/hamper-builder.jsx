"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useRef, useState } from "react";
import { ArrowRight, CheckIcon, PlusIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";

const STEPS = ["Kemasan", "Ukuran", "Isi Kue", "Personalisasi"];

const EMPTY_CONFIG = { boxes: [], sizes: [], themes: [], ribbons: [] };

function Jar({ dim = false }) {
  return (
    <span
      className={`relative inline-block h-6 w-[1.05rem] rounded-[2px] border ${
        dim ? "border-cocoa/15 bg-cocoa/5" : "border-gold/60 bg-burgundy/85"
      }`}
      aria-hidden="true"
    >
      <span
        className={`absolute inset-x-[1px] top-0 h-[3px] ${
          dim ? "bg-cocoa/10" : "bg-gold/70"
        }`}
      />
    </span>
  );
}

function CapacityJars({ capacity, used = 0, max = 12 }) {
  return (
    <div className="flex flex-wrap gap-1" aria-hidden="true">
      {Array.from({ length: Math.min(capacity, max) }).map((_, index) => (
        <Jar key={index} dim={index >= used} />
      ))}
      {capacity > max ? (
        <span className="self-center text-[9px] text-cocoa/45">+{capacity - max}</span>
      ) : null}
    </div>
  );
}

function Label({ children, htmlFor, optional = false }) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.22em] text-cocoa/45"
    >
      <span>{children}</span>
      {optional ? <span className="normal-case tracking-normal text-cocoa/30">opsional</span> : null}
    </label>
  );
}

export function HamperBuilder({ products, config: initialConfig }) {
  const config = initialConfig || EMPTY_CONFIG;
  const { boxes, sizes, themes, ribbons } = config;

  const [step, setStep] = useState(0);
  const [boxId, setBoxId] = useState(boxes[0]?.id ?? null);
  const [sizeId, setSizeId] = useState(sizes[0]?.id ?? null);
  const [qty, setQty] = useState({});
  const [themeId, setThemeId] = useState(themes[0]?.id ?? null);
  const [ribbonId, setRibbonId] = useState(ribbons[0]?.id ?? null);
  const [recipient, setRecipient] = useState("");
  const [cardMessage, setCardMessage] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("idle");
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);

  const sectionRef = useRef(null);

  const box = useMemo(
    () => boxes.find((item) => item.id === boxId) || boxes[0] || null,
    [boxes, boxId],
  );
  const size = useMemo(
    () => sizes.find((item) => item.id === sizeId) || sizes[0] || null,
    [sizes, sizeId],
  );
  const theme = useMemo(
    () => themes.find((item) => item.id === themeId) || null,
    [themes, themeId],
  );
  const ribbon = useMemo(
    () => ribbons.find((item) => item.id === ribbonId) || null,
    [ribbons, ribbonId],
  );

  const capacity = size?.capacity ?? 0;
  const used = Object.values(qty).reduce((sum, value) => sum + value, 0);
  const chosen = products.filter((product) => (qty[product.id] || 0) > 0);

  const itemsTotal = products.reduce(
    (sum, product) => sum + (qty[product.id] || 0) * Number(product.price),
    0,
  );
  const boxPrice = Number(box?.base_price || 0);
  const sizePrice = Number(size?.extra_price || 0);
  const total = boxPrice + sizePrice + itemsTotal;

  const stepReady = [Boolean(box), Boolean(size), used > 0, true];
  const overCapacity = used > capacity;
  const atCapacity = used >= capacity && capacity > 0;

  function canVisit(target) {
    if (target <= step) return true;
    return stepReady.slice(0, target).every(Boolean);
  }

  function goTo(target) {
    if (!canVisit(target)) return;
    setStep(target);
    if (typeof window !== "undefined") {
      const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
      const offset = top + window.scrollY - 88;
      if (Math.abs(top - 88) > 60) {
        window.scrollTo({ top: offset, behavior: "smooth" });
      }
    }
  }

  function nextStep() {
    if (step === 2 && overCapacity) return;
    if (!stepReady[step]) return;
    goTo(Math.min(step + 1, STEPS.length - 1));
  }

  function updateQty(productId, delta) {
    setQty((current) => {
      const currentQty = current[productId] || 0;
      const nextQty = currentQty + delta;
      const others = used - currentQty;
      const allowed = Math.max(0, Math.min(nextQty, capacity - others));
      const copy = { ...current };
      if (allowed <= 0) delete copy[productId];
      else copy[productId] = allowed;
      return copy;
    });
  }

  function clearCookie(productId) {
    setQty((current) => {
      const copy = { ...current };
      delete copy[productId];
      return copy;
    });
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (status === "submitting") return;

    const nextErrors = {};
    if (used < 1) nextErrors.items = "Pilih minimal satu kue untuk diisi ke hamper.";
    if (!customerName.trim()) nextErrors.customerName = "Nama Anda wajib diisi.";
    if (!customerEmail.trim()) nextErrors.customerEmail = "Email wajib diisi.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customerEmail.trim()))
      nextErrors.customerEmail = "Format email belum benar.";
    if (overCapacity) nextErrors.items = "Isi hamper melebihi kapasitas.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setNotice("Periksa kembali data Anda.");
      if (used < 1 || overCapacity) setStep(2);
      else setStep(3);
      return;
    }

    setStatus("submitting");
    setErrors({});
    setNotice("");

    try {
      const response = await fetch("/api/hampers/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boxId: box?.id,
          sizeId: size?.id,
          themeId: theme?.id ?? null,
          ribbonId: ribbon?.id ?? null,
          items: chosen.map((product) => ({
            id: product.id,
            quantity: qty[product.id],
          })),
          recipientName: recipient,
          cardMessage,
          customerName,
          customerEmail,
          customerPhone,
          notes,
          company: "",
        }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatus("error");
        setErrors(payload.fields || {});
        setNotice(payload.error || "Permintaan gagal dikirim. Silakan coba lagi.");
        return;
      }

      setResult(payload.request);
      setStatus("success");
      if (typeof window !== "undefined") {
        const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
        window.scrollTo({ top: top + window.scrollY - 96, behavior: "smooth" });
      }
    } catch {
      setStatus("error");
      setNotice("Tidak dapat menghubungi server. Periksa koneksi Anda lalu coba lagi.");
    }
  }

  function resetBuilder() {
    setResult(null);
    setStatus("idle");
    setErrors({});
    setNotice("");
    setQty({});
    setRecipient("");
    setCardMessage("");
    setNotes("");
    setStep(0);
  }

  if (boxes.length === 0 || sizes.length === 0) {
    return (
      <section id="hampers" className="relative border-t border-burgundy/10 bg-paper py-20">
        <div className="shell text-center">
          <p className="eyebrow text-burgundy">Hampers &amp; Gifting</p>
          <h2 className="mt-4 font-display text-3xl text-cocoa">Designer hampers sedang disiapkan.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-cocoa/55">
            Konfigurasi kemasan belum tersedia. Silakan hubungi kami untuk pesanan hampers.
          </p>
        </div>
      </section>
    );
  }

  if (result) {
    return (
      <section
        id="hampers"
        ref={sectionRef}
        className="relative border-t border-burgundy/10 bg-paper py-20 md:py-28"
      >
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
        <div className="shell relative">
          <div className="mx-auto max-w-2xl border border-gold/40 bg-ivory p-7 text-center md:p-12">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-burgundy">
              <CheckIcon className="h-6 w-6" />
            </span>
            <p className="eyebrow mt-6 text-burgundy">Permintaan terkirim</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] font-light leading-tight text-cocoa">
              Terima kasih, {result.customer_name.split(" ")[0]}.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-cocoa/60">
              Rancangan hamper Anda sudah kami terima. Simpan kode di bawah ini —
              tim Panganara akan menghubungi Anda melalui email untuk konfirmasi
              ketersediaan, jadwal, dan pengiriman.
            </p>

            <div className="mx-auto mt-7 inline-flex items-center gap-3 border border-burgundy/20 bg-paper px-6 py-3">
              <span className="text-[9px] uppercase tracking-[0.22em] text-cocoa/45">Kode</span>
              <span className="font-display text-xl tracking-[0.08em] text-burgundy">{result.code}</span>
            </div>

            <dl className="mt-8 grid gap-px border border-burgundy/15 bg-burgundy/15 text-left sm:grid-cols-2">
              {[
                ["Kemasan", result.box_name],
                ["Ukuran", `${result.size_name} · ${result.capacity} jar`],
                ["Tema", result.theme_name || "Tanpa tema"],
                ["Pita", result.ribbon_name || "Tanpa pita"],
                ["Penerima", result.recipient_name || "—"],
                ["Total", formatRupiah(result.total)],
              ].map(([term, value]) => (
                <div key={term} className="bg-ivory px-5 py-4">
                  <dt className="text-[8px] uppercase tracking-[0.22em] text-cocoa/40">{term}</dt>
                  <dd className="mt-1 font-display text-lg leading-tight text-cocoa/85">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 border-t border-burgundy/15 pt-5 text-left">
              <p className="text-[9px] uppercase tracking-[0.22em] text-cocoa/40">Isi hamper</p>
              <ul className="mt-3 space-y-1.5 text-sm text-cocoa/70">
                {result.items.map((item) => (
                  <li key={item.product_id} className="flex justify-between gap-4">
                    <span>
                      {item.name} <span className="text-cocoa/40">× {item.quantity}</span>
                    </span>
                    <span className="tabular-nums">{formatRupiah(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button type="button" onClick={resetBuilder} className="btn btn-outline mt-8">
              Susun hamper lain
            </button>
          </div>
        </div>
      </section>
    );
  }

  const nextLabel = STEPS[Math.min(step + 1, STEPS.length - 1)];
  const previewCookies = chosen.slice(0, 4);

  return (
    <section
      id="hampers"
      ref={sectionRef}
      className="relative border-t border-burgundy/10 bg-paper py-16 md:py-24"
    >
      <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-24 top-24 h-72 w-72 rounded-full border border-gold/20" />
      </div>

      <div className="shell relative">
        <div className="max-w-3xl">
          <p className="eyebrow flex items-center gap-3 text-burgundy">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Hampers &amp; Gifting Studio
          </p>
          <h2 className="mt-5 font-display text-[clamp(2.3rem,4.6vw,3.9rem)] font-light leading-[0.98] tracking-[-0.02em] text-cocoa">
            Rancang hadiah yang{" "}
            <span className="italic text-burgundy">membawa cerita.</span>
          </h2>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-cocoa/65">
            Pilih kemasan, ukuran, dan kue favorit Anda. Setiap perubahan langsung
            terlihat pada pratinjau dan harga — lalu kirim rancangan sebagai
            permintaan hampers.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[9px] uppercase tracking-[0.2em] text-cocoa/45">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
              {boxes.length} jenis kemasan
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
              {sizes.length} ukuran
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden="true" />
              {products.length} pilihan kue
            </li>
          </ul>
        </div>

        <form id="hamper-form" onSubmit={onSubmit} className="mt-10 md:mt-12">
          <div className="grid gap-8 lg:grid-cols-[1.5fr_0.9fr] lg:items-start lg:gap-10">
            <div className="min-w-0">
              {/* Stepper */}
              <ol className="grid grid-cols-4 gap-2 border-b border-burgundy/15 pb-5 md:gap-4">
                {STEPS.map((label, index) => {
                  const done = index < step;
                  const active = index === step;
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => goTo(index)}
                        disabled={!canVisit(index)}
                        className="group w-full text-left disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] transition-colors ${
                              active
                                ? "border-burgundy bg-burgundy text-ivory"
                                : done
                                  ? "border-gold bg-gold/15 text-burgundy"
                                  : "border-burgundy/25 text-cocoa/40 group-hover:border-burgundy/50"
                            }`}
                          >
                            {done ? <CheckIcon className="h-3.5 w-3.5" /> : String(index + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={`truncate text-[9px] uppercase tracking-[0.16em] md:tracking-[0.2em] ${
                              active ? "text-burgundy" : "text-cocoa/45"
                            }`}
                          >
                            {label}
                          </span>
                        </span>
                        <span
                          className={`mt-3 block h-px w-full transition-colors ${
                            active || done ? "bg-gold" : "bg-burgundy/15"
                          }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-7">
                {step === 0 && (
                  <div>
                    <StepHeading
                      index="01"
                      title="Pilih kemasan"
                      description="Enam karakter kemasan, semuanya dirancang untuk menjaga kue tetap rapi dan hadiah terasa istimewa."
                    />
                    <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                      {boxes.map((item) => {
                        const active = item.id === box?.id;
                        return (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => setBoxId(item.id)}
                            aria-pressed={active}
                            className={`group relative overflow-hidden border text-left transition-all duration-300 ${
                              active
                                ? "border-burgundy bg-ivory shadow-[0_18px_40px_-30px_rgba(61,24,30,0.9)]"
                                : "border-burgundy/15 bg-ivory/60 hover:border-gold/60"
                            }`}
                          >
                            <div className="relative aspect-square overflow-hidden bg-sand">
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                                loading="lazy"
                              />
                              {active ? (
                                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-burgundy text-ivory">
                                  <CheckIcon className="h-3.5 w-3.5" />
                                </span>
                              ) : null}
                            </div>
                            <div className="p-3 md:p-3.5">
                              <p className="font-display text-[15px] leading-tight text-cocoa">{item.name}</p>
                              <p className="mt-1.5 text-[9px] uppercase tracking-[0.16em] text-cocoa/40">
                                mulai {formatRupiah(item.base_price)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {box ? (
                      <p className="mt-4 border-l border-gold/60 pl-3 text-[11.5px] leading-6 text-cocoa/55">
                        {box.description}
                      </p>
                    ) : null}
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <StepHeading
                      index="02"
                      title="Tentukan ukuran"
                      description="Kapasitas dihitung per jar kue. Pilih ukuran yang sesuai dengan jumlah penerima dan momennya."
                    />
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {sizes.map((item) => {
                        const active = item.id === size?.id;
                        return (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => setSizeId(item.id)}
                            aria-pressed={active}
                            className={`group relative border p-4 text-left transition-all duration-300 ${
                              active
                                ? "border-burgundy bg-ivory shadow-[0_18px_40px_-30px_rgba(61,24,30,0.9)]"
                                : "border-burgundy/15 bg-ivory/60 hover:border-gold/60"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-display text-xl leading-tight text-cocoa">{item.name}</p>
                                <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-cocoa/40">
                                  {item.capacity} jar
                                </p>
                              </div>
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                  active
                                    ? "border-burgundy bg-burgundy text-ivory"
                                    : "border-burgundy/20 text-transparent"
                                }`}
                              >
                                <CheckIcon className="h-3.5 w-3.5" />
                              </span>
                            </div>
                            <div className="mt-4">
                              <CapacityJars capacity={item.capacity} used={item.capacity} />
                            </div>
                            <p className="mt-4 border-t border-burgundy/10 pt-3 text-[11px] leading-5 text-cocoa/55">
                              {item.description}
                            </p>
                            <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-burgundy">
                              {item.extra_price > 0
                                ? `+ ${formatRupiah(item.extra_price)}`
                                : "termasuk dalam harga dasar"}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <StepHeading
                      index="03"
                      title="Isi dengan kue pilihan"
                      description="Pilih rasa dan jumlah jar. Harga diambil langsung dari katalog Panganara."
                    />

                    <div className="mt-5 border border-burgundy/15 bg-ivory px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-cocoa/50">
                          Kapasitas terpakai
                        </p>
                        <p
                          className={`text-[11px] font-medium tabular-nums ${
                            overCapacity ? "text-terracotta" : "text-burgundy"
                          }`}
                        >
                          {used} / {capacity} jar
                        </p>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-burgundy/10">
                        <div
                          className={`h-full transition-all duration-500 ${
                            overCapacity ? "bg-terracotta" : "bg-gold"
                          }`}
                          style={{ width: `${Math.min(100, capacity ? (used / capacity) * 100 : 0)}%` }}
                        />
                      </div>
                      <p className="mt-2.5 text-[11px] leading-5 text-cocoa/50">
                        {overCapacity
                          ? "Isi melebihi kapasitas. Kurangi jumlah jar atau pilih ukuran lebih besar."
                          : atCapacity
                            ? "Kapasitas penuh. Pilih ukuran lebih besar untuk menambah jar."
                            : `Masih tersedia ${capacity - used} jar lagi.`}
                      </p>
                    </div>

                    {errors.items ? (
                      <p className="mt-3 border border-terracotta/40 bg-terracotta/5 px-3 py-2 text-[11px] text-terracotta">
                        {errors.items}
                      </p>
                    ) : null}

                    <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                      {products.map((product) => {
                        const count = qty[product.id] || 0;
                        const disabled = atCapacity && count === 0;
                        return (
                          <div
                            key={product.id}
                            className={`flex items-center gap-3 border px-3 py-2.5 transition-colors ${
                              count > 0
                                ? "border-gold/70 bg-ivory"
                                : "border-burgundy/12 bg-ivory/50"
                            }`}
                          >
                            <span className="relative h-12 w-12 shrink-0 overflow-hidden bg-sand">
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-[15px] leading-tight text-cocoa">
                                {product.name}
                              </p>
                              <p className="mt-1 text-[10px] tracking-wide text-cocoa/45">
                                {formatRupiah(product.price)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, -1)}
                                disabled={count === 0}
                                aria-label={`Kurangi ${product.name}`}
                                className="flex h-7 w-7 items-center justify-center border border-burgundy/20 text-sm text-cocoa/70 transition-colors hover:border-burgundy hover:text-burgundy disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                −
                              </button>
                              <span className="w-5 text-center text-[13px] font-medium tabular-nums text-cocoa">
                                {count}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, 1)}
                                disabled={disabled || overCapacity}
                                aria-label={`Tambah ${product.name}`}
                                className="flex h-7 w-7 items-center justify-center border border-burgundy/20 text-cocoa/70 transition-colors hover:border-burgundy hover:text-burgundy disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <PlusIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <StepHeading
                      index="04"
                      title="Personalisasi & kirim"
                      description="Tambahkan sentuhan personal, lalu lengkapi data agar tim kami dapat menghubungi Anda."
                    />

                    <div className="mt-6 space-y-6">
                      <div>
                        <Label>Tema hadiah</Label>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {themes.map((item) => {
                            const active = item.id === theme?.id;
                            return (
                              <button
                                type="button"
                                key={item.id}
                                onClick={() => setThemeId(item.id)}
                                aria-pressed={active}
                                className={`border px-3.5 py-2 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                                  active
                                    ? "border-burgundy bg-burgundy text-ivory"
                                    : "border-burgundy/20 text-cocoa/60 hover:border-gold"
                                }`}
                              >
                                {item.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <Label>Warna pita</Label>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {ribbons.map((item) => {
                            const active = item.id === ribbon?.id;
                            return (
                              <button
                                type="button"
                                key={item.id}
                                onClick={() => setRibbonId(item.id)}
                                aria-pressed={active}
                                className={`flex items-center gap-2 border px-3 py-2 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                                  active
                                    ? "border-burgundy bg-ivory"
                                    : "border-burgundy/15 text-cocoa/55 hover:border-gold"
                                }`}
                              >
                                <span
                                  className="h-3.5 w-3.5 rounded-full border border-cocoa/15"
                                  style={{ backgroundColor: item.color }}
                                  aria-hidden="true"
                                />
                                {item.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="hamper-recipient" optional>
                            Nama penerima
                          </Label>
                          <input
                            id="hamper-recipient"
                            value={recipient}
                            onChange={(event) => setRecipient(event.target.value)}
                            placeholder="Untuk siapa hadiah ini?"
                            className="field mt-1"
                            maxLength={80}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label htmlFor="hamper-message" optional>
                            Pesan kartu
                          </Label>
                          <textarea
                            id="hamper-message"
                            value={cardMessage}
                            onChange={(event) => setCardMessage(event.target.value)}
                            placeholder="Tulis ucapan singkat yang akan dicetak pada kartu."
                            rows={3}
                            maxLength={300}
                            className="field mt-1 resize-none"
                          />
                          <p className="mt-1 text-right text-[10px] text-cocoa/40">
                            {cardMessage.length} / 300
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-burgundy/15 pt-5">
                        <p className="eyebrow text-burgundy">Data Anda</p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <div>
                            <Label htmlFor="hamper-name">Nama</Label>
                            <input
                              id="hamper-name"
                              value={customerName}
                              onChange={(event) => setCustomerName(event.target.value)}
                              placeholder="Nama lengkap"
                              className="field mt-1"
                              autoComplete="name"
                              maxLength={80}
                              aria-invalid={Boolean(errors.customerName)}
                            />
                            {errors.customerName ? (
                              <p className="mt-1 text-[10.5px] text-terracotta">{errors.customerName}</p>
                            ) : null}
                          </div>
                          <div>
                            <Label htmlFor="hamper-email">Email</Label>
                            <input
                              id="hamper-email"
                              type="email"
                              value={customerEmail}
                              onChange={(event) => setCustomerEmail(event.target.value)}
                              placeholder="nama@email.com"
                              className="field mt-1"
                              autoComplete="email"
                              aria-invalid={Boolean(errors.customerEmail)}
                            />
                            {errors.customerEmail ? (
                              <p className="mt-1 text-[10.5px] text-terracotta">{errors.customerEmail}</p>
                            ) : null}
                          </div>
                          <div>
                            <Label htmlFor="hamper-phone" optional>
                              Nomor telepon
                            </Label>
                            <input
                              id="hamper-phone"
                              value={customerPhone}
                              onChange={(event) => setCustomerPhone(event.target.value)}
                              placeholder="08xx xxxx xxxx"
                              className="field mt-1"
                              autoComplete="tel"
                              maxLength={20}
                            />
                            {errors.customerPhone ? (
                              <p className="mt-1 text-[10.5px] text-terracotta">{errors.customerPhone}</p>
                            ) : null}
                          </div>
                          <div className="sm:col-span-2">
                            <Label htmlFor="hamper-notes" optional>
                              Catatan
                            </Label>
                            <textarea
                              id="hamper-notes"
                              value={notes}
                              onChange={(event) => setNotes(event.target.value)}
                              placeholder="Jumlah pesanan, tanggal dibutuhkan, kota pengiriman, atau permintaan khusus."
                              rows={2}
                              maxLength={500}
                              className="field mt-1 resize-none"
                            />
                          </div>
                        </div>
                        <input
                          type="text"
                          name="company"
                          tabIndex={-1}
                          autoComplete="off"
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
                        />
                      </div>

                      {notice ? (
                        <p className="border border-terracotta/40 bg-terracotta/5 px-3 py-2 text-[11.5px] text-terracotta">
                          {notice}
                        </p>
                      ) : null}

                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="btn btn-primary w-full sm:hidden"
                      >
                        {status === "submitting" ? "Mengirim..." : "Kirim Permintaan"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation */}
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-burgundy/15 pt-5">
                <button
                  type="button"
                  onClick={() => goTo(Math.max(0, step - 1))}
                  disabled={step === 0}
                  className="text-[10px] uppercase tracking-[0.2em] text-cocoa/45 transition-colors hover:text-burgundy disabled:opacity-30"
                >
                  ← Kembali
                </button>
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={!stepReady[step] || (step === 2 && overCapacity)}
                    className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Lanjut ke {nextLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="text-[10px] uppercase tracking-[0.18em] text-cocoa/35">
                    Lengkapi data untuk mengirim
                  </span>
                )}
              </div>
            </div>

            {/* Summary / preview */}
            <aside className="lg:sticky lg:top-24">
              <div className="border border-burgundy/20 bg-ivory">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                  {box ? (
                    <img
                      src={box.image_url}
                      alt={box.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                  <span className="absolute left-3 top-3 bg-ivory/90 px-2.5 py-1 text-[8px] uppercase tracking-[0.2em] text-burgundy backdrop-blur">
                    Pratinjau langsung
                  </span>
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 bg-burgundy/85 px-3 py-2.5 text-ivory backdrop-blur">
                    <div className="min-w-0">
                      <p className="truncate text-[8px] uppercase tracking-[0.2em] text-gold-light/80">
                        {box?.name || "Pilih kemasan"}
                      </p>
                      <p className="mt-0.5 font-display text-base leading-tight">
                        {size ? `${size.name} · ${capacity} jar` : "Pilih ukuran"}
                      </p>
                    </div>
                    {ribbon ? (
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-ivory/40"
                        style={{ backgroundColor: ribbon.color }}
                        title={`Pita ${ribbon.name}`}
                      />
                    ) : null}
                  </div>
                </div>

                <div className="p-5">
                  {previewCookies.length > 0 ? (
                    <div className="flex items-center gap-2 border-b border-burgundy/12 pb-4">
                      <div className="flex -space-x-2">
                        {previewCookies.map((product) => (
                          <span
                            key={product.id}
                            className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-ivory bg-sand"
                          >
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </span>
                        ))}
                      </div>
                      <p className="text-[10px] leading-4 text-cocoa/50">
                        {chosen.length > 4 ? `+${chosen.length - 4} kue lain` : `${chosen.length} jenis kue`}
                        <span className="block text-cocoa/35">{used} jar terisi</span>
                      </p>
                    </div>
                  ) : (
                    <p className="border-b border-burgundy/12 pb-4 text-[11px] leading-5 text-cocoa/45">
                      Belum ada kue dipilih. Lanjutkan ke langkah isi kue untuk melihat hamper Anda lengkap.
                    </p>
                  )}

                  <dl className="mt-4 space-y-2 text-[12px] text-cocoa/65">
                    <div className="flex justify-between gap-3">
                      <dt>Kemasan</dt>
                      <dd className="tabular-nums text-cocoa/85">{formatRupiah(boxPrice)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>Ukuran {size ? `· ${size.name}` : ""}</dt>
                      <dd className="tabular-nums text-cocoa/85">{formatRupiah(sizePrice)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>Isi kue · {used} jar</dt>
                      <dd className="tabular-nums text-cocoa/85">{formatRupiah(itemsTotal)}</dd>
                    </div>
                    {theme ? (
                      <div className="flex justify-between gap-3 text-cocoa/45">
                        <dt>Tema</dt>
                        <dd>{theme.name}</dd>
                      </div>
                    ) : null}
                    {ribbon ? (
                      <div className="flex justify-between gap-3 text-cocoa/45">
                        <dt>Pita</dt>
                        <dd>{ribbon.name}</dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="mt-4 flex items-baseline justify-between border-t border-burgundy/15 pt-4">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-cocoa/45">Total estimasi</p>
                    <p className="font-display text-2xl text-burgundy">{formatRupiah(total)}</p>
                  </div>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      disabled={!stepReady[step] || (step === 2 && overCapacity)}
                      className="btn btn-primary mt-4 w-full disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Lanjut ke {nextLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="btn btn-primary mt-4 w-full"
                    >
                      {status === "submitting" ? "Mengirim..." : "Kirim Permintaan"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <p className="mt-3 text-[10px] leading-5 text-cocoa/40">
                    Ini adalah permintaan, bukan pembayaran langsung. Tim kami akan
                    mengonfirmasi ketersediaan dan jadwal melalui email.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 border border-gold/30 bg-ivory/60 p-3.5">
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
                <p className="text-[10.5px] leading-5 text-cocoa/50">
                  Butuh jumlah besar atau desain khusus? Cantumkan pada catatan, kami
                  bantu susun penawaran.
                </p>
              </div>
            </aside>
          </div>
        </form>

        {/* Mobile sticky total */}
        {step < 3 ? (
          <div className="sticky bottom-0 z-30 mt-6 border border-burgundy/20 bg-ivory/95 px-4 py-3 backdrop-blur lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[8px] uppercase tracking-[0.2em] text-cocoa/40">Total estimasi</p>
                <p className="font-display text-xl leading-none text-burgundy">{formatRupiah(total)}</p>
              </div>
              <button
                type="button"
                onClick={nextStep}
                disabled={!stepReady[step] || (step === 2 && overCapacity)}
                className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-40"
              >
                Lanjut
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function StepHeading({ index, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-1 font-display text-[11px] italic text-gold">{index}</span>
      <div>
        <h3 className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-light leading-tight text-cocoa">
          {title}
        </h3>
        <p className="mt-1.5 max-w-xl text-[12.5px] leading-6 text-cocoa/55">{description}</p>
      </div>
    </div>
  );
}
