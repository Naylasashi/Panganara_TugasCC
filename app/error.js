"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error("[panganara]", error?.message || "Unexpected error");
  }, [error]);

  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="shell relative max-w-2xl text-center">
        <p className="eyebrow text-terracotta">Terjadi kendala</p>
        <h1 className="mt-5 font-display text-[clamp(2.8rem,7vw,5rem)] font-light leading-[0.95] text-cocoa">
          Sesuatu <span className="italic text-burgundy">terhenti.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-cocoa/55">
          Halaman ini mengalami kendala saat dimuat. Silakan coba kembali
          beberapa saat lagi.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => reset()} className="btn btn-primary">
            Coba Lagi
          </button>
          <Link href="/" className="btn btn-outline">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </section>
  );
}
