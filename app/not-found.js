import Link from "next/link";
import { BrandMark, OrnamentDivider } from "@/components/brand";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="shell relative max-w-2xl text-center">
        <BrandMark className="mx-auto h-12 w-12 text-gold" />
        <p className="eyebrow mt-8 text-burgundy">404 · Halaman tidak ditemukan</p>
        <h1 className="mt-5 font-display text-[clamp(3rem,8vw,5.5rem)] font-light leading-[0.9] text-cocoa">
          Sepertinya <span className="italic text-burgundy">tersesat.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-cocoa/55">
          Halaman yang Anda cari tidak tersedia. Kembali ke beranda untuk
          menjelajahi koleksi Panganara.
        </p>
        <OrnamentDivider className="mt-8" />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Kembali ke Beranda
          </Link>
          <Link href="/#collection" className="btn btn-outline">
            Lihat Koleksi
          </Link>
        </div>
      </div>
    </section>
  );
}
