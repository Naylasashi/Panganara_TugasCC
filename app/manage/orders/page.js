import Link from "next/link";
import { isAdmin } from "@/lib/admin";
import { BrandMark } from "@/components/brand";
import { DatabaseNotice } from "@/components/database-notice";
import { AdminLogin } from "@/components/manage/admin-login";
import { ManageNav } from "@/components/manage/manage-nav";
import { OrderManager } from "@/components/manage/order-manager";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { listOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pesanan",
  description: "Pantau dan kelola pesanan Panganara.",
  robots: { index: false, follow: false },
};

export default async function ManageOrdersPage() {
  if (!(await isAdmin())) {
    return <AdminLogin />;
  }

  let orders = [];
  let errorKind = null;

  try {
    orders = await listOrders();
  } catch (error) {
    errorKind =
      error instanceof DatabaseNotConfiguredError ? "not_configured" : "error";
    console.error(
      "[manage/orders] Gagal memuat pesanan:",
      error?.name || "Error",
      error?.code || "",
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      <section className="relative overflow-hidden border-b border-burgundy/15">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
        <div className="shell relative py-12 md:py-16">
          <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-cocoa/40">
            <Link href="/" className="transition-colors hover:text-burgundy">
              Beranda
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/manage" className="transition-colors hover:text-burgundy">
              Product Management
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-burgundy">Pesanan</span>
          </div>

          <p className="eyebrow mt-8 flex items-center gap-3 text-burgundy">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Panganara Atelier
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.8rem,6vw,5rem)] font-light leading-[0.92] tracking-[-0.02em] text-cocoa">
            Pesanan <span className="italic text-burgundy">masuk.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-cocoa/60">
            Pantau pesanan terbaru, perbarui status pembayaran, dan tandai
            pesanan yang sudah diproses atau dikirim.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-12">
        <ManageNav active="/manage/orders" />
        {errorKind ? (
          <div className="shell mt-8">
            <DatabaseNotice />
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/manage" className="btn btn-outline">
                Kembali ke Produk
              </Link>
            </div>
          </div>
        ) : (
          <OrderManager initialOrders={orders} />
        )}
      </section>

      <footer className="border-t border-burgundy/15">
        <div className="shell flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <BrandMark className="h-7 w-7 text-burgundy" />
            <div>
              <p className="font-display text-sm tracking-[0.28em] text-burgundy">PANGANARA</p>
              <p className="mt-0.5 text-[8px] uppercase tracking-[0.2em] text-cocoa/40">
                Indonesian Heritage Luxury Cookies
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[9px] uppercase tracking-[0.16em] text-cocoa/45">
            <Link href="/" className="transition-colors hover:text-burgundy">
              Lihat Situs
            </Link>
            <Link href="/credits" className="transition-colors hover:text-burgundy">
              Kredit Visual
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
