import Image from "next/image";
import Link from "next/link";
import { BrandMark, CornerOrnament, OrnamentDivider, Seal } from "@/components/brand";
import { Collection } from "@/components/collection";
import { ContactForm } from "@/components/contact-form";
import { DatabaseNotice } from "@/components/database-notice";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SiteFooter } from "@/components/site-footer";
import { CATEGORIES } from "@/lib/categories";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { formatRupiah } from "@/lib/format";
import { listProducts } from "@/lib/products";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "PANGANARA — A Taste of Indonesian Heritage",
  description: site.description,
  alternates: { canonical: "/" },
};

const marqueeItems = [
  "Butter premium",
  "Resep warisan",
  "Batch kecil",
  "Buatan tangan",
  "Bahan pilihan",
  "Kemasan hadiah",
];

const craftSteps = [
  {
    number: "01",
    title: "Bahan yang dipilih",
    description:
      "Butter, tepung, dan bahan pendamping dipilih untuk rasa yang bersih dan tekstur yang tepat.",
    image: "/images/choco-chip.jpg",
    alt: "Ilustrasi bahan cokelat untuk cookies",
  },
  {
    number: "02",
    title: "Dibentuk dengan tangan",
    description:
      "Setiap kue dibentuk satu per satu, menjaga karakter dan detail yang tidak bisa diseragamkan mesin.",
    image: "/images/semprit.jpg",
    alt: "Ilustrasi kue semprit berbentuk bunga",
  },
  {
    number: "03",
    title: "Dipanggang perlahan",
    description:
      "Suhu dan waktu dijaga agar warna, aroma, dan tekstur mencapai titik terbaiknya.",
    image: "/images/kastengel.jpg",
    alt: "Ilustrasi kastengel keju yang dipanggang",
  },
  {
    number: "04",
    title: "Disajikan sebagai warisan",
    description:
      "Dikemas dengan tenang dan rapi — siap menjadi hadiah, sajian tamu, atau teman berbincang.",
    image: "/images/hero-wm.jpg",
    alt: "Ilustrasi aneka kue kering Indonesia",
  },
];

