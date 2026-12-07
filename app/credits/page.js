import Link from "next/link";
import { OrnamentDivider } from "@/components/brand";
import { SiteFooter } from "@/components/site-footer";
import { imageCredits } from "@/lib/image-credits";

export const metadata = {
  title: "Kredit Visual",
  description:
    "Atribusi foto dan lisensi visual yang digunakan pada katalog Panganara.",
  robots: { index: false, follow: true },
};

export default function CreditsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-burgundy/15 py-16 md:py-20">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="shell relative max-w-4xl">
          <Link href="/" className="link-underline">
            ← Kembali ke beranda
          </Link>
          <p className="eyebrow mt-8 flex items-center gap-3 text-burgundy">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Visual Credits
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.6rem,6vw,4.6rem)] font-light leading-[0.95] text-cocoa">
            Kredit <span className="italic text-burgundy">visual.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-cocoa/60">
            Foto produk pada katalog ini merupakan ilustrasi berlisensi terbuka
            dari Wikimedia Commons. Foto bukan merupakan dokumentasi resmi produk
            Panganara. Setiap foto tetap menjadi milik pembuatnya dengan lisensi
            sebagaimana tercantum.
          </p>
        </div>
      </section>

      <section className="shell max-w-4xl py-14">
        <ul className="divide-y divide-burgundy/15 border-y border-burgundy/15">
          {imageCredits.map((credit) => (
            <li key={credit.file} className="grid gap-3 py-6 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-5">
                <p className="font-display text-xl leading-tight text-cocoa">
                  {credit.file}
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-gold">
                  {credit.usedFor}
                </p>
              </div>
              <div className="text-xs leading-6 text-cocoa/55 md:col-span-3">
                <p>{credit.author}</p>
                <p className="text-cocoa/40">{credit.license}</p>
              </div>
              <div className="flex flex-wrap items-start gap-4 text-[10px] uppercase tracking-[0.14em] text-burgundy md:col-span-4 md:justify-end">
                <a
                  href={credit.source}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-underline !text-[9px]"
                >
                  Sumber
                </a>
                <a
                  href={credit.licenseUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-underline !text-[9px]"
                >
                  Lisensi
                </a>
              </div>
            </li>
          ))}
        </ul>

        <OrnamentDivider className="mt-12" />
        <p className="mx-auto mt-6 max-w-xl text-center text-[11px] leading-6 text-cocoa/45">
          Nama Panganara, narasi brand, komposisi tata letak, dan antarmuka
          merupakan identitas Panganara. Tidak ada klaim kepemilikan atas foto
          pihak ketiga.
        </p>
      </section>

      <SiteFooter />
    </>
  );
}
