const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(value) {
  return rupiah.format(Number(value) || 0).replace(/\u00a0/g, " ");
}

export function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatWeight(value) {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
}