export default async function HomePage({ searchParams }) {
  const params = await searchParams;
  const requestedCategory =
    typeof params?.category === "string" ? params.category : "";
  const activeCategory = CATEGORIES.includes(requestedCategory)
    ? requestedCategory
    : "";

  let products = [];
  let dbStatus = "ok";

  try {
    products = await listProducts();
  } catch (error) {
    dbStatus =
      error instanceof DatabaseNotConfiguredError ? "not_configured" : "error";
    console.error(
      "[panganara] Gagal memuat produk:",
      error?.name || "Error",
      error?.code || "",
    );
  }

  const featured =
    products.find((product) => product.name === "Nastar Klasik") ?? products[0];

  return (
    <>
      <section id="home" className="relative isolate overflow-hidden">
        <div
          className="pattern-kawung pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-40 top-10 h-[34rem] w-[34rem] rounded-full bg-gold/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full border border-gold/20"
          aria-hidden="true"
        />

        <div className="shell relative grid items-center gap-14 pb-20 pt-12 lg:min-h-[calc(100svh-112px)] lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-24 lg:pt-16">
          <div className="max-w-[36rem]">
            <div className="animate-rise">
              <p className="eyebrow flex items-center gap-3 text-burgundy">
                <span className="h-px w-10 bg-gold" aria-hidden="true" />
                Artisan Cookies · Indonesia
              </p>

              <h1 className="mt-7 font-display text-[clamp(3.4rem,7.3vw,6.6rem)] font-light leading-[0.88] tracking-[-0.025em] text-cocoa">
                Warisan rasa,
                <br />
                <span className="italic text-burgundy">sentuhan keanggunan.</span>
              </h1>

              <div className="mt-8 flex items-center gap-4">
                <span className="h-px w-8 bg-burgundy/30" aria-hidden="true" />
                <p className="eyebrow text-terracotta">{site.tagline}</p>
              </div>

              <p className="mt-6 max-w-md text-[15px] leading-7 text-cocoa/65">
                Kue kering artisan yang lahir dari resep warisan Nusantara —
                dipanggang perlahan, dalam batch kecil, untuk momen yang layak
                dikenang.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="#collection" className="btn btn-primary">
                  Explore Collection
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="#story" className="btn btn-outline">
                  Our Story
                </Link>
              </div>

              <dl className="mt-12 grid max-w-md grid-cols-3 gap-5 border-t border-burgundy/15 pt-6">
                {[
                  { term: "Batch", detail: "Kecil & terbatas" },
                  { term: "Bahan", detail: "Dipilih dengan teliti" },
                  { term: "Resep", detail: "Warisan Nusantara" },
                ].map((item) => (
                  <div key={item.term}>
                    <dt className="eyebrow text-cocoa/40">{item.term}</dt>
                    <dd className="mt-2 font-display text-base leading-tight text-cocoa/80">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem] animate-rise [animation-delay:180ms]">
            <div
              className="absolute -inset-4 rounded-t-[999px] rounded-b-[12px] border border-gold/40 md:-inset-5"
              aria-hidden="true"
            />
            <div
              className="absolute -left-10 bottom-16 hidden h-32 w-32 rounded-full border border-burgundy/15 md:block"
              aria-hidden="true"
            />

            <div className="arch relative aspect-[4/5] overflow-hidden bg-burgundy">
              <div
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#7a3a42_0%,_#54242b_45%,_#331519_100%)]"
                aria-hidden="true"
              />
              <div className="pattern-kawung-gold pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
              <div
                className="pointer-events-none absolute inset-6 rounded-t-[999px] rounded-b-[8px] border border-gold/25 md:inset-8"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-10 rounded-t-[999px] rounded-b-[6px] border border-gold/10 md:inset-12"
                aria-hidden="true"
              />

              <div className="relative flex h-full flex-col items-center justify-center px-10 py-16 text-center text-ivory md:px-14">
                <p className="eyebrow text-gold-light/80">Indonesian Heritage Cookies</p>
                <BrandMark className="mt-7 h-16 w-16 text-gold-light md:h-20 md:w-20" strokeWidth={0.9} />
                <p className="mt-8 font-display text-[clamp(2.4rem,5vw,3.8rem)] leading-[0.95] tracking-[0.08em] text-ivory">
                  PANGANARA
                </p>
                <div className="mt-6 flex items-center gap-4">
                  <span className="h-px w-10 bg-gold/50" aria-hidden="true" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" aria-hidden="true" />
                  <span className="h-px w-10 bg-gold/50" aria-hidden="true" />
                </div>
                <p className="mt-6 max-w-[16rem] font-display text-xl italic leading-snug text-ivory/85 md:text-2xl">
                  “{site.tagline}”
                </p>
                <p className="mt-8 text-[8px] uppercase tracking-[0.34em] text-gold-light/55">
                  Small batch · Handcrafted · Since 2026
                </p>
              </div>

              <div className="pointer-events-none absolute left-6 top-6 h-10 w-10 border-l border-t border-gold/35" aria-hidden="true" />
              <div className="pointer-events-none absolute right-6 top-6 h-10 w-10 border-r border-t border-gold/35" aria-hidden="true" />
              <div className="pointer-events-none absolute bottom-6 left-6 h-10 w-10 border-b border-l border-gold/35" aria-hidden="true" />
              <div className="pointer-events-none absolute bottom-6 right-6 h-10 w-10 border-b border-r border-gold/35" aria-hidden="true" />
            </div>

            <div className="absolute -right-3 -top-7 text-burgundy md:-right-8 md:-top-9">
              <Seal className="h-24 w-24 md:h-32 md:w-32" />
            </div>

            {featured && (
              <div className="absolute -bottom-7 -left-2 w-[15rem] border border-gold/40 bg-ivory/95 p-5 backdrop-blur-sm md:-left-10 md:w-[16.5rem]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.26em] text-gold">
                      Signature
                    </p>
                    <p className="mt-1.5 font-display text-xl leading-none text-cocoa">
                      {featured.name}
                    </p>
                    <p className="mt-2 text-[10px] tracking-[0.08em] text-burgundy">
                      {formatRupiah(featured.price)} · 250 g
                    </p>
                  </div>
                  <Link
                    href="#collection"
                    aria-label={`Lihat ${featured.name} di koleksi`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-burgundy/25 text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy hover:text-ivory"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}

            <div className="absolute -right-12 top-1/2 hidden -translate-y-1/2 rotate-90 lg:block">
              <p className="text-[8px] uppercase tracking-[0.42em] text-cocoa/35">
                Baked with intention
              </p>
            </div>
          </div>
        </div>

        <div className="border-y border-burgundy/15 bg-burgundy text-gold-light">
          <div className="marquee py-3.5">
            <div className="marquee-track">
              {[0, 1].map((group) => (
                <div key={group} className="flex shrink-0 items-center" aria-hidden={group === 1}>
                  {marqueeItems.map((item) => (
                    <span key={`${group}-${item}`} className="flex items-center gap-7 px-7">
                      <span className="text-[9px] uppercase tracking-[0.3em]">{item}</span>
                      <BrandMark className="h-3.5 w-3.5 opacity-50" strokeWidth={1.6} />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {dbStatus !== "ok" && (
        <div className="shell py-10">
          <DatabaseNotice kind={dbStatus} />
        </div>
      )}

      {featured && (
        <section className="relative overflow-hidden py-20 md:py-28">
          <div className="shell grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
            <Reveal className="relative order-2 mx-auto w-full max-w-[31rem] lg:order-1">
              <div
                className="absolute -left-4 -top-4 h-full w-full border border-gold/50"
                aria-hidden="true"
              />
              <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                <Image
                  src={featured.image_url}
                  alt={`Ilustrasi ${featured.name}`}
                  fill
                  sizes="(max-width: 1024px) 90vw, 38vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa/20 to-transparent" aria-hidden="true" />
              </div>
              <div className="absolute -bottom-5 -right-3 bg-burgundy px-5 py-4 text-ivory md:-right-6">
                <p className="text-[8px] uppercase tracking-[0.28em] text-gold-light">
                  Signature
                </p>
                <p className="mt-1 font-display text-2xl leading-none">No. 01</p>
              </div>
            </Reveal>

            <Reveal delay={100} className="order-1 lg:order-2">
              <p className="eyebrow flex items-center gap-3 text-burgundy">
                <span className="h-px w-8 bg-gold" aria-hidden="true" />
                The Signature
              </p>
              <h2 className="mt-5 font-display text-[clamp(2.6rem,5vw,4.8rem)] font-light leading-[0.95] tracking-[-0.02em] text-cocoa">
                {featured.name}
              </h2>
              <p className="mt-5 max-w-lg text-[15px] leading-7 text-cocoa/65">
                {featured.description}
              </p>

              <div className="mt-8 flex items-baseline gap-4 border-b border-burgundy/15 pb-5">
                <p className="font-display text-3xl text-burgundy">
                  {formatRupiah(featured.price)}
                </p>
                <span className="text-[10px] uppercase tracking-[0.2em] text-cocoa/40">
                  per kemasan 250 g
                </span>
              </div>

              <dl className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  ["Karakter", "Lembut, hangat"],
                  ["Aroma", "Butter & vanilla"],
                  ["Penyajian", "Teh atau kopi"],
                ].map(([term, detail]) => (
                  <div key={term}>
                    <dt className="text-[9px] uppercase tracking-[0.22em] text-cocoa/40">
                      {term}
                    </dt>
                    <dd className="mt-1.5 font-display text-base text-cocoa/85">{detail}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="#collection" className="btn btn-primary">
                  Lihat Semua Koleksi
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="#craft" className="btn btn-outline">
                  Proses Kami
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <section id="story" className="relative overflow-hidden border-y border-burgundy/10 bg-ivory-deep py-20 md:py-28">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="shell relative grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-8">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="Our Story"
              title="Dari dapur warisan,"
              accent="untuk meja masa kini."
            />
            <div className="mt-7 space-y-5 text-sm leading-7 text-cocoa/65 md:text-[15px]">
              <p>
                Panganara lahir dari keyakinan sederhana: kekayaan rasa Indonesia
                layak hadir dalam sajian yang anggun, tanpa kehilangan akarnya.
              </p>
              <p>
                Kami merawat resep keluarga, memilih bahan dengan tenang, dan
                memanggang dalam jumlah kecil. Setiap kue adalah undangan untuk
                memperlambat waktu — menikmati rasa, cerita, dan kehangatan yang
                diwariskan.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-4">
              <BrandMark className="h-9 w-9 text-gold" />
              <div>
                <p className="font-display text-2xl italic leading-none text-burgundy">Panganara</p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.24em] text-cocoa/40">
                  Indonesian heritage luxury cookies
                </p>
              </div>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-burgundy/15 pt-6">
              {[
                [String(products.length).padStart(2, "0"), "Varian koleksi"],
                ["250 g", "Per kemasan"],
                ["Small", "Batch produksi"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-display text-2xl leading-none text-burgundy md:text-3xl">
                    {value}
                  </dt>
                  <dd className="mt-2 text-[9px] uppercase tracking-[0.16em] text-cocoa/45">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-7 lg:pl-14">
            <div className="relative mx-auto max-w-[36rem]">
              <div className="relative aspect-[4/5] overflow-hidden bg-sand arch-soft">
                <Image
                  src="/images/hero-wm.jpg"
                  alt="Ilustrasi aneka kue kering khas Indonesia"
                  fill
                  sizes="(max-width: 1024px) 90vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa/30 to-transparent" aria-hidden="true" />
                <p className="absolute bottom-5 left-5 text-[8px] uppercase tracking-[0.24em] text-ivory/70">
                  Koleksi warisan · Indonesia
                </p>
              </div>

              <div className="absolute -bottom-8 -left-2 w-40 border-4 border-ivory bg-sand md:-left-8 md:w-52">
                <div className="relative aspect-square">
                  <Image
                    src="/images/putri-salju.jpg"
                    alt="Ilustrasi putri salju bertabur gula halus"
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="absolute -right-6 top-8 hidden rotate-90 xl:block">
                <p className="text-[8px] uppercase tracking-[0.42em] text-cocoa/35">
                  Tradition · Craft · Time
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-burgundy py-20 text-ivory md:py-28">
        <div className="pattern-parang pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-burgundy-deep/60 blur-3xl"
          aria-hidden="true"
        />
        <CornerOrnament className="absolute left-6 top-6 h-16 w-16 text-gold/40 md:left-10 md:top-10" />
        <CornerOrnament className="absolute bottom-6 right-6 h-16 w-16 rotate-180 text-gold/40 md:bottom-10 md:right-10" />

        <Reveal className="shell relative text-center">
          <p className="eyebrow text-gold-light">Filosofi Panganara</p>
          <blockquote className="mx-auto mt-8 max-w-4xl font-display text-[clamp(2.1rem,5vw,4.3rem)] font-light leading-[1.05] tracking-[-0.015em] text-ivory">
            “Kemewahan sejati bukan tentang kemegahan, melainkan tentang{" "}
            <span className="italic text-gold-light">rasa yang diwariskan.</span>”
          </blockquote>
          <OrnamentDivider className="mt-10" tone="light" />

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-px border border-ivory/15 bg-ivory/15 sm:grid-cols-3">
            {[
              ["Traditional", "Akar rasa Nusantara"],
              ["Artisan", "Dibuat dengan tangan"],
              ["Timeless", "Layak dikenang"],
            ].map(([title, detail]) => (
              <div key={title} className="bg-burgundy px-6 py-6">
                <p className="font-display text-xl italic text-gold-light">{title}</p>
                <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-ivory/45">
                  {detail}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <Collection products={products} activeCategory={activeCategory} />

      <section
        id="hampers"
        className="relative overflow-hidden border-t border-burgundy/10 bg-paper py-16 md:py-20"
      >
        <div
          className="pattern-kawung pointer-events-none absolute inset-0 opacity-25"
          aria-hidden="true"
        />
        <div className="shell relative grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-burgundy">
              <span className="h-px w-8 bg-gold" aria-hidden="true" />
              Hampers &amp; Gifting
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] font-light leading-[0.98] tracking-[-0.02em] text-cocoa">
              Hadiah yang membawa{" "}
              <span className="italic text-burgundy">cerita.</span>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-cocoa/65">
              Rangkaian kue kering pilihan dalam kemasan yang tenang dan rapi —
              untuk hari raya, ucapan terima kasih, atau meja pertemuan. Susun
              hampers sesuai kebutuhan Anda, mulai dari empat kemasan.
            </p>
            <ul className="mt-7 grid gap-3 text-[12px] text-cocoa/60 sm:grid-cols-3">
              {[
                "Pilihan 4–12 kemasan",
                "Kartu ucapan",
                "Pengiriman terjadwal",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 border-t border-burgundy/15 pt-3"
                >
                  <span
                    className="h-1.5 w-1.5 rotate-45 bg-gold"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-4 lg:col-start-9">
            <div className="border border-gold/35 bg-ivory p-7 text-center md:p-8">
              <BrandMark className="mx-auto h-10 w-10 text-gold" />
              <p className="mt-5 font-display text-2xl italic leading-snug text-burgundy">
                “Setiap kemasan membawa cerita.”
              </p>
              <p className="mt-4 text-[11px] leading-6 text-cocoa/50">
                Ceritakan jumlah, momen, dan kebutuhan pengiriman. Kami bantu
                menyusunnya.
              </p>
              <Link
                href="#contact"
                className="btn btn-primary mt-6 w-full justify-center"
              >
                Konsultasi Hampers
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>


      <section id="craft" className="relative overflow-hidden border-t border-burgundy/10 bg-ivory-deep py-20 md:py-28">
        <div className="shell">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="The Craft"
              title="Waktu, tangan,"
              accent="dan kesabaran."
              description="Kami percaya kualitas tidak bisa dipercepat. Empat langkah sederhana ini menjaga rasa tetap jujur."
            />
            <p className="eyebrow shrink-0 text-cocoa/35">01 — 04</p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {craftSteps.map((step, index) => (
              <Reveal
                key={step.number}
                delay={index * 90}
                className={index % 2 === 1 ? "lg:mt-14" : ""}
              >
                <div className="group">
                  <div className="relative aspect-[3/4] overflow-hidden bg-sand">
                    <Image
                      src={step.image}
                      alt={step.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 24vw"
                      className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-cocoa/35 to-transparent" aria-hidden="true" />
                    <span className="absolute right-4 top-3 font-display text-3xl italic text-ivory/85">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl leading-tight text-cocoa">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-6 text-cocoa/55">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="relative overflow-hidden bg-paper py-20 md:py-28">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="shell relative grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="Contact"
              title="Mari merayakan"
              accent="rasa warisan."
              description="Panganara menerima pesan untuk pemesanan, hampers, dan kerja sama. Sampaikan kebutuhan Anda — kami akan menindaklanjuti melalui email."
            />

            <div className="mt-9 space-y-4 border-t border-burgundy/15 pt-6">
              {[
                ["Pemesanan", "Koleksi reguler & hampers"],
                ["Kemitraan", "Kafe, hotel, dan acara privat"],
                ["Respon", "Melalui email yang Anda cantumkan"],
              ].map(([term, detail]) => (
                <div key={term} className="flex items-baseline justify-between gap-4">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-cocoa/40">{term}</p>
                  <p className="text-right font-display text-base text-cocoa/80">{detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-start gap-3 border border-gold/30 bg-ivory/60 p-4">
              <BrandMark className="mt-0.5 h-6 w-6 shrink-0 text-gold" />
              <p className="text-[10.5px] leading-5 text-cocoa/50">
                Sampaikan kebutuhan Anda — pesanan reguler, hampers, atau
                kerja sama. Kami akan membalas melalui email yang Anda cantumkan.
              </p>
            </div>
          </Reveal>

          <Reveal delay={120} className="lg:col-span-6 lg:col-start-7">
            <div className="border border-burgundy/15 bg-ivory p-6 md:p-9">
              <p className="eyebrow text-burgundy">Kirim Pesan</p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
