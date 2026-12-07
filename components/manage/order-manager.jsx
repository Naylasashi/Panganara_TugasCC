"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, SearchIcon } from "@/components/icons";
import { formatDate, formatRupiah } from "@/lib/format";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  SHIPPING_OPTIONS,
} from "@/lib/shop";

function StatusPill({ status, payment = false }) {
  const label = payment
    ? PAYMENT_STATUS_LABELS[status]
    : ORDER_STATUS_LABELS[status];
  const tone =
    status === "paid" || status === "completed"
      ? "border-emerald-600/30 bg-emerald-600/5 text-emerald-700"
      : status === "cancelled"
        ? "border-terracotta/30 bg-terracotta/5 text-terracotta"
        : status === "awaiting_confirmation"
          ? "border-gold/40 bg-gold/10 text-burgundy"
          : "border-burgundy/20 bg-paper text-cocoa/55";

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[8px] font-medium uppercase tracking-[0.12em] ${tone}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

export function OrderManager({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);
  const [query, setQuery] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return orders;
    return orders.filter(
      (order) =>
        order.code.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_email.toLowerCase().includes(term),
    );
  }, [orders, query]);

  const stats = useMemo(() => {
    const pending = orders.filter(
      (order) =>
        order.payment_status === "pending" ||
        order.payment_status === "awaiting_confirmation",
    ).length;
    const paidRevenue = orders
      .filter((order) => order.payment_status === "paid")
      .reduce((sum, order) => sum + order.total, 0);
    return { total: orders.length, pending, paidRevenue };
  }, [orders]);

  async function updateOrder(order, patch) {
    setSavingId(order.id);
    try {
      const response = await fetch(`/api/orders/${order.code}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setToast({ kind: "error", message: payload.error || "Status gagal diperbarui." });
        return;
      }

      setOrders((previous) =>
        previous.map((item) =>
          item.id === order.id ? { ...item, ...payload.order } : item,
        ),
      );
      setToast({ kind: "success", message: payload.message || "Status diperbarui." });
    } catch {
      setToast({ kind: "error", message: "Tidak dapat menghubungi server." });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="shell mt-8">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total pesanan", String(stats.total).padStart(2, "0")],
          ["Menunggu pembayaran", String(stats.pending).padStart(2, "0")],
          ["Pendapatan lunas", formatRupiah(stats.paidRevenue)],
        ].map(([label, value]) => (
          <div key={label} className="border border-burgundy/15 bg-paper p-5">
            <p className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
              {label}
            </p>
            <p className="mt-2 font-display text-2xl leading-none text-cocoa">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative flex-1 sm:max-w-xs">
          <span className="sr-only">Cari pesanan</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cocoa/35" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input !py-2.5 pl-9 text-xs"
            placeholder="Cari kode, nama, atau email"
          />
        </label>
        <p className="text-[9px] uppercase tracking-[0.18em] text-cocoa/40">
          Menampilkan {filtered.length} dari {orders.length} pesanan
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6 border border-burgundy/15 bg-paper px-6 py-16 text-center">
          <h3 className="font-display text-3xl text-cocoa">Belum ada pesanan.</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-cocoa/55">
            Pesanan yang dibuat melalui halaman checkout akan tampil di sini.
          </p>
          <Link href="/#collection" className="btn btn-outline mt-6">
            Lihat Koleksi
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 border border-burgundy/15 bg-paper px-6 py-14 text-center">
          <h3 className="font-display text-2xl text-cocoa">Tidak ada hasil.</h3>
          <p className="mt-2 text-sm text-cocoa/55">Coba kata kunci lain.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 hidden grid-cols-12 gap-4 border border-burgundy/15 bg-paper px-5 py-3 text-[8px] uppercase tracking-[0.16em] text-cocoa/35 md:grid">
            <span className="col-span-2">Pesanan</span>
            <span className="col-span-3">Penerima</span>
            <span className="col-span-2">Total</span>
            <span className="col-span-2">Pembayaran</span>
            <span className="col-span-2">Status</span>
            <span className="col-span-1 text-right">Detail</span>
          </div>

          <ul className="divide-y divide-burgundy/10 border-x border-b border-burgundy/15 bg-ivory">
            {filtered.map((order) => (
              <li
                key={order.id}
                className="grid gap-4 px-5 py-5 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-2">
                  <p className="font-mono text-[11px] tracking-[0.1em] text-burgundy">
                    {order.code}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-cocoa/35">
                    {formatDate(order.created_at)}
                  </p>
                  <p className="mt-1 text-[9px] text-cocoa/40">
                    {order.item_count} jenis ·{" "}
                    {SHIPPING_OPTIONS[order.shipping_method]?.label}
                  </p>
                </div>

                <div className="md:col-span-3">
                  <p className="text-sm text-cocoa">{order.customer_name}</p>
                  <p className="mt-0.5 truncate text-[10px] text-cocoa/45">
                    {order.customer_email}
                  </p>
                  <p className="text-[10px] text-cocoa/45">{order.customer_phone}</p>
                </div>

                <div className="md:col-span-2">
                  <p className="font-display text-lg leading-none text-cocoa">
                    {formatRupiah(order.total)}
                  </p>
                  <p className="mt-1">
                    <StatusPill status={order.payment_status} payment />
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="sr-only" htmlFor={`payment-${order.id}`}>
                    Status pembayaran {order.code}
                  </label>
                  <select
                    id={`payment-${order.id}`}
                    value={order.payment_status}
                    onChange={(event) =>
                      updateOrder(order, { paymentStatus: event.target.value })
                    }
                    disabled={savingId === order.id}
                    className="input !px-2.5 !py-2 text-[10px]"
                  >
                    {PAYMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {PAYMENT_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="sr-only" htmlFor={`order-${order.id}`}>
                    Status pesanan {order.code}
                  </label>
                  <select
                    id={`order-${order.id}`}
                    value={order.order_status}
                    onChange={(event) =>
                      updateOrder(order, { orderStatus: event.target.value })
                    }
                    disabled={savingId === order.id}
                    className="input !px-2.5 !py-2 text-[10px]"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {ORDER_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-1 md:text-right">
                  <Link
                    href={`/orders/${order.code}`}
                    className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] text-burgundy transition-colors hover:text-gold"
                  >
                    Lihat
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {toast && (
        <div
          role="status"
          className={`toast-in fixed bottom-6 right-6 z-[80] max-w-xs border px-5 py-4 text-xs leading-5 shadow-lg ${
            toast.kind === "error"
              ? "border-terracotta/40 bg-terracotta text-ivory"
              : "border-burgundy bg-burgundy text-ivory"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
