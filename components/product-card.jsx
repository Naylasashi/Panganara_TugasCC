"use client";

import Image from "next/image";
import { useCart } from "@/components/cart/cart-provider";
import { ArrowUpRight, PlusIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";

const ASPECTS = [
  "aspect-[3/4]",
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[4/5]",
  "aspect-[3/4]",
  "aspect-square",
  "aspect-[4/5]",
  "aspect-[3/4]",
];

export function ProductCard({ product, index = 0 }) {
  const aspect = ASPECTS[index % ASPECTS.length];
  const { addItem } = useCart();

  return (
    <article className="product-card group mb-8 break-inside-avoid md:mb-10">
      <div
        className={`product-media relative overflow-hidden border border-burgundy/10 bg-sand/50 ${aspect}`}
      >
        <Image
          src={product.image_url}
          alt={`Ilustrasi ${product.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/45 via-transparent to-transparent opacity-70"
          aria-hidden="true"
        />
        <span className="absolute left-3 top-3 bg-ivory/95 px-3 py-1.5 text-[8px] font-medium uppercase tracking-[0.18em] text-burgundy backdrop-blur">
          {product.category}
        </span>
        <span className="absolute right-3 top-3 font-display text-xs tracking-[0.2em] text-ivory/80">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-ivory">
          <p className="text-[8px] uppercase tracking-[0.3em] text-ivory/70">
            Panganara · Small batch
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory/40 text-ivory/90 transition-colors duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-burgundy-deep">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-burgundy/15 pb-3">
        <h3 className="font-display text-[1.6rem] leading-none text-cocoa">
          {product.name}
        </h3>
        <p className="shrink-0 text-[11px] font-medium tracking-[0.08em] text-burgundy">
          {formatRupiah(product.price)}
        </p>
      </div>
      <p className="mt-3 line-clamp-2 text-[12.5px] leading-6 text-cocoa/55">
        {product.description}
      </p>
      <button
        type="button"
        onClick={() => addItem(product)}
        className="mt-3 inline-flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.18em] text-burgundy transition-colors hover:text-gold"
      >
        <PlusIcon className="h-3 w-3" />
        Tambah ke Keranjang
      </button>
    </article>
  );
}
