import Link from "next/link";
import { BrandMark, Wordmark } from "@/components/brand";
import { CATEGORIES } from "@/lib/categories";
import { navLinks, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-burgundy text-ivory">
      <div
        className="pattern-kawung-gold pointer-events-none absolute inset-0 opacity-40"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-gold/15" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full border border-gold/10" aria-hidden="true" />

      <div className="shell relative pb-8 pt-16 md:pt-20">
        <div className="grid gap-12 border-b border-ivory/15 pb-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 text-gold-light">
              <BrandMark className="h-11 w-11" />
              <Wordmark tone="light" />
            </div>
            <p className="mt-6 font-display text-2xl italic leading-snug text-ivory/90">
              “{site.tagline}.”
            </p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-ivory/55">
              Kue kering artisan yang merayakan kekayaan rasa dan tradisi kuliner
              Indonesia — dibuat dengan tangan, dalam jumlah terbatas.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-6">
            <h2 className="eyebrow text-gold-light">Explore</h2>
            <ul className="mt-5 space-y-3 text-sm text-ivory/65">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-gold-light">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="eyebrow text-gold-light">Collection</h2>
            <ul className="mt-5 space-y-3 text-sm text-ivory/65">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/?category=${encodeURIComponent(category)}#collection`}
                    className="transition-colors hover:text-gold-light"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="eyebrow text-gold-light">Order</h2>
            <ul className="mt-5 space-y-3 text-sm text-ivory/65">
              <li>
                <Link href="/checkout" className="transition-colors hover:text-gold-light">
                  Keranjang &amp; Checkout
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="transition-colors hover:text-gold-light">
                  Pertanyaan &amp; Hampers
                </Link>
              </li>
              <li>
                <Link href="/manage" className="transition-colors hover:text-gold-light">
                  Product Management
                </Link>
              </li>
              <li>
                <Link href="/credits" className="transition-colors hover:text-gold-light">
                  Kredit Visual
                </Link>
              </li>
            </ul>
            <p className="mt-5 max-w-[15rem] text-[10px] leading-5 text-ivory/40">
              Pesanan diproses pada hari kerja. Konfirmasi dikirim melalui email.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-7 text-[10px] uppercase tracking-[0.16em] text-ivory/40 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Panganara · Indonesian Heritage Luxury Cookies</p>
          <p className="text-ivory/35">
            Dibuat oleh {site.student.name} · NIM {site.student.nim}
          </p>
        </div>
      </div>
    </footer>
  );
}
