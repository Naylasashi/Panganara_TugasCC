"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/brand";
import { ArrowRight } from "@/components/icons";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error || "Kata sandi salah.");
        setStatus("idle");
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat menghubungi server. Coba lagi.");
      setStatus("idle");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-6 py-20">
      <div className="w-full max-w-md border border-burgundy/15 bg-paper p-8 md:p-10">
        <div className="flex items-center gap-3 text-burgundy">
          <BrandMark className="h-9 w-9" />
          <span className="font-display text-sm tracking-[0.3em]">PANGANARA</span>
        </div>
        <p className="eyebrow mt-8 text-gold">Atelier Access</p>
        <h1 className="mt-3 font-display text-4xl font-light leading-none text-cocoa">
          Masuk ke <span className="italic text-burgundy">atelier.</span>
        </h1>
        <p className="mt-4 text-sm leading-6 text-cocoa/55">
          Halaman ini digunakan untuk mengelola katalog dan pesanan.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-password" className="label">
              Kata Sandi
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input mt-2"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p role="alert" className="border border-terracotta/30 bg-terracotta/5 px-4 py-3 text-xs leading-6 text-terracotta">
              {error}
            </p>
          )}

          <button type="submit" disabled={status === "submitting"} className="btn btn-primary w-full">
            {status === "submitting" ? "Memeriksa..." : "Masuk"}
            {status !== "submitting" && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </form>
      </div>
    </div>
  );
}
