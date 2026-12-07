import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrnamentDivider } from "@/components/brand";
import { DatabaseNotice } from "@/components/database-notice";
import { ArrowRight, CheckIcon } from "@/components/icons";
import { OrderActions } from "@/components/orders/order-actions";
import { SiteFooter } from "@/components/site-footer";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { formatDate, formatRupiah } from "@/lib/format";
import { getOrderByCode } from "@/lib/orders";
import { getBankDetails } from "@/lib/payment";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  SHIPPING_OPTIONS,
} from "@/lib/shop";
import { isOrderCode } from "@/lib/validation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pesanan",
  description: "Detail pesanan Panganara.",
  robots: { index: false, follow: false },
};

const STEPS = [
  { key: "new", label: "Diterima" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
];

function StatusBadge({ status, payment = false }) {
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
          : "border-burgundy/20 bg-paper text-cocoa/60";

  return (
    <span
      className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.16em] ${tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}

export default async function OrderPage({ params }) {
  const { code } = await params;

  if (!isOrderCode(code)) notFound();

  let order = null;
  let dbError = false;

  try {
    order = await getOrderByCode(code);
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      dbError = true;
    } else {
      console.error("[order]", error?.name || "Error", error?.code || "");
      dbError = true;
    }
  }

  if (dbError) {
    return (
      <>
        <section className="shell py-20">
          <DatabaseNotice />
        </section>
        <SiteFooter />
      </>
    );
  }

  if (!order) notFound();

  const bank = getBankDetails();
  const currentStep = STEPS.findIndex((step) => step.key === order.order_status);
  const cancelled = order.order_status === "cancelled";
  const pickup = order.shipping_method === "pickup";

  return (
    <>
      <section className="relative overflow-hidden border-b border-burgundy/15 py-14 md:py-20">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="shell relative">
          <Link href="/" className="link-underline">
            ← Kembali ke beranda
          </Link>
          <p className="eyebrow mt-8 flex items-center gap-3 text-burgundy">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Order Confirmation
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.6rem,6vw,4.6rem)] font-light leading-[0.95] text-cocoa">
            Terima kasih, <span className="italic text-burgundy">{order.customer_name.split(" ")[0]}.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cocoa/55">
            Pesanan Anda sudah kami terima. Simpan kode pesanan berikut untuk
            memeriksa status dan menyelesaikan pembayaran.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="border border-burgundy/20 bg-paper px-4 py-2 font-mono text-xs tracking-[0.12em] text-burgundy">
              {order.code}
            </span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-cocoa/40">
              {formatDate(order.created_at)}
            </span>
            <StatusBadge status={order.order_status} />
            <StatusBadge status={order.payment_status} payment />
          </div>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-10 lg:col-span-7">
            <div>
              <div className="flex items-baseline justify-between gap-4 border-b border-burgundy/15 pb-3">
                <h2 className="font-display text-2xl text-cocoa">Rincian Pesanan</h2>
                <span className="text-[9px] uppercase tracking-[0.18em] text-cocoa/40">
                  {order.items.length} jenis
                </span>
              </div>
              <ul className="divide-y divide-burgundy/10">
                {order.items.map((item) => (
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
                    <div className="flex flex-1 items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl leading-tight text-cocoa">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-cocoa/40">
                          {item.quantity} × {formatRupiah(item.price)}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-burgundy">
                        {formatRupiah(item.price * item.quantity)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-burgundy/15 pt-4 text-xs text-cocoa/60">
                <div className="flex items-baseline justify-between gap-4">
                  <span>Subtotal</span>
                  <span className="text-cocoa">{formatRupiah(order.subtotal)}</span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>Pengiriman · {SHIPPING_OPTIONS[order.shipping_method]?.label}</span>
                  <span className="text-cocoa">
                    {order.shipping_cost === 0
                      ? "Gratis"
                      : formatRupiah(order.shipping_cost)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-burgundy/10 pt-3">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-cocoa/45">
                    Total
                  </span>
                  <span className="font-display text-3xl text-burgundy">
                    {formatRupiah(order.total)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="border-b border-burgundy/15 pb-3 font-display text-2xl text-cocoa">
                Status Pesanan
              </h2>
              {cancelled ? (
                <p className="mt-5 border border-terracotta/30 bg-terracotta/5 px-4 py-3 text-xs leading-6 text-terracotta">
                  Pesanan ini telah dibatalkan. Silakan hubungi kami melalui
                  formulir kontak apabila Anda memerlukan bantuan.
                </p>
              ) : (
                <ol className="mt-6 grid gap-4 sm:grid-cols-4">
                  {STEPS.map((step, index) => {
                    const done = currentStep >= index;
                    return (
                      <li key={step.key} className="relative">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                            done
                              ? "border-burgundy bg-burgundy text-ivory"
                              : "border-burgundy/20 text-cocoa/30"
                          }`}
                        >
                          {done ? (
                            <CheckIcon className="h-3.5 w-3.5" />
                          ) : (
                            <span className="text-[10px]">{index + 1}</span>
                          )}
                        </div>
                        <p
                          className={`mt-2 text-[9px] uppercase tracking-[0.14em] ${
                            done ? "text-burgundy" : "text-cocoa/35"
                          }`}
                        >
                          {step.label}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <div className="border border-burgundy/15 bg-paper p-6">
              <h2 className="font-display text-2xl text-cocoa">Pembayaran</h2>

              {order.payment_method === "cod" ? (
                <div className="mt-4">
                  <StatusBadge status={order.payment_status} payment />
                  <p className="mt-4 text-sm leading-7 text-cocoa/60">
                    Pembayaran dilakukan saat pesanan diterima. Tim kami akan
                    menghubungi Anda melalui email atau telepon untuk konfirmasi
                    pengiriman.
                  </p>
                </div>
              ) : order.payment_status === "paid" ? (
                <div className="mt-4">
                  <StatusBadge status="paid" payment />
                  <p className="mt-4 text-sm leading-7 text-cocoa/60">
                    Pembayaran pesanan ini sudah tercatat lunas. Terima kasih.
                  </p>
                </div>
              ) : order.payment_status === "awaiting_confirmation" ? (
                <div className="mt-4">
                  <StatusBadge status="awaiting_confirmation" payment />
                  <p className="mt-4 text-sm leading-7 text-cocoa/60">
                    Konfirmasi pembayaran Anda sedang kami periksa. Kami akan
                    mengirim pembaruan melalui email yang Anda cantumkan.
                  </p>
                </div>
              ) : (
                <div className="mt-4">
                  <StatusBadge status="pending" payment />
                  <p className="mt-4 text-sm leading-7 text-cocoa/60">
                    Selesaikan pembayaran untuk pesanan{" "}
                    <span className="font-mono text-xs text-cocoa">{order.code}</span>.
                  </p>

                  {bank.configured ? (
                    <dl className="mt-5 divide-y divide-burgundy/10 border-y border-burgundy/10 text-sm">
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-cocoa/40">
                          Bank
                        </dt>
                        <dd className="font-medium text-cocoa">{bank.bankName}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-cocoa/40">
                          Nomor
                        </dt>
                        <dd className="font-mono text-sm text-burgundy">
                          {bank.accountNumber}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-cocoa/40">
                          Atas Nama
                        </dt>
                        <dd className="text-cocoa">{bank.accountName}</dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className="text-[9px] uppercase tracking-[0.16em] text-cocoa/40">
                          Jumlah
                        </dt>
                        <dd className="font-display text-xl text-burgundy">
                          {formatRupiah(order.total)}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="mt-5 border border-gold/30 bg-ivory px-4 py-3 text-[11px] leading-6 text-cocoa/55">
                      Instruksi pembayaran akan dikirim melalui email yang Anda
                      cantumkan. Anda juga dapat menghubungi kami melalui{" "}
                      <Link href="/#contact" className="link-underline">
                        formulir kontak
                      </Link>
                      .
                    </p>
                  )}

                  {bank.configured && <OrderActions code={order.code} />}
                </div>
              )}
            </div>

            <div className="border border-burgundy/15 p-6">
              <h2 className="font-display text-2xl text-cocoa">Penerima</h2>
              <dl className="mt-4 space-y-3 text-xs leading-6 text-cocoa/60">
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
                    Nama
                  </dt>
                  <dd className="text-cocoa">{order.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
                    Email
                  </dt>
                  <dd>{order.customer_email}</dd>
                </div>
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
                    Telepon
                  </dt>
                  <dd>{order.customer_phone}</dd>
                </div>
                <div>
                  <dt className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
                    {pickup ? "Pengambilan" : "Alamat"}
                  </dt>
                  <dd>
                    {order.address}
                    <br />
                    {order.city} {order.postal_code}
                  </dd>
                </div>
                {order.notes ? (
                  <div>
                    <dt className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
                      Catatan
                    </dt>
                    <dd className="italic">{order.notes}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <OrnamentDivider />
            <Link href="/#collection" className="btn btn-outline w-full">
              Lanjut Belanja
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </aside>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
