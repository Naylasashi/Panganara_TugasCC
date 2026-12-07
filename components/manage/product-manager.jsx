"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertIcon,
  ArrowUpRight,
  CheckIcon,
  CloseIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/icons";
import { CATEGORIES } from "@/lib/categories";
import { formatDate, formatRupiah } from "@/lib/format";
import { validateProduct } from "@/lib/validation";

const EMPTY_FORM = {
  name: "",
  price: "",
  category: CATEGORIES[0],
  image_url: "/images/nastar.jpg",
  description: "",
};

const IMAGE_PRESETS = [
  { label: "Nastar", src: "/images/nastar.jpg" },
  { label: "Kastengel", src: "/images/kastengel.jpg" },
  { label: "Putri Salju", src: "/images/putri-salju.jpg" },
  { label: "Lidah Kucing", src: "/images/lidah-kucing.jpg" },
  { label: "Sagu Keju", src: "/images/sagu-keju.jpg" },
  { label: "Choco Chip", src: "/images/choco-chip.jpg" },
  { label: "Semprit", src: "/images/semprit.jpg" },
  { label: "Palm Cheese", src: "/images/palm-cheese.jpg" },
];

export function ProductManager({ initialProducts }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const formDialogRef = useRef(null);
  const deleteDialogRef = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;
      const matchesQuery =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, categoryFilter]);

  const latestUpdate = useMemo(() => {
    if (!products.length) return null;
    return products.reduce((latest, product) => {
      const value = new Date(product.updated_at).getTime();
      return value > latest ? value : latest;
    }, 0);
  }, [products]);

  const categoryCount = useMemo(
    () => new Set(products.map((product) => product.category)).size,
    [products],
  );

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    formDialogRef.current?.showModal();
  }

  function openEdit(product) {
    setEditing(product);
    setForm({
      name: product.name,
      price: String(product.price),
      category: product.category,
      image_url: product.image_url,
      description: product.description,
    });
    setErrors({});
    formDialogRef.current?.showModal();
  }

  function closeForm() {
    if (submitting) return;
    formDialogRef.current?.close();
  }

  function openDelete(product) {
    setDeleteTarget(product);
    deleteDialogRef.current?.showModal();
  }

  function closeDelete() {
    if (deleting) return;
    deleteDialogRef.current?.close();
    setDeleteTarget(null);
  }

  function updateField(field) {
    return (event) => {
      const value = event.target.value;
      setForm((current) => ({ ...current, [field]: value }));
      if (errors[field]) {
        setErrors((current) => ({ ...current, [field]: undefined }));
      }
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = validateProduct(form);
    if (!result.valid) {
      setErrors(result.fields);
      setToast({ type: "error", message: "Periksa kembali kolom yang ditandai." });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        editing ? `/api/products/${editing.id}` : "/api/products",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(result.data),
        },
      );
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (payload.fields) setErrors(payload.fields);
        setToast({
          type: "error",
          message: payload.error || "Produk gagal disimpan.",
        });
        return;
      }

      const saved = payload.product;
      setProducts((current) =>
        editing
          ? current.map((product) => (product.id === saved.id ? saved : product))
          : [...current, saved],
      );
      formDialogRef.current?.close();
      setToast({ type: "success", message: payload.message });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        message: "Perubahan gagal disimpan. Coba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setToast({
          type: "error",
          message: payload.error || "Produk gagal dihapus.",
        });
        return;
      }

      setProducts((current) =>
        current.filter((product) => product.id !== deleteTarget.id),
      );
      deleteDialogRef.current?.close();
      setDeleteTarget(null);
      setToast({ type: "success", message: payload.message });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        message: "Perubahan gagal disimpan. Coba lagi.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="shell pb-20">
      <div className="grid grid-cols-3 divide-x divide-burgundy/15 border-y border-burgundy/15">
        <Stat label="Total produk" value={String(products.length).padStart(2, "0")} />
        <Stat label="Kategori aktif" value={String(categoryCount).padStart(2, "0")} />
        <Stat
          label="Pembaruan terakhir"
          value={latestUpdate ? formatDate(latestUpdate) : "—"}
          small
        />
      </div>

      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa/35" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk..."
              aria-label="Cari produk"
              className="input pl-9"
            />
          </div>
          <div className="relative sm:w-56">
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter kategori"
              className="input appearance-none pr-9"
            >
              <option value="all">Semua kategori</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-cocoa/40">
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </span>
          </div>
        </div>

        <button type="button" onClick={openCreate} className="btn btn-primary shrink-0">
          <PlusIcon className="h-3.5 w-3.5" />
          Tambah Produk
        </button>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.18em] text-cocoa/40">
        <p>
          Menampilkan {filtered.length} dari {products.length} produk
        </p>
        <p className="hidden sm:block">Katalog Panganara</p>
      </div>

      {products.length === 0 ? (
        <EmptyState onCreate={openCreate} />
      ) : filtered.length === 0 ? (
        <div className="mt-6 border border-burgundy/15 bg-paper px-6 py-16 text-center">
          <h3 className="font-display text-3xl text-cocoa">Tidak ada hasil.</h3>
          <p className="mt-2 text-sm text-cocoa/55">
            Coba kata kunci lain atau ubah filter kategori.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategoryFilter("all");
            }}
            className="link-underline mt-6"
          >
            Reset pencarian
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 hidden overflow-hidden border border-burgundy/15 bg-paper md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-burgundy/15 bg-ivory-deep/70">
                  <th className="px-4 py-3 text-[9px] font-medium uppercase tracking-[0.2em] text-cocoa/45">
                    Produk
                  </th>
                  <th className="px-4 py-3 text-[9px] font-medium uppercase tracking-[0.2em] text-cocoa/45">
                    Kategori
                  </th>
                  <th className="px-4 py-3 text-[9px] font-medium uppercase tracking-[0.2em] text-cocoa/45">
                    Harga
                  </th>
                  <th className="px-4 py-3 text-[9px] font-medium uppercase tracking-[0.2em] text-cocoa/45">
                    Diperbarui
                  </th>
                  <th className="px-4 py-3 text-right text-[9px] font-medium uppercase tracking-[0.2em] text-cocoa/45">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-burgundy/10">
                {filtered.map((product) => (
                  <tr key={product.id} className="group transition-colors hover:bg-ivory/70">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-burgundy/10 bg-sand">
                          <Image
                            src={product.image_url}
                            alt={`Ilustrasi ${product.name}`}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-lg leading-tight text-cocoa">
                            {product.name}
                          </p>
                          <p className="mt-1 line-clamp-1 max-w-xs text-[11px] leading-5 text-cocoa/45">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block border border-burgundy/15 px-2.5 py-1 text-[8px] uppercase tracking-[0.14em] text-burgundy/80">
                        {product.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-cocoa/75">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-[11px] text-cocoa/45">
                      {formatDate(product.updated_at)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          title="Edit produk"
                          className="flex h-8 w-8 items-center justify-center border border-burgundy/20 text-burgundy/70 transition-colors hover:border-burgundy hover:bg-burgundy hover:text-ivory"
                        >
                          <PencilIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(product)}
                          aria-label={`Hapus ${product.name}`}
                          title="Hapus produk"
                          className="flex h-8 w-8 items-center justify-center border border-terracotta/25 text-terracotta/75 transition-colors hover:border-terracotta hover:bg-terracotta hover:text-ivory"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-3 md:hidden">
            {filtered.map((product) => (
              <article
                key={product.id}
                className="border border-burgundy/15 bg-paper p-4"
              >
                <div className="flex gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-sand">
                    <Image
                      src={product.image_url}
                      alt={`Ilustrasi ${product.name}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[8px] uppercase tracking-[0.16em] text-gold">
                      {product.category}
                    </p>
                    <h3 className="mt-1 font-display text-xl leading-tight text-cocoa">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-[11px] text-burgundy">
                      {formatRupiah(product.price)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-burgundy/10 pt-3">
                  <p className="text-[9px] uppercase tracking-[0.14em] text-cocoa/35">
                    {formatDate(product.updated_at)}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="flex items-center gap-1.5 border border-burgundy/20 px-2.5 py-1.5 text-[8px] uppercase tracking-[0.14em] text-burgundy"
                    >
                      <PencilIcon className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openDelete(product)}
                      className="flex items-center gap-1.5 border border-terracotta/30 px-2.5 py-1.5 text-[8px] uppercase tracking-[0.14em] text-terracotta"
                    >
                      <TrashIcon className="h-3 w-3" /> Hapus
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <dialog
        ref={formDialogRef}
        onCancel={(event) => {
          if (submitting) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeForm();
        }}
        className="w-[min(94vw,44rem)] max-h-[92vh] overflow-y-auto border border-gold/40 bg-ivory p-0 text-cocoa"
        aria-labelledby="product-dialog-title"
      >
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex items-start justify-between gap-4 border-b border-burgundy/15 bg-paper px-6 py-5">
            <div>
              <p className="eyebrow text-gold">
                {editing ? "Edit Produk" : "Produk Baru"}
              </p>
              <h2 id="product-dialog-title" className="mt-2 font-display text-3xl leading-none text-cocoa">
                {editing ? editing.name : "Tambahkan ke koleksi"}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Tutup formulir"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-burgundy/20 text-cocoa/60 transition-colors hover:border-burgundy hover:text-burgundy"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="product-name" className="label">
                Nama produk
              </label>
              <input
                id="product-name"
                value={form.name}
                onChange={updateField("name")}
                className="input"
                placeholder="Contoh: Nastar Klasik"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </div>

            <div>
              <label htmlFor="product-price" className="label">
                Harga (Rupiah)
              </label>
              <input
                id="product-price"
                value={form.price}
                onChange={updateField("price")}
                inputMode="numeric"
                className="input"
                placeholder="68000"
                aria-invalid={Boolean(errors.price)}
              />
              {errors.price ? (
                <FieldError>{errors.price}</FieldError>
              ) : (
                <p className="mt-1.5 text-[10px] text-cocoa/40">
                  {form.price ? formatRupiah(form.price) : "Tanpa titik atau koma."}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="product-category" className="label">
                Kategori
              </label>
              <select
                id="product-category"
                value={form.category}
                onChange={updateField("category")}
                className="input appearance-none"
                aria-invalid={Boolean(errors.category)}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && <FieldError>{errors.category}</FieldError>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="product-image" className="label">
                URL gambar
              </label>
              <input
                id="product-image"
                value={form.image_url}
                onChange={updateField("image_url")}
                className="input"
                placeholder="/images/nastar.jpg atau https://..."
                aria-invalid={Boolean(errors.image_url)}
              />
              {errors.image_url && <FieldError>{errors.image_url}</FieldError>}
              <div className="mt-3">
                <p className="text-[9px] uppercase tracking-[0.16em] text-cocoa/40">
                  Pilih visual tersedia
                </p>
                <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
                  {IMAGE_PRESETS.map((preset) => {
                    const active = form.image_url === preset.src;
                    return (
                      <button
                        key={preset.src}
                        type="button"
                        onClick={() => {
                          setForm((current) => ({ ...current, image_url: preset.src }));
                          if (errors.image_url) {
                            setErrors((current) => ({ ...current, image_url: undefined }));
                          }
                        }}
                        className={`relative h-12 w-12 shrink-0 overflow-hidden border transition-colors ${
                          active ? "border-gold ring-1 ring-gold" : "border-burgundy/15 opacity-70 hover:opacity-100"
                        }`}
                        title={preset.label}
                        aria-label={`Gunakan gambar ${preset.label}`}
                      >
                        <Image src={preset.src} alt="" fill sizes="48px" className="object-cover" />
                        {active && (
                          <span className="absolute inset-0 flex items-center justify-center bg-burgundy/50 text-ivory">
                            <CheckIcon className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-end justify-between gap-4">
                <label htmlFor="product-description" className="label mb-0">
                  Deskripsi
                </label>
                <span className="text-[9px] text-cocoa/35">{form.description.length}/600</span>
              </div>
              <textarea
                id="product-description"
                rows={4}
                value={form.description}
                onChange={updateField("description")}
                className="input mt-2 resize-none"
                placeholder="Ceritakan rasa, tekstur, dan karakter produk."
                aria-invalid={Boolean(errors.description)}
              />
              {errors.description && <FieldError>{errors.description}</FieldError>}
            </div>
          </div>

          <div className="flex flex-col-reverse items-stretch gap-3 border-t border-burgundy/15 bg-paper px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[9px] uppercase tracking-[0.14em] text-cocoa/35">
              Perubahan langsung tampil di katalog
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={closeForm} className="btn btn-outline flex-1 sm:flex-none">
                Batal
              </button>
              <button type="submit" disabled={submitting} className="btn btn-primary flex-1 sm:flex-none">
                {submitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah Produk"}
              </button>
            </div>
          </div>
        </form>
      </dialog>

      <dialog
        ref={deleteDialogRef}
        onCancel={(event) => {
          if (deleting) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDelete();
        }}
        className="w-[min(92vw,28rem)] border border-terracotta/30 bg-ivory p-0 text-cocoa"
        aria-labelledby="delete-dialog-title"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-terracotta/30 text-terracotta">
              <AlertIcon className="h-5 w-5" />
            </span>
            <button
              type="button"
              onClick={closeDelete}
              aria-label="Tutup konfirmasi"
              className="flex h-8 w-8 items-center justify-center border border-burgundy/15 text-cocoa/50"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <h2 id="delete-dialog-title" className="mt-5 font-display text-3xl leading-tight text-cocoa">
            Hapus produk ini?
          </h2>
          <p className="mt-3 text-sm leading-6 text-cocoa/60">
            <strong className="font-medium text-cocoa">{deleteTarget?.name}</strong>{" "}
            akan dihapus permanen dari katalog. Tindakan ini tidak dapat
            dibatalkan.
          </p>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={closeDelete} className="btn btn-outline flex-1">
              Batal
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="btn flex-1 bg-terracotta text-ivory hover:bg-[#8e4e3a]"
            >
              {deleting ? "Menghapus..." : "Hapus Produk"}
            </button>
          </div>
        </div>
      </dialog>

      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 right-4 z-[80] flex w-[min(92vw,24rem)] flex-col gap-3 md:right-8"
      >
        {toast && (
          <div
            key={`${toast.type}-${toast.message}`}
            className={`toast-in pointer-events-auto flex items-start gap-3 border px-4 py-3.5 shadow-[0_18px_40px_-24px_rgba(52,37,31,0.5)] ${
              toast.type === "success"
                ? "border-gold/50 bg-burgundy text-ivory"
                : "border-terracotta/40 bg-paper text-cocoa"
            }`}
          >
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                toast.type === "success"
                  ? "bg-gold/20 text-gold-light"
                  : "bg-terracotta/10 text-terracotta"
              }`}
            >
              {toast.type === "success" ? <CheckIcon className="h-3.5 w-3.5" /> : <AlertIcon className="h-3.5 w-3.5" />}
            </span>
            <p className="flex-1 text-xs leading-5">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="mt-0.5 text-current opacity-50 transition-opacity hover:opacity-100"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, small = false }) {
  return (
    <div className="px-3 py-5 md:px-6 md:py-6">
      <p className="text-[8px] uppercase tracking-[0.2em] text-cocoa/40 md:text-[9px]">
        {label}
      </p>
      <p
        className={`mt-2 font-display leading-none text-burgundy ${
          small ? "text-lg md:text-2xl" : "text-2xl md:text-4xl"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function FieldError({ children }) {
  return <p className="mt-1.5 text-[11px] leading-5 text-terracotta">{children}</p>;
}

function EmptyState({ onCreate }) {
  return (
    <div className="mt-6 border border-burgundy/15 bg-paper px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 text-gold">
        <PlusIcon className="h-5 w-5" />
      </div>
      <h3 className="mt-5 font-display text-3xl text-cocoa">Koleksi masih kosong.</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-cocoa/55">
        Tambahkan produk pertama. Produk akan langsung tampil pada halaman
        koleksi.
      </p>
      <button type="button" onClick={onCreate} className="btn btn-primary mt-6">
        <PlusIcon className="h-3.5 w-3.5" />
        Tambah Produk Pertama
      </button>
    </div>
  );
}
