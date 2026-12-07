import Link from "next/link";
import { isAdmin } from "@/lib/admin";
import { BrandMark } from "@/components/brand";
import { DatabaseNotice } from "@/components/database-notice";
import { ArrowUpRight } from "@/components/icons";
import { AdminLogin } from "@/components/manage/admin-login";
import { ManageNav } from "@/components/manage/manage-nav";
import { ProductManager } from "@/components/manage/product-manager";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { listProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Product Management",
  description:
    "Kelola koleksi produk Panganara — tambah, lihat, edit, dan hapus produk.",
  robots: { index: false, follow: false },
};

export default async function ManagePage() {
  if (!(await isAdmin())) {
    return <AdminLogin />;
  }

  let products = [];
  let errorKind = null;

  try {
    products = await listProducts();
  } catch (error) {
    errorKind =
      error instanceof DatabaseNotConfiguredError ? "not_configured" : "error";
    console.error(
      "[manage] Gagal memuat produk:",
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
            <span className="text-burgundy">Product Management</span>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-3 text-burgundy">
                <span className="h-px w-8 bg-gold" aria-hidden="true" />
                Panganara Atelier
              </p>
              <h1 className="mt-5 font-display text-[clamp(2.8rem,6vw,5rem)] font-light leading-[0.92] tracking-[-0.02em] text-cocoa">
                Product
                <span className="italic text-burgundy"> Management.</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-cocoa/60">
                Kelola koleksi Panganara dari satu tempat. Setiap perubahan
                langsung tampil pada katalog.
              </p>
            </div>

            <div className="lg:col-span-5 lg:justify-self-end">
              <div className="w-full max-w-sm border border-burgundy/15 bg-paper p-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        errorKind ? "bg-terracotta" : "bg-emerald-600"
                      }`}
                      aria-hidden="true"
                    />
                    <p className="text-[9px] uppercase tracking-[0.2em] text-cocoa/50">
                      Status Katalog
                    </p>
                  </div>
                  <span className="text-[9px] uppercase tracking-[0.14em] text-cocoa/40">
                    {errorKind ? "Belum siap" : "Aktif"}
                  </span>
                </div>
                <div className="mt-4 flex items-end justify-between gap-4 border-t border-burgundy/10 pt-4">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">
                      Produk aktif
                    </p>
                    <p className="mt-1 font-display text-2xl leading-none text-cocoa">
                      {String(products.length).padStart(2, "0")}
                    </p>
                  </div>
                  <Link href="/#collection" className="link-underline !text-[8.5px]">
                    Lihat Katalog
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 md:py-12">
        <ManageNav active="/manage" />
        {errorKind ? (
          <div className="shell">
            <DatabaseNotice />
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/" className="btn btn-outline">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : (
          <ProductManager initialProducts={products} />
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
