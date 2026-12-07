"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon } from "@/components/icons";

export function OrderActions({ code }) {
  const router = useRouter();
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function confirmPayment() {
    setStatus("submitting");
    setError("");

    try {
      const response = await fetch(`/api/orders/${code}/confirm-payment`, {
        method: "POST",
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(payload.error || "Konfirmasi gagal diproses.");
        setStatus("error");
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat menghubungi server. Coba lagi.");
      setStatus("error");
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={confirmPayment}
        disabled={status === "submitting"}
        className="btn btn-primary w-full"
      >
        <CheckIcon className="h-3.5 w-3.5" />
        {status === "submitting" ? "Memproses..." : "Saya Sudah Membayar"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-[11px] leading-5 text-terracotta">
          {error}
        </p>
      )}
      <p className="mt-3 text-center text-[9px] leading-5 text-cocoa/40">
        Tekan tombol setelah transfer untuk mempercepat verifikasi.
      </p>
    </div>
  );
}
