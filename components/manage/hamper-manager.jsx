"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import {
  CheckIcon,
  CloseIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/icons";
import { formatDate, formatRupiah } from "@/lib/format";

const REQUEST_STATUSES = ["new", "contacted", "quoted", "completed", "cancelled"];
const REQUEST_LABELS = {
  new: "Baru",
  contacted: "Dihubungi",
  quoted: "Penawaran",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

const EMPTY_BOX = {
  id: null,
  name: "",
  slug: "",
  description: "",
  image_url: "",
  base_price: "",
  accent: "#54242b",
  sort_order: 0,
};

const EMPTY_SIZE = {
  id: null,
  name: "",
  slug: "",
  description: "",
  image_url: "",
  capacity: "",
  extra_price: "",
  sort_order: 0,
};

function StatusPill({ status }) {
  const tone =
    status === "completed"
      ? "border-emerald-600/30 bg-emerald-600/5 text-emerald-700"
      : status === "cancelled"
        ? "border-terracotta/30 bg-terracotta/5 text-terracotta"
        : status === "new"
          ? "border-gold/40 bg-gold/10 text-burgundy"
          : "border-burgundy/20 bg-paper text-cocoa/55";
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2 py-1 text-[8px] font-medium uppercase tracking-[0.12em] ${tone}`}>
      <span className="h-1 w-1 rounded-full bg-current" aria-hidden="true" />
      {REQUEST_LABELS[status] || status}
    </span>
  );
}

export function HamperManager({ initialRequests, initialBoxes, initialSizes }) {
  const [tab, setTab] = useState("requests");
  const [requests, setRequests] = useState(initialRequests);
  const [boxes, setBoxes] = useState(initialBoxes);
  const [sizes, setSizes] = useState(initialSizes);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  function notify(kind, message) {
    setToast({ kind, message });
    setTimeout(() => setToast(null), 4200);
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return requests;
    return requests.filter(
      (item) =>
        item.code.toLowerCase().includes(term) ||
        item.customer_name.toLowerCase().includes(term) ||
        item.customer_email.toLowerCase().includes(term) ||
        item.box_name.toLowerCase().includes(term),
    );
  }, [requests, query]);

  const stats = useMemo(
    () => ({
      total: requests.length,
      fresh: requests.filter((item) => item.status === "new").length,
      value: requests
        .filter((item) => item.status !== "cancelled")
        .reduce((sum, item) => sum + item.total, 0),
    }),
    [requests],
  );

  async function updateStatus(request, status) {
    setSaving(true);
    try {
      const response = await fetch(`/api/hampers/requests/${request.code}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        notify("error", payload.error || "Status gagal diperbarui.");
        return;
      }
      setRequests((previous) =>
        previous.map((item) => (item.id === request.id ? payload.request : item)),
      );
      notify("success", "Status permintaan diperbarui.");
    } catch {
      notify("error", "Tidak dapat menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="shell mt-8">
      <div className="flex flex-wrap gap-2">
        {[
          ["requests", `Permintaan (${requests.length})`],
          ["config", "Kemasan & Ukuran"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`border px-4 py-2 text-[9px] font-medium uppercase tracking-[0.18em] transition-colors ${
              tab === key
                ? "border-burgundy bg-burgundy text-ivory"
                : "border-burgundy/20 text-cocoa/60 hover:border-burgundy hover:text-burgundy"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "requests" ? (
        <RequestsPanel
          stats={stats}
          query={query}
          setQuery={setQuery}
          filtered={filtered}
          requests={requests}
          saving={saving}
          onStatus={updateStatus}
        />
      ) : (
        <ConfigPanel
          boxes={boxes}
          setBoxes={setBoxes}
          sizes={sizes}
          setSizes={setSizes}
          onToast={notify}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-[80] max-w-xs border px-5 py-4 text-xs leading-5 shadow-lg ${
            toast.kind === "error"
              ? "border-terracotta/40 bg-terracotta text-ivory"
              : "border-burgundy bg-burgundy text-ivory"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

function RequestsPanel({ stats, query, setQuery, filtered, requests, saving, onStatus }) {
  return (
    <div className="mt-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total permintaan", String(stats.total).padStart(2, "0")],
          ["Belum ditindaklanjuti", String(stats.fresh).padStart(2, "0")],
          ["Nilai estimasi", formatRupiah(stats.value)],
        ].map(([label, value]) => (
          <div key={label} className="border border-burgundy/15 bg-paper p-5">
            <p className="text-[8px] uppercase tracking-[0.18em] text-cocoa/35">{label}</p>
            <p className="mt-2 font-display text-2xl leading-none text-cocoa">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative flex-1 sm:max-w-xs">
          <span className="sr-only">Cari permintaan hamper</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cocoa/35" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input !py-2.5 pl-9 text-xs"
            placeholder="Cari kode, nama, email, atau kemasan"
          />
        </label>
        <p className="text-[9px] uppercase tracking-[0.18em] text-cocoa/40">
          Menampilkan {filtered.length} dari {requests.length} permintaan
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="mt-6 border border-burgundy/15 bg-paper px-6 py-16 text-center">
          <h3 className="font-display text-3xl text-cocoa">Belum ada permintaan hamper.</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-cocoa/55">
            Rancangan yang dikirim melalui Gifting Studio akan tampil di sini.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 border border-burgundy/15 bg-paper px-6 py-14 text-center">
          <h3 className="font-display text-2xl text-cocoa">Tidak ada hasil.</h3>
          <p className="mt-2 text-sm text-cocoa/55">Coba kata kunci lain.</p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {filtered.map((request) => (
            <li key={request.id} className="border border-burgundy/15 bg-ivory">
              <div className="grid gap-4 px-5 py-4 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-2">
                  <p className="font-mono text-[11px] tracking-[0.1em] text-burgundy">{request.code}</p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-cocoa/35">
                    {formatDate(request.created_at)}
                  </p>
                </div>
                <div className="lg:col-span-3">
                  <p className="text-sm text-cocoa">{request.customer_name}</p>
                  <p className="truncate text-[10px] text-cocoa/45">{request.customer_email}</p>
                  {request.customer_phone ? (
                    <p className="text-[10px] text-cocoa/45">{request.customer_phone}</p>
                  ) : null}
                </div>
                <div className="lg:col-span-3">
                  <p className="text-[11px] text-cocoa/70">
                    {request.box_name} · {request.size_name}
                  </p>
                  <p className="mt-0.5 text-[10px] text-cocoa/45">
                    {request.items.reduce((sum, item) => sum + item.quantity, 0)} / {request.capacity} jar ·{" "}
                    {request.theme_name || "tanpa tema"}
                  </p>
                  <p className="mt-1 font-display text-lg leading-none text-cocoa">
                    {formatRupiah(request.total)}
                  </p>
                </div>
                <div className="lg:col-span-3">
                  <label className="sr-only" htmlFor={`status-${request.id}`}>
                    Status permintaan {request.code}
                  </label>
                  <select
                    id={`status-${request.id}`}
                    value={request.status}
                    onChange={(event) => onStatus(request, event.target.value)}
                    disabled={saving}
                    className="input !px-2.5 !py-2 text-[10px]"
                  >
                    {REQUEST_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {REQUEST_LABELS[status]}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2">
                    <StatusPill status={request.status} />
                  </p>
                </div>
                <div className="lg:col-span-1 lg:text-right">
                  <a
                    href={`mailto:${request.customer_email}?subject=Permintaan%20hamper%20${request.code}`}
                    className="text-[9px] uppercase tracking-[0.14em] text-burgundy hover:text-gold"
                  >
                    Email
                  </a>
                </div>
              </div>

              <details className="group border-t border-burgundy/10 px-5 py-3">
                <summary className="cursor-pointer list-none text-[9px] uppercase tracking-[0.18em] text-cocoa/45 transition-colors hover:text-burgundy">
                  Lihat detail rancangan
                </summary>
                <div className="mt-4 grid gap-5 pb-2 md:grid-cols-2">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.2em] text-cocoa/35">Isi hamper</p>
                    <ul className="mt-2 space-y-1.5 text-[12px] text-cocoa/70">
                      {request.items.map((item) => (
                        <li key={item.product_id} className="flex justify-between gap-3">
                          <span>
                            {item.name} <span className="text-cocoa/40">× {item.quantity}</span>
                          </span>
                          <span className="tabular-nums">{formatRupiah(item.price * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 space-y-1 border-t border-burgundy/10 pt-3 text-[11px] text-cocoa/55">
                      <p className="flex justify-between"><span>Kemasan</span><span>{formatRupiah(request.box_price)}</span></p>
                      <p className="flex justify-between"><span>Ukuran</span><span>{formatRupiah(request.size_price)}</span></p>
                      <p className="flex justify-between font-medium text-cocoa"><span>Total</span><span>{formatRupiah(request.total)}</span></p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.2em] text-cocoa/35">Personalisasi</p>
                    <dl className="mt-2 space-y-2 text-[12px] text-cocoa/70">
                      <div><dt className="text-[8px] uppercase tracking-[0.16em] text-cocoa/35">Penerima</dt><dd>{request.recipient_name || "—"}</dd></div>
                      <div><dt className="text-[8px] uppercase tracking-[0.16em] text-cocoa/35">Pesan kartu</dt><dd className="italic">{request.card_message || "—"}</dd></div>
                      <div><dt className="text-[8px] uppercase tracking-[0.16em] text-cocoa/35">Pita</dt><dd>{request.ribbon_name || "—"}</dd></div>
                      <div><dt className="text-[8px] uppercase tracking-[0.16em] text-cocoa/35">Catatan</dt><dd>{request.notes || "—"}</dd></div>
                    </dl>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ConfigPanel({ boxes, setBoxes, sizes, setSizes, onToast }) {
  return (
    <div className="mt-6 space-y-10">
      <BoxSection boxes={boxes} setBoxes={setBoxes} onToast={onToast} />
      <SizeSection sizes={sizes} setSizes={setSizes} onToast={onToast} />
    </div>
  );
}

function FieldShell({ label, children, error, hint }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.2em] text-cocoa/45">
        <span>{label}</span>
        {hint ? <span className="normal-case tracking-normal text-cocoa/30">{hint}</span> : null}
      </span>
      <div className="mt-1">{children}</div>
      {error ? <span className="mt-1 block text-[10.5px] text-terracotta">{error}</span> : null}
    </label>
  );
}

function BoxSection({ boxes, setBoxes, onToast }) {
  const [form, setForm] = useState(EMPTY_BOX);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function startCreate() {
    setForm({ ...EMPTY_BOX, sort_order: boxes.length + 1 });
    setErrors({});
    setOpen(true);
  }

  function startEdit(box) {
    setForm({
      id: box.id,
      name: box.name,
      slug: box.slug,
      description: box.description,
      image_url: box.image_url,
      base_price: String(box.base_price),
      accent: box.accent,
      sort_order: box.sort_order,
    });
    setErrors({});
    setOpen(true);
  }

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const editing = Boolean(form.id);
      const response = await fetch(
        editing ? `/api/hampers/boxes/${form.id}` : "/api/hampers/boxes",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            slug: form.slug,
            description: form.description,
            image_url: form.image_url,
            base_price: form.base_price,
            accent: form.accent,
            sort_order: form.sort_order,
          }),
        },
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(payload.fields || {});
        onToast("error", payload.error || "Kemasan gagal disimpan.");
        return;
      }
      setBoxes((previous) => {
        if (editing) return previous.map((item) => (item.id === payload.box.id ? payload.box : item));
        return [...previous, payload.box].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setOpen(false);
      setForm(EMPTY_BOX);
      onToast("success", payload.message || "Kemasan disimpan.");
    } catch {
      onToast("error", "Tidak dapat menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(box) {
    try {
      const response = await fetch(`/api/hampers/boxes/${box.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !box.active }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast("error", payload.error || "Status gagal diubah.");
        return;
      }
      setBoxes((previous) =>
        previous.map((item) => (item.id === box.id ? payload.box : item)),
      );
    } catch {
      onToast("error", "Tidak dapat menghubungi server.");
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-burgundy">Kemasan</p>
          <h2 className="mt-2 font-display text-2xl text-cocoa">Jenis kemasan</h2>
          <p className="mt-1 text-[12px] text-cocoa/50">
            Harga dasar kemasan ditambahkan ke total hamper. Nonaktifkan untuk menyembunyikan dari studio.
          </p>
        </div>
        <button type="button" onClick={startCreate} className="btn btn-primary">
          <PlusIcon className="h-3.5 w-3.5" />
          Tambah kemasan
        </button>
      </div>

      {open ? (
        <form onSubmit={save} className="mt-5 border border-gold/40 bg-paper p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow text-burgundy">{form.id ? "Edit kemasan" : "Kemasan baru"}</p>
            <button type="button" onClick={() => setOpen(false)} className="text-cocoa/40 hover:text-burgundy" aria-label="Tutup formulir">
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FieldShell label="Nama" error={errors.name}>
              <input className="input" value={form.name} onChange={update("name")} placeholder="Luxury Rigid Box" />
            </FieldShell>
            <FieldShell label="Slug" error={errors.slug} hint="huruf kecil & tanda hubung">
              <input className="input" value={form.slug} onChange={update("slug")} placeholder="luxury-rigid" />
            </FieldShell>
            <FieldShell label="Harga dasar" error={errors.base_price}>
              <input className="input" value={form.base_price} onChange={update("base_price")} placeholder="45000" inputMode="numeric" />
            </FieldShell>
            <FieldShell label="Warna aksen" error={errors.accent}>
              <div className="flex gap-2">
                <input type="color" value={form.accent} onChange={update("accent")} className="h-10 w-12 border border-burgundy/20 bg-ivory" aria-label="Pilih warna aksen" />
                <input className="input" value={form.accent} onChange={update("accent")} placeholder="#54242b" />
              </div>
            </FieldShell>
            <FieldShell label="Path gambar" error={errors.image_url} hint="opsional">
              <input className="input" value={form.image_url} onChange={update("image_url")} placeholder="/images/hampers/box-luxury-rigid.svg" />
            </FieldShell>
            <FieldShell label="Urutan">
              <input className="input" value={form.sort_order} onChange={update("sort_order")} placeholder="1" inputMode="numeric" />
            </FieldShell>
            <div className="sm:col-span-2">
              <FieldShell label="Deskripsi" error={errors.description}>
                <textarea className="input min-h-20 resize-none" value={form.description} onChange={update("description")} placeholder="Deskripsi singkat kemasan." />
              </FieldShell>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Menyimpan..." : "Simpan kemasan"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-outline">
              Batal
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {boxes.map((box) => (
          <article key={box.id} className={`border bg-ivory p-4 ${box.active ? "border-burgundy/15" : "border-burgundy/10 opacity-60"}`}>
            <div className="flex gap-3">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden bg-sand">
                {box.image_url ? <img src={box.image_url} alt={box.name} className="h-full w-full object-cover" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[15px] text-cocoa">{box.name}</p>
                <p className="mt-0.5 truncate font-mono text-[9px] text-cocoa/35">{box.slug}</p>
                <p className="mt-1.5 text-[11px] text-cocoa/60">{formatRupiah(box.base_price)}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-burgundy/10 pt-3">
              <span className={`text-[8px] uppercase tracking-[0.16em] ${box.active ? "text-emerald-700" : "text-cocoa/40"}`}>
                {box.active ? "Aktif" : "Nonaktif"}
              </span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => startEdit(box)} className="text-[9px] uppercase tracking-[0.12em] text-burgundy hover:text-gold">
                  <PencilIcon className="mr-1 inline h-3 w-3" /> Edit
                </button>
                <button type="button" onClick={() => toggle(box)} className="text-[9px] uppercase tracking-[0.12em] text-cocoa/50 hover:text-burgundy">
                  {box.active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function SizeSection({ sizes, setSizes, onToast }) {
  const [form, setForm] = useState(EMPTY_SIZE);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function startCreate() {
    setForm({ ...EMPTY_SIZE, sort_order: sizes.length + 1 });
    setErrors({});
    setOpen(true);
  }

  function startEdit(size) {
    setForm({
      id: size.id,
      name: size.name,
      slug: size.slug,
      description: size.description,
      image_url: size.image_url,
      capacity: String(size.capacity),
      extra_price: String(size.extra_price),
      sort_order: size.sort_order,
    });
    setErrors({});
    setOpen(true);
  }

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const editing = Boolean(form.id);
      const response = await fetch(
        editing ? `/api/hampers/sizes/${form.id}` : "/api/hampers/sizes",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            slug: form.slug,
            description: form.description,
            image_url: form.image_url,
            capacity: form.capacity,
            extra_price: form.extra_price,
            sort_order: form.sort_order,
          }),
        },
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(payload.fields || {});
        onToast("error", payload.error || "Ukuran gagal disimpan.");
        return;
      }
      setSizes((previous) => {
        if (editing) return previous.map((item) => (item.id === payload.size.id ? payload.size : item));
        return [...previous, payload.size].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
      });
      setOpen(false);
      setForm(EMPTY_SIZE);
      onToast("success", payload.message || "Ukuran disimpan.");
    } catch {
      onToast("error", "Tidak dapat menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(size) {
    try {
      const response = await fetch(`/api/hampers/sizes/${size.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !size.active }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        onToast("error", payload.error || "Status gagal diubah.");
        return;
      }
      setSizes((previous) => previous.map((item) => (item.id === size.id ? payload.size : item)));
    } catch {
      onToast("error", "Tidak dapat menghubungi server.");
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-burgundy">Ukuran</p>
          <h2 className="mt-2 font-display text-2xl text-cocoa">Kapasitas hamper</h2>
          <p className="mt-1 text-[12px] text-cocoa/50">
            Kapasitas menentukan jumlah jar maksimum. Biaya tambahan menyesuaikan ukuran kemasan.
          </p>
        </div>
        <button type="button" onClick={startCreate} className="btn btn-primary">
          <PlusIcon className="h-3.5 w-3.5" />
          Tambah ukuran
        </button>
      </div>

      {open ? (
        <form onSubmit={save} className="mt-5 border border-gold/40 bg-paper p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow text-burgundy">{form.id ? "Edit ukuran" : "Ukuran baru"}</p>
            <button type="button" onClick={() => setOpen(false)} className="text-cocoa/40 hover:text-burgundy" aria-label="Tutup formulir">
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FieldShell label="Nama" error={errors.name}>
              <input className="input" value={form.name} onChange={update("name")} placeholder="Medium" />
            </FieldShell>
            <FieldShell label="Slug" error={errors.slug} hint="huruf kecil & tanda hubung">
              <input className="input" value={form.slug} onChange={update("slug")} placeholder="medium" />
            </FieldShell>
            <FieldShell label="Kapasitas (jar)" error={errors.capacity}>
              <input className="input" value={form.capacity} onChange={update("capacity")} placeholder="5" inputMode="numeric" />
            </FieldShell>
            <FieldShell label="Biaya tambahan" error={errors.extra_price}>
              <input className="input" value={form.extra_price} onChange={update("extra_price")} placeholder="40000" inputMode="numeric" />
            </FieldShell>
            <FieldShell label="Urutan">
              <input className="input" value={form.sort_order} onChange={update("sort_order")} placeholder="1" inputMode="numeric" />
            </FieldShell>
            <div className="sm:col-span-2">
              <FieldShell label="Deskripsi" error={errors.description}>
                <textarea className="input min-h-20 resize-none" value={form.description} onChange={update("description")} placeholder="Deskripsi singkat ukuran." />
              </FieldShell>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Menyimpan..." : "Simpan ukuran"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-outline">
              Batal
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {sizes.map((size) => (
          <article key={size.id} className={`border bg-ivory p-4 ${size.active ? "border-burgundy/15" : "border-burgundy/10 opacity-60"}`}>
            <p className="font-display text-lg leading-tight text-cocoa">{size.name}</p>
            <p className="mt-0.5 truncate font-mono text-[9px] text-cocoa/35">{size.slug}</p>
            <p className="mt-2 text-[11px] text-cocoa/60">
              {size.capacity} jar · {size.extra_price > 0 ? `+${formatRupiah(size.extra_price)}` : "termasuk"}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-burgundy/10 pt-3">
              <span className={`text-[8px] uppercase tracking-[0.16em] ${size.active ? "text-emerald-700" : "text-cocoa/40"}`}>
                {size.active ? "Aktif" : "Nonaktif"}
              </span>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => startEdit(size)} className="text-[9px] uppercase tracking-[0.12em] text-burgundy hover:text-gold">
                  <PencilIcon className="mr-1 inline h-3 w-3" /> Edit
                </button>
                <button type="button" onClick={() => toggle(size)} className="text-[9px] uppercase tracking-[0.12em] text-cocoa/50 hover:text-burgundy">
                  {size.active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
