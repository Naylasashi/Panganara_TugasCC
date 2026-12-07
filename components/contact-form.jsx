"use client";

import { useState } from "react";
import { ArrowRight, CheckIcon } from "@/components/icons";

const initial = { name: "", email: "", message: "", company: "" };

export function ContactForm() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function onSubmit(event) {
    event.preventDefault();
    setStatus("submitting");
    setErrors({});
    setMessage("");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (payload.fields) setErrors(payload.fields);
        setMessage(payload.error || "Pesan belum dapat dikirim. Silakan coba lagi.");
        setStatus("error");
        return;
      }

      setValues(initial);
      setStatus("success");
      setMessage("Pesan Anda telah tercatat. Terima kasih telah menghubungi Panganara.");
    } catch {
      setMessage("Pesan gagal dikirim. Periksa koneksi internet Anda dan coba lagi.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center border border-gold/40 bg-ivory/60 px-8 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold text-burgundy">
          <CheckIcon className="h-5 w-5" />
        </span>
        <p className="eyebrow mt-6 text-gold">Terkirim</p>
        <h3 className="mt-3 font-display text-3xl text-cocoa">Terima kasih.</h3>
        <p className="mt-3 max-w-sm text-sm leading-7 text-cocoa/60">{message}</p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setMessage("");
          }}
          className="link-underline mt-7"
        >
          Kirim pesan lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div>
        <label htmlFor="contact-name" className="label">
          Nama
        </label>
        <input
          id="contact-name"
          name="name"
          value={values.name}
          onChange={update("name")}
          className="field"
          placeholder="Nama lengkap Anda"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
        />
        {errors.name && (
          <p id="contact-name-error" className="mt-2 text-xs text-terracotta">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-email" className="label">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          value={values.email}
          onChange={update("email")}
          className="field"
          placeholder="nama@email.com"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
        />
        {errors.email && (
          <p id="contact-email-error" className="mt-2 text-xs text-terracotta">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="label">
          Pesan
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          value={values.message}
          onChange={update("message")}
          className="field resize-none"
          placeholder="Ceritakan kebutuhan atau momen yang ingin Anda rayakan."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        {errors.message && (
          <p id="contact-message-error" className="mt-2 text-xs text-terracotta">
            {errors.message}
          </p>
        )}
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={update("company")}
        />
      </div>

      {message && status === "error" && (
        <p role="alert" className="border border-terracotta/30 bg-terracotta/5 px-4 py-3 text-xs leading-6 text-terracotta">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-5 pt-2">
        <button type="submit" className="btn btn-primary" disabled={status === "submitting"}>
          {status === "submitting" ? "Mengirim..." : "Kirim Pesan"}
          {status !== "submitting" && <ArrowRight className="h-3.5 w-3.5" />}
        </button>
        <p className="max-w-[220px] text-[10px] leading-5 text-cocoa/40">
          Pesan Anda kami tangani dengan aman. Tidak ada data yang dibagikan.
        </p>
      </div>
    </form>
  );
}
