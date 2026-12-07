"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark, Wordmark } from "@/components/brand";
import { CartButton } from "@/components/cart/cart-button";
import { navLinks, site } from "@/lib/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-burgundy text-ivory">
        <div className="shell flex h-9 items-center justify-between gap-4">
          <p className="eyebrow text-[8px] tracking-[0.26em] text-ivory/70 sm:text-[9px]">
            Handcrafted in small batches
          </p>
          <p className="eyebrow hidden text-[8px] tracking-[0.3em] text-gold-light sm:block sm:text-[9px]">
            {site.tagline}
          </p>
          <p className="eyebrow text-[8px] tracking-[0.24em] text-ivory/55 sm:text-[9px]">
            Est. 2026 · Indonesia
          </p>
        </div>
      </div>

      <div
        className={`border-b border-burgundy/15 transition-colors duration-300 ${
          scrolled
            ? "bg-ivory/95 shadow-[0_12px_30px_-28px_rgba(52,37,31,0.7)] backdrop-blur-md"
            : "bg-ivory"
        }`}
      >
        <div className="shell flex h-[76px] items-center justify-between gap-4">
          <Link
            href="/#home"
            className="group flex items-center gap-3.5"
            aria-label="Panganara — kembali ke beranda"
          >
            <BrandMark className="h-9 w-9 text-burgundy transition-colors duration-300 group-hover:text-gold" />
            <Wordmark />
          </Link>

          <div className="flex items-center gap-3 lg:gap-7">
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group relative py-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-cocoa/80 transition-colors hover:text-burgundy"
                >
                  {link.label}
                  <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
                </Link>
              ))}
            </nav>

            <CartButton />

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center border border-burgundy/20 text-burgundy lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Tutup menu" : "Buka menu"}
            >
              <span className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 top-0 h-px w-5 bg-current transition-transform duration-300 ${
                    open ? "translate-y-[5.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute left-0 top-[5.5px] h-px w-5 bg-current transition-opacity duration-300 ${
                    open ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`absolute left-0 top-[11px] h-px w-5 bg-current transition-transform duration-300 ${
                    open ? "-translate-y-[5.5px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div
          id="mobile-navigation"
          className="fixed inset-x-0 bottom-0 top-[112px] z-40 overflow-y-auto bg-burgundy text-ivory lg:hidden"
        >
          <div className="pattern-kawung-gold absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="shell relative flex min-h-full flex-col justify-between py-10">
            <nav className="flex flex-col" aria-label="Navigasi mobile">
              {navLinks.map(
                (link, index) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline justify-between border-b border-ivory/15 py-5"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-sans text-[9px] tracking-[0.2em] text-gold-light/70">
                        0{index + 1}
                      </span>
                      <span className="font-display text-3xl tracking-wide text-ivory transition-colors group-hover:text-gold-light">
                        {link.label}
                      </span>
                    </span>
                    <span className="text-gold-light/60 transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                ),
              )}
            </nav>

            <div className="mt-12 space-y-6">
              <div className="flex items-center gap-3 text-gold-light">
                <BrandMark className="h-8 w-8" />
                <span className="font-display text-sm tracking-[0.3em]">PANGANARA</span>
              </div>
              <p className="max-w-xs font-display text-xl italic leading-relaxed text-ivory/80">
                “A Taste of Indonesian Heritage.”
              </p>
              <div className="border-t border-ivory/15 pt-5 text-[10px] uppercase tracking-[0.18em] text-ivory/55">
                <p>Handcrafted in small batches</p>
                <p className="mt-1">Indonesian Heritage Cookies</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
