export function DatabaseNotice() {
  return (
    <div className="border border-gold/30 bg-paper p-6 md:p-8">
      <div className="flex items-start gap-4">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 font-display text-sm text-gold">
          P
        </span>
        <div className="min-w-0">
          <p className="eyebrow text-gold">Koleksi</p>
          <h3 className="mt-2 font-display text-2xl text-cocoa">
            Koleksi sedang disiapkan.
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-cocoa/60">
            Katalog akan segera tampil kembali. Terima kasih atas kesabaran Anda —
            silakan kembali beberapa saat lagi.
          </p>
        </div>
      </div>
    </div>
  );
}
