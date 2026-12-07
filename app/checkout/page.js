import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { SiteFooter } from "@/components/site-footer";

export const metadata = {
  title: "Checkout",
  description: "Selesaikan pesanan kue kering Panganara.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-burgundy/15 py-14 md:py-20">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="shell relative">
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-cocoa/40">
            <Link href="/" className="transition-colors hover:text-burgundy">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-burgundy">Checkout</span>
          </div>
          <p className="eyebrow mt-8 flex items-center gap-3 text-burgundy">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Checkout
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.6rem,6vw,4.6rem)] font-light leading-[0.95] text-cocoa">
            Selesaikan <span className="italic text-burgundy">pesanan Anda.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cocoa/55">
            Lengkapi data penerima dan pilih metode pengiriman serta pembayaran.
            Pesanan Anda akan tercatat setelah formulir dikirim.
          </p>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <CheckoutForm />
      </section>

      <SiteFooter />
    </>
  );
}
