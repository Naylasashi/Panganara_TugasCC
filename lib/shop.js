export const SHIPPING_OPTIONS = {
  courier: {
    label: "Kurir",
    short: "Dikirim ke alamat Anda",
    fee: 20000,
  },
  pickup: {
    label: "Ambil di Atelier",
    short: "Alamat pengambilan dikonfirmasi melalui email",
    fee: 0,
  },
};

export const FREE_SHIPPING_THRESHOLD = 300000;

export const PAYMENT_OPTIONS = {
  transfer: {
    label: "Transfer Bank",
    short: "Instruksi pembayaran tampil setelah pesanan dibuat",
  },
  cod: {
    label: "Bayar di Tempat (COD)",
    short: "Pembayaran dilakukan saat pesanan diterima",
  },
};

export const ORDER_STATUSES = [
  "new",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

export const PAYMENT_STATUSES = [
  "pending",
  "awaiting_confirmation",
  "paid",
  "cancelled",
];

export const ORDER_STATUS_LABELS = {
  new: "Pesanan baru",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export const PAYMENT_STATUS_LABELS = {
  pending: "Menunggu pembayaran",
  awaiting_confirmation: "Menunggu konfirmasi",
  paid: "Lunas",
  cancelled: "Dibatalkan",
};

export function shippingFeeFor(subtotal, method) {
  if (method === "pickup") return 0;
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_OPTIONS.courier.fee;
}

export function cartTotals(items, shippingMethod = "courier") {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0,
  );
  const shipping = shippingFeeFor(subtotal, shippingMethod);
  return { subtotal, shipping, total: subtotal + shipping };
}

export function isShippingMethod(value) {
  return Object.hasOwn(SHIPPING_OPTIONS, value);
}

export function isPaymentMethod(value) {
  return Object.hasOwn(PAYMENT_OPTIONS, value);
}
