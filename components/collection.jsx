import Link from "next/link";
import { OrnamentDivider } from "@/components/brand";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { CATEGORIES } from "@/lib/categories";

export function Collection({ products, activeCategory }) {
  const filtered = activeCategory
    ? products.filter((product) => product.category === activeCategory)
    : products;

  return (
    <section id="collection" className="relative py-20 md:py-28">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-ivory-deep/60 to-transparent"
        aria-hidden="true"
      />
      <div className="shell relative">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="The Collection"
            title="Beragam rasa,"
            accent="satu warisan."
            description="Setiap kue dibuat dalam batch kecil dengan bahan pilihan. Pilih kategori untuk menemukan rasa yang paling sesuai dengan momen Anda."
          />
          <p className="eyebrow shrink-0 text-cocoa/40">
            {String(filtered.length).padStart(2, "0")} Produk
          </p>
        </div>

        <div className="no-scrollbar mt-10 flex gap-2 overflow-x-auto pb-2 md:mt-12">
          <FilterLink href="/#collection" active={!activeCategory}>
            Semua
          </FilterLink>
          {CATEGORIES.map((category) => (
            <FilterLink
              key={category}
              href={`/?category=${encodeURIComponent(category)}#collection`}
              active={activeCategory === category}
            >
              {category}
            </FilterLink>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="collection-grid mt-12 columns-1 gap-8 sm:columns-2 md:mt-16 lg:columns-3 xl:columns-4">
            {filtered.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-16 border border-burgundy/15 bg-paper px-6 py-16 text-center">
            <OrnamentDivider />
            <h3 className="mt-6 font-display text-3xl text-cocoa">
              {products.length === 0
                ? "Koleksi sedang disiapkan."
                : "Belum ada produk pada kategori ini."}
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-cocoa/55">
              {products.length === 0
                ? "Koleksi akan tampil di sini. Silakan kembali sebentar lagi."
                : "Silakan jelajahi kategori lain atau kembali ke seluruh koleksi."}
            </p>
            <Link href="/#collection" className="link-underline mt-7">
              Lihat semua koleksi
            </Link>
          </div>
        )}

        <div className="mt-16 flex flex-col items-center justify-between gap-5 border-t border-burgundy/15 pt-8 text-[10px] uppercase tracking-[0.2em] text-cocoa/40 md:flex-row">
          <p>Dibuat dalam batch kecil · Ketersediaan terbatas</p>
          <p>Harga dalam Rupiah · Kemasan 250 gram</p>
        </div>
      </div>
    </section>
  );
}

function FilterLink({ href, active, children }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 border px-4 py-2.5 text-[9px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
        active
          ? "border-burgundy bg-burgundy text-ivory"
          : "border-burgundy/20 text-cocoa/65 hover:border-burgundy/50 hover:text-burgundy"
      }`}
    >
      {children}
    </Link>
  );
}
