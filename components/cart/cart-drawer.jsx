"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { ArrowRight, CloseIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";

export function CartDrawer() {
  const { items, open, setOpen, updateQuantity, removeItem, subtotal, count } =
    useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <div
      className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-cocoa/55 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
        aria-label="Tutup keranjang"
        tabIndex={open ? 0 : -1}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang belanja"
        className={`absolute inset-y-0 right-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-[-30px_0_80px_-40px_rgba(52,37,31,0.7)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-burgundy/15 px-6 py-5">
          <div>
            <p className="eyebrow text-gold">Your Selection</p>
            <h2 className="mt-1 font-display text-3xl leading-none text-cocoa">
              Keranjang
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-10 w-10 items-center justify-center border border-burgundy/20 text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy hover:text-ivory"
            aria-label="Tutup keranjang"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 font-display text-2xl text-gold">
              P
            </span>
            <h3 className="mt-6 font-display text-3xl text-cocoa">
              Keranjang masih tenang.
            </h3>
            <p className="mt-3 max-w-xs text-sm leading-6 text-cocoa/55">
              Pilih kue kering favorit Anda, lalu lanjutkan ke checkout.
            </p>
            <Link
              href="/#collection"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-8"
            >
              Lihat Koleksi
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <p className="text-[9px] uppercase tracking-[0.2em] text-cocoa/40">
                {count} item dipilih
              </p>
              <ul className="mt-4 divide-y divide-burgundy/10 border-y border-burgundy/10">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-4 py-5">
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden border border-burgundy/10 bg-sand">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-lg leading-tight text-cocoa">
                            {item.name}
                          </h3>
                          <p className="mt-0.5 text-[8px] uppercase tracking-[0.16em] text-gold">
                            {item.category}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-cocoa/35 transition-colors hover:text-terracotta"
                          aria-label={`Hapus ${item.name} dari keranjang`}
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center border border-burgundy/20">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
                            aria-label={`Kurangi jumlah ${item.name}`}
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs font-medium text-cocoa">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="flex h-8 w-8 items-center justify-center text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
                            aria-label={`Tambah jumlah ${item.name}`}
                          >
                            <PlusIcon className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-xs font-medium text-burgundy">
                          {formatRupiah(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-burgundy/15 bg-paper px-6 py-6">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-[9px] uppercase tracking-[0.2em] text-cocoa/45">
                  Subtotal
                </p>
                <p className="font-display text-2xl text-cocoa">
                  {formatRupiah(subtotal)}
                </p>
              </div>
              <p className="mt-2 text-[10px] leading-5 text-cocoa/45">
                Ongkos kirim dihitung pada halaman checkout. Gratis ongkir untuk
                pesanan mulai Rp300.000.
              </p>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="btn btn-primary mt-5 w-full"
              >
                Lanjut ke Checkout
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-3 w-full text-center text-[9px] uppercase tracking-[0.18em] text-cocoa/45 transition-colors hover:text-burgundy"
              >
                Lanjut belanja
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
