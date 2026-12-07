"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { ArrowRight, PlusIcon, TrashIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";
import {
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_OPTIONS,
  SHIPPING_OPTIONS,
  cartTotals,
} from "@/lib/shop";

const EMPTY_CUSTOMER = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  notes: "",
};

function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[10px] leading-4 text-terracotta">{children}</p>;
}

function Field({ id, label, error, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function CheckoutForm() {
  const { items, ready, updateQuantity, removeItem, clear } = useCart();
  const router = useRouter();

  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [shippingMethod, setShippingMethod] = useState("courier");
  const [paymentMethod, setPaymentMethod] = useState("transfer");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});

  const totals = cartTotals(items, shippingMethod);
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - totals.subtotal;

  function updateField(key) {
    return (event) =>
      setCustomer((previous) => ({ ...previous, [key]: event.target.value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (items.length === 0 || status === "submitting") return;

    setStatus("submitting");
    setError("");
    setFields({});

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
          shippingMethod,
          paymentMethod,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(payload.error || "Pesanan gagal dibuat. Silakan coba lagi.");
        setFields(payload.fields || {});
        setStatus("error");
        return;
      }

      clear();
      router.push(`/orders/${payload.order.code}`);
    } catch {
      setError("Tidak dapat menghubungi server. Periksa koneksi Anda.");
      setStatus("error");
    }
  }

  if (!ready) {
    return (
      <div className="border border-burgundy/15 bg-paper px-6 py-20 text-center">
        <p className="text-sm text-cocoa/50">Menyiapkan keranjang...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl border border-burgundy/15 bg-paper px-8 py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 font-display text-2xl text-gold">
          P
        </span>
        <h2 className="mt-6 font-display text-4xl text-cocoa">
          Keranjang masih kosong.
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-cocoa/55">
          Pilih kue kering favorit Anda terlebih dahulu, lalu kembali ke halaman
          ini untuk menyelesaikan pesanan.
        </p>
        <Link href="/#collection" className="btn btn-primary mt-8">
          Lihat Koleksi
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="space-y-10 lg:col-span-7">
        <section>
          <div className="flex items-baseline gap-3 border-b border-burgundy/15 pb-3">
            <span className="font-display text-sm text-gold">01</span>
            <h2 className="font-display text-2xl text-cocoa">Data Penerima</h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Nama Lengkap" error={fields.name}>
              <input
                id="name"
                value={customer.name}
                onChange={updateField("name")}
                className="input mt-2"
                autoComplete="name"
                placeholder="Nama penerima"
                aria-invalid={Boolean(fields.name)}
              />
            </Field>
            <Field id="phone" label="Nomor Telepon" error={fields.phone}>
              <input
                id="phone"
                value={customer.phone}
                onChange={updateField("phone")}
                className="input mt-2"
                autoComplete="tel"
                inputMode="tel"
                placeholder="08xx xxxx xxxx"
                aria-invalid={Boolean(fields.phone)}
              />
            </Field>
            <Field
              id="email"
              label="Email"
              error={fields.email}
              className="sm:col-span-2"
            >
              <input
                id="email"
                type="email"
                value={customer.email}
                onChange={updateField("email")}
                className="input mt-2"
                autoComplete="email"
                placeholder="nama@email.com"
                aria-invalid={Boolean(fields.email)}
              />
            </Field>
          </div>
        </section>

        <section>
          <div className="flex items-baseline gap-3 border-b border-burgundy/15 pb-3">
            <span className="font-display text-sm text-gold">02</span>
            <h2 className="font-display text-2xl text-cocoa">Pengiriman</h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field
              id="address"
              label="Alamat"
              error={fields.address}
              className="sm:col-span-2"
            >
              <textarea
                id="address"
                value={customer.address}
                onChange={updateField("address")}
                className="input mt-2 min-h-24 resize-none"
                autoComplete="street-address"
                placeholder="Jalan, nomor rumah, kelurahan, kecamatan"
                aria-invalid={Boolean(fields.address)}
              />
            </Field>
            <Field id="city" label="Kota" error={fields.city}>
              <input
                id="city"
                value={customer.city}
                onChange={updateField("city")}
                className="input mt-2"
                autoComplete="address-level2"
                placeholder="Kota / kabupaten"
                aria-invalid={Boolean(fields.city)}
              />
            </Field>
            <Field id="postalCode" label="Kode Pos" error={fields.postal_code}>
              <input
                id="postalCode"
                value={customer.postalCode}
                onChange={updateField("postalCode")}
                className="input mt-2"
                autoComplete="postal-code"
                inputMode="numeric"
                placeholder="12345"
                aria-invalid={Boolean(fields.postal_code)}
              />
            </Field>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {Object.entries(SHIPPING_OPTIONS).map(([value, option]) => {
              const active = shippingMethod === value;
              return (
                <label
                  key={value}
                  className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
                    active
                      ? "border-burgundy bg-paper"
                      : "border-burgundy/15 hover:border-burgundy/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={value}
                    checked={active}
                    onChange={() => setShippingMethod(value)}
                    className="mt-1 accent-burgundy"
                  />
                  <span className="flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg leading-none text-cocoa">
                        {option.label}
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-burgundy">
                        {option.fee === 0 ? "Gratis" : formatRupiah(option.fee)}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[11px] leading-5 text-cocoa/50">
                      {option.short}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {fields.shipping_method && (
            <FieldError>{fields.shipping_method}</FieldError>
          )}
        </section>

        <section>
          <div className="flex items-baseline gap-3 border-b border-burgundy/15 pb-3">
            <span className="font-display text-sm text-gold">03</span>
            <h2 className="font-display text-2xl text-cocoa">Pembayaran</h2>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {Object.entries(PAYMENT_OPTIONS).map(([value, option]) => {
              const active = paymentMethod === value;
              return (
                <label
                  key={value}
                  className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
                    active
                      ? "border-burgundy bg-paper"
                      : "border-burgundy/15 hover:border-burgundy/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={active}
                    onChange={() => setPaymentMethod(value)}
                    className="mt-1 accent-burgundy"
                  />
                  <span className="flex-1">
                    <span className="font-display text-lg leading-none text-cocoa">
                      {option.label}
                    </span>
                    <span className="mt-1.5 block text-[11px] leading-5 text-cocoa/50">
                      {option.short}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {fields.payment_method && (
            <FieldError>{fields.payment_method}</FieldError>
          )}

          <Field
            id="notes"
            label="Catatan (Opsional)"
            error={fields.notes}
            className="mt-5"
          >
            <textarea
              id="notes"
              value={customer.notes}
              onChange={updateField("notes")}
              className="input mt-2 min-h-20 resize-none"
              placeholder="Permintaan khusus, kartu ucapan, atau instruksi pengiriman."
              aria-invalid={Boolean(fields.notes)}
            />
          </Field>
        </section>

        {error && (
          <p
            role="alert"
            className="border border-terracotta/30 bg-terracotta/5 px-4 py-3 text-xs leading-6 text-terracotta"
          >
            {error}
          </p>
        )}
        {fields.items && (
          <p className="border border-terracotta/30 bg-terracotta/5 px-4 py-3 text-xs leading-6 text-terracotta">
            {fields.items}
          </p>
        )}
      </div>

      <aside className="lg:col-span-5">
        <div className="border border-burgundy/15 bg-paper p-6 lg:sticky lg:top-28">
          <div className="flex items-center justify-between gap-4 border-b border-burgundy/15 pb-4">
            <h2 className="font-display text-2xl text-cocoa">Ringkasan</h2>
            <span className="text-[9px] uppercase tracking-[0.18em] text-cocoa/40">
              {items.length} jenis
            </span>
          </div>

          <ul className="divide-y divide-burgundy/10">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3 py-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-burgundy/10 bg-sand">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base leading-tight text-cocoa">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="mt-0.5 text-cocoa/35 transition-colors hover:text-terracotta"
                      aria-label={`Hapus ${item.name}`}
                    >
                      <TrashIcon className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center border border-burgundy/20">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="flex h-7 w-7 items-center justify-center text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
                        aria-label={`Kurangi ${item.name}`}
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-[11px] text-cocoa">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="flex h-7 w-7 items-center justify-center text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
                        aria-label={`Tambah ${item.name}`}
                      >
                        <PlusIcon className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <p className="text-[11px] font-medium text-burgundy">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-burgundy/15 pt-4 text-xs text-cocoa/60">
            <div className="flex items-baseline justify-between gap-4">
              <span>Subtotal</span>
              <span className="text-cocoa">{formatRupiah(totals.subtotal)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span>Pengiriman</span>
              <span className="text-cocoa">
                {totals.shipping === 0 ? "Gratis" : formatRupiah(totals.shipping)}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-burgundy/10 pt-3">
              <span className="text-[9px] uppercase tracking-[0.2em] text-cocoa/45">
                Total
              </span>
              <span className="font-display text-2xl text-burgundy">
                {formatRupiah(totals.total)}
              </span>
            </div>
          </div>

          {shippingMethod === "courier" &&
            totals.subtotal > 0 &&
            remainingForFreeShipping > 0 && (
              <p className="mt-3 text-[10px] leading-5 text-cocoa/45">
                Tambahkan {formatRupiah(remainingForFreeShipping)} lagi untuk
                gratis ongkir.
              </p>
            )}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="btn btn-primary mt-6 w-full"
          >
            {status === "submitting" ? "Memproses..." : "Buat Pesanan"}
            {status !== "submitting" && <ArrowRight className="h-3.5 w-3.5" />}
          </button>

          <p className="mt-3 text-center text-[9px] leading-5 text-cocoa/40">
            Dengan membuat pesanan, Anda menyetujui pemrosesan data untuk
            keperluan pengiriman.
          </p>
          <Link
            href="/#collection"
            className="mt-4 block text-center text-[9px] uppercase tracking-[0.18em] text-cocoa/45 transition-colors hover:text-burgundy"
          >
            Tambah produk lain
          </Link>
        </div>
      </aside>
    </form>
  );
}
