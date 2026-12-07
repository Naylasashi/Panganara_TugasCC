import { CATEGORIES } from "@/lib/categories";
import {
  ORDER_STATUSES,
  PAYMENT_OPTIONS,
  PAYMENT_STATUSES,
  SHIPPING_OPTIONS,
} from "@/lib/shop";

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|avif|gif|svg)(\?.*)?$/i;

function asText(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function parsePrice(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(value);
  }
  const cleaned = String(value ?? "").replace(/[^\d]/g, "");
  if (!cleaned) return NaN;
  return Number.parseInt(cleaned, 10);
}

function validateImageUrl(value) {
  const url = asText(value);
  if (!url) return "URL gambar wajib diisi.";
  if (url.length > 500) return "URL gambar terlalu panjang (maksimal 500 karakter).";

  if (url.startsWith("/")) {
    if (url.startsWith("//")) return "Gunakan path internal atau URL https yang valid.";
    if (!IMAGE_EXTENSIONS.test(url)) {
      return "Path gambar harus berakhiran .jpg, .jpeg, .png, .webp, .avif, atau .gif.";
    }
    return null;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return "URL gambar tidak valid. Gunakan URL https:// atau path /images/....";
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    return "URL gambar harus menggunakan http atau https.";
  }
  return null;
}

export function validateProduct(input = {}) {
  const fields = {};
  const name = asText(input.name);
  const description = asText(input.description);
  const category = asText(input.category);
  const image_url = asText(input.image_url);
  const price = parsePrice(input.price);

  if (!name) fields.name = "Nama produk wajib diisi.";
  else if (name.length < 2) fields.name = "Nama produk minimal 2 karakter.";
  else if (name.length > 80) fields.name = "Nama produk maksimal 80 karakter.";

  if (!Number.isFinite(price)) fields.price = "Harga wajib diisi dengan angka.";
  else if (!Number.isInteger(price) || price <= 0)
    fields.price = "Harga harus berupa angka bulat positif.";
  else if (price < 1000) fields.price = "Harga minimal Rp 1.000.";
  else if (price > 10000000) fields.price = "Harga maksimal Rp 10.000.000.";

  if (!description) fields.description = "Deskripsi wajib diisi.";
  else if (description.length < 10) fields.description = "Deskripsi minimal 10 karakter.";
  else if (description.length > 600) fields.description = "Deskripsi maksimal 600 karakter.";

  if (!category) fields.category = "Kategori wajib dipilih.";
  else if (!CATEGORIES.includes(category)) fields.category = "Kategori tidak dikenali.";

  const imageError = validateImageUrl(image_url);
  if (imageError) fields.image_url = imageError;

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    data: { name, price, description, category, image_url },
  };
}

export function validateInquiry(input = {}) {
  const fields = {};
  const name = asText(input.name);
  const email = asText(input.email);
  const message = asText(input.message);

  if (!name) fields.name = "Nama wajib diisi.";
  else if (name.length < 2) fields.name = "Nama minimal 2 karakter.";
  else if (name.length > 80) fields.name = "Nama maksimal 80 karakter.";

  if (!email) fields.email = "Email wajib diisi.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    fields.email = "Format email belum benar.";

  if (!message) fields.message = "Pesan wajib diisi.";
  else if (message.length < 10) fields.message = "Pesan minimal 10 karakter.";
  else if (message.length > 1000) fields.message = "Pesan maksimal 1.000 karakter.";

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    data: { name, email, message },
  };
}

export function parseProductId(value) {
  const id = Number.parseInt(String(value), 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function isOrderCode(value) {
  return /^PGR-[A-Z0-9]{10}$/.test(String(value || ""));
}

export function validateOrder(input = {}) {
  const fields = {};
  const customer =
    input.customer && typeof input.customer === "object" ? input.customer : {};

  const name = asText(customer.name);
  const email = asText(customer.email);
  const phone = asText(customer.phone);
  const address = asText(customer.address);
  const city = asText(customer.city);
  const postalCode = asText(customer.postalCode ?? customer.postal_code);
  const notes = asText(customer.notes);
  const shippingMethod = asText(input.shippingMethod ?? input.shipping_method);
  const paymentMethod = asText(input.paymentMethod ?? input.payment_method);

  if (!name) fields.name = "Nama penerima wajib diisi.";
  else if (name.length < 2) fields.name = "Nama minimal 2 karakter.";
  else if (name.length > 80) fields.name = "Nama maksimal 80 karakter.";

  if (!email) fields.email = "Email wajib diisi.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
    fields.email = "Format email belum benar.";

  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone) fields.phone = "Nomor telepon wajib diisi.";
  else if (phoneDigits.length < 8 || phoneDigits.length > 15)
    fields.phone = "Nomor telepon harus 8–15 digit.";
  else if (!/^[+\d\s().-]+$/.test(phone))
    fields.phone = "Nomor telepon mengandung karakter tidak valid.";

  if (!address) fields.address = "Alamat pengiriman wajib diisi.";
  else if (address.length < 10) fields.address = "Alamat minimal 10 karakter.";
  else if (address.length > 300) fields.address = "Alamat maksimal 300 karakter.";

  if (!city) fields.city = "Kota wajib diisi.";
  else if (city.length > 80) fields.city = "Kota maksimal 80 karakter.";

  if (!postalCode) fields.postal_code = "Kode pos wajib diisi.";
  else if (!/^\d{4,6}$/.test(postalCode))
    fields.postal_code = "Kode pos harus 4–6 digit angka.";

  if (notes.length > 500) fields.notes = "Catatan maksimal 500 karakter.";

  if (!shippingMethod) fields.shipping_method = "Pilih metode pengiriman.";
  else if (!Object.hasOwn(SHIPPING_OPTIONS, shippingMethod))
    fields.shipping_method = "Metode pengiriman tidak dikenali.";

  if (!paymentMethod) fields.payment_method = "Pilih metode pembayaran.";
  else if (!Object.hasOwn(PAYMENT_OPTIONS, paymentMethod))
    fields.payment_method = "Metode pembayaran tidak dikenali.";

  const rawItems = Array.isArray(input.items) ? input.items : [];
  const items = [];

  if (rawItems.length === 0) {
    fields.items = "Keranjang Anda masih kosong.";
  } else if (rawItems.length > 20) {
    fields.items = "Terlalu banyak jenis produk dalam satu pesanan.";
  } else {
    for (const item of rawItems) {
      const id = parseProductId(item?.id ?? item?.productId);
      const quantity = Number.parseInt(String(item?.quantity ?? ""), 10);
      if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        fields.items = "Periksa kembali jumlah produk di keranjang.";
        break;
      }
      items.push({ id, quantity });
    }
  }

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    data: {
      customer: { name, email, phone, address, city, postalCode, notes },
      items,
      shippingMethod,
      paymentMethod,
    },
  };
}

export function validateOrderStatus(input = {}) {
  const fields = {};
  const paymentStatus = asText(input.paymentStatus ?? input.payment_status);
  const orderStatus = asText(input.orderStatus ?? input.order_status);

  if (!paymentStatus && !orderStatus) {
    fields.status = "Pilih status yang ingin diperbarui.";
  }

  if (paymentStatus && !PAYMENT_STATUSES.includes(paymentStatus))
    fields.payment_status = "Status pembayaran tidak dikenali.";

  if (orderStatus && !ORDER_STATUSES.includes(orderStatus))
    fields.order_status = "Status pesanan tidak dikenali.";

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    data: {
      paymentStatus: paymentStatus || null,
      orderStatus: orderStatus || null,
    },
  };
}
