import { randomUUID } from "node:crypto";
import { ensureSchema, getSql } from "@/lib/db";

export class HamperError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.name = "HamperError";
    this.fields = fields;
  }
}

const MAX_ITEMS = 12;

function generateCode() {
  return `HMP-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
}

function toBox(row) {
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    description: row.description,
    image_url: row.image_url,
    base_price: Number(row.base_price),
    accent: row.accent,
    sort_order: Number(row.sort_order),
    active: row.active !== false,
  };
}

function toSize(row) {
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    description: row.description,
    image_url: row.image_url,
    capacity: Number(row.capacity),
    extra_price: Number(row.extra_price),
    sort_order: Number(row.sort_order),
    active: row.active !== false,
  };
}

function toTheme(row) {
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    description: row.description,
    accent: row.accent,
    sort_order: Number(row.sort_order),
  };
}

function toRibbon(row) {
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    color: row.color,
    sort_order: Number(row.sort_order),
  };
}

function toRequest(row) {
  return {
    id: Number(row.id),
    code: row.code,
    box_id: row.box_id != null ? Number(row.box_id) : null,
    size_id: row.size_id != null ? Number(row.size_id) : null,
    theme_id: row.theme_id != null ? Number(row.theme_id) : null,
    ribbon_id: row.ribbon_id != null ? Number(row.ribbon_id) : null,
    box_name: row.box_name,
    size_name: row.size_name,
    theme_name: row.theme_name,
    ribbon_name: row.ribbon_name,
    capacity: Number(row.capacity),
    box_price: Number(row.box_price),
    size_price: Number(row.size_price),
    items_price: Number(row.items_price),
    total: Number(row.total),
    items: Array.isArray(row.items) ? row.items : [],
    recipient_name: row.recipient_name,
    card_message: row.card_message,
    customer_name: row.customer_name,
    customer_email: row.customer_email,
    customer_phone: row.customer_phone,
    notes: row.notes,
    status: row.status,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  };
}

export async function listHamperConfig() {
  await ensureSchema();
  const sql = getSql();

  const [boxes, sizes, themes, ribbons] = await Promise.all([
    sql`
      SELECT id, slug, name, description, image_url, base_price, accent, sort_order, active
      FROM hamper_boxes
      WHERE active = true
      ORDER BY sort_order ASC, id ASC
    `,
    sql`
      SELECT id, slug, name, description, image_url, capacity, extra_price, sort_order, active
      FROM hamper_sizes
      WHERE active = true
      ORDER BY sort_order ASC, id ASC
    `,
    sql`
      SELECT id, slug, name, description, accent, sort_order
      FROM hamper_themes
      ORDER BY sort_order ASC, id ASC
    `,
    sql`
      SELECT id, slug, name, color, sort_order
      FROM hamper_ribbons
      ORDER BY sort_order ASC, id ASC
    `,
  ]);

  return {
    boxes: boxes.map(toBox),
    sizes: sizes.map(toSize),
    themes: themes.map(toTheme),
    ribbons: ribbons.map(toRibbon),
  };
}

export async function listHamperAdminConfig() {
  await ensureSchema();
  const sql = getSql();

  const [boxes, sizes] = await Promise.all([
    sql`SELECT * FROM hamper_boxes ORDER BY sort_order ASC, id ASC`,
    sql`SELECT * FROM hamper_sizes ORDER BY sort_order ASC, id ASC`,
  ]);

  return { boxes: boxes.map(toBox), sizes: sizes.map(toSize) };
}

export async function createHamperRequest(input = {}) {
  await ensureSchema();
  const sql = getSql();

  const fields = {};

  const customerName = String(input.customerName ?? input.customer_name ?? "").trim();
  const customerEmail = String(input.customerEmail ?? input.customer_email ?? "").trim();
  const customerPhone = String(input.customerPhone ?? input.customer_phone ?? "").trim();
  const recipientName = String(input.recipientName ?? input.recipient_name ?? "").trim();
  const cardMessage = String(input.cardMessage ?? input.card_message ?? "").trim();
  const notes = String(input.notes ?? "").trim();

  if (!customerName) fields.customerName = "Nama Anda wajib diisi.";
  else if (customerName.length < 2) fields.customerName = "Nama minimal 2 karakter.";
  else if (customerName.length > 80) fields.customerName = "Nama maksimal 80 karakter.";

  if (!customerEmail) fields.customerEmail = "Email wajib diisi.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customerEmail))
    fields.customerEmail = "Format email belum benar.";

  if (customerPhone) {
    const digits = customerPhone.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15)
      fields.customerPhone = "Nomor telepon harus 8–15 digit.";
  }

  if (recipientName.length > 80) fields.recipientName = "Nama penerima maksimal 80 karakter.";
  if (cardMessage.length > 300) fields.cardMessage = "Pesan kartu maksimal 300 karakter.";
  if (notes.length > 500) fields.notes = "Catatan maksimal 500 karakter.";

  const boxId = Number.parseInt(String(input.boxId ?? input.box_id ?? ""), 10);
  const sizeId = Number.parseInt(String(input.sizeId ?? input.size_id ?? ""), 10);
  const themeId = Number.parseInt(String(input.themeId ?? input.theme_id ?? ""), 10);
  const ribbonId = Number.parseInt(String(input.ribbonId ?? input.ribbon_id ?? ""), 10);

  if (!Number.isInteger(boxId) || boxId <= 0) fields.boxId = "Pilih jenis kemasan.";
  if (!Number.isInteger(sizeId) || sizeId <= 0) fields.sizeId = "Pilih ukuran hamper.";

  if (Object.keys(fields).length > 0) {
    throw new HamperError("Periksa kembali data Anda.", fields);
  }

  const [box] = await sql`
    SELECT id, slug, name, base_price, accent FROM hamper_boxes
    WHERE id = ${boxId} AND active = true LIMIT 1
  `;
  if (!box) {
    throw new HamperError("Kemasan tidak tersedia.", {
      boxId: "Kemasan ini tidak lagi tersedia. Pilih kemasan lain.",
    });
  }

  const [size] = await sql`
    SELECT id, slug, name, capacity, extra_price FROM hamper_sizes
    WHERE id = ${sizeId} AND active = true LIMIT 1
  `;
  if (!size) {
    throw new HamperError("Ukuran tidak tersedia.", {
      sizeId: "Ukuran ini tidak lagi tersedia. Pilih ukuran lain.",
    });
  }

  let theme = null;
  if (Number.isInteger(themeId) && themeId > 0) {
    [theme] = await sql`SELECT id, name FROM hamper_themes WHERE id = ${themeId} LIMIT 1`;
  }

  let ribbon = null;
  if (Number.isInteger(ribbonId) && ribbonId > 0) {
    [ribbon] = await sql`SELECT id, name FROM hamper_ribbons WHERE id = ${ribbonId} LIMIT 1`;
  }

  const rawItems = Array.isArray(input.items) ? input.items : [];
  if (rawItems.length === 0) {
    throw new HamperError("Pilih minimal satu kue untuk diisi ke hamper.", {
      items: "Hamper masih kosong.",
    });
  }
  if (rawItems.length > MAX_ITEMS) {
    throw new HamperError("Terlalu banyak jenis kue dalam satu hamper.", {
      items: `Maksimal ${MAX_ITEMS} jenis kue.`,
    });
  }

  // Gabungkan kuantitas untuk produk yang sama.
  const quantities = new Map();
  for (const item of rawItems) {
    const id = Number.parseInt(String(item?.id ?? item?.productId ?? ""), 10);
    const quantity = Number.parseInt(String(item?.quantity ?? ""), 10);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(quantity) || quantity < 1) {
      throw new HamperError("Periksa kembali isi hamper Anda.", {
        items: "Jumlah kue tidak valid.",
      });
    }
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }

  const totalJars = [...quantities.values()].reduce((sum, q) => sum + q, 0);
  if (totalJars > Number(size.capacity)) {
    throw new HamperError("Isi hamper melebihi kapasitas.", {
      items: `Ukuran ${size.name} hanya menampung ${size.capacity} jar. Kurangi isi atau pilih ukuran lebih besar.`,
    });
  }

  const ids = [...quantities.keys()];
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(", ");
  const rows = await sql.query(
    `SELECT id, name, price, image_url FROM products WHERE id IN (${placeholders})`,
    ids,
  );
  const productMap = new Map(rows.map((row) => [Number(row.id), row]));

  const items = [];
  let itemsPrice = 0;
  for (const [id, quantity] of quantities) {
    const product = productMap.get(id);
    if (!product) {
      throw new HamperError("Salah satu kue tidak lagi tersedia.", {
        items: "Perbarui pilihan hamper Anda, lalu coba lagi.",
      });
    }
    const price = Number(product.price);
    itemsPrice += price * quantity;
    items.push({
      product_id: id,
      name: product.name,
      price,
      quantity,
      image_url: product.image_url || "",
    });
  }

  const boxPrice = Number(box.base_price);
  const sizePrice = Number(size.extra_price);
  const total = boxPrice + sizePrice + itemsPrice;
  const code = generateCode();

  const [created] = await sql`
    INSERT INTO hamper_requests (
      code, box_id, size_id, theme_id, ribbon_id,
      box_name, size_name, theme_name, ribbon_name, capacity,
      box_price, size_price, items_price, total, items,
      recipient_name, card_message,
      customer_name, customer_email, customer_phone, notes
    ) VALUES (
      ${code}, ${box.id}, ${size.id},
      ${theme ? theme.id : null}, ${ribbon ? ribbon.id : null},
      ${box.name}, ${size.name}, ${theme ? theme.name : ""}, ${ribbon ? ribbon.name : ""},
      ${Number(size.capacity)},
      ${boxPrice}, ${sizePrice}, ${itemsPrice}, ${total},
      ${JSON.stringify(items)}::jsonb,
      ${recipientName}, ${cardMessage},
      ${customerName}, ${customerEmail}, ${customerPhone}, ${notes}
    )
    RETURNING *
  `;

  return toRequest(created);
}

export async function listHamperRequests() {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM hamper_requests ORDER BY created_at DESC, id DESC LIMIT 200
  `;
  return rows.map(toRequest);
}

export async function getHamperRequestByCode(code) {
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`
    SELECT * FROM hamper_requests WHERE code = ${String(code || "").toUpperCase()} LIMIT 1
  `;
  return row ? toRequest(row) : null;
}

export async function updateHamperRequestStatus(code, status) {
  await ensureSchema();
  const sql = getSql();
  const allowed = ["new", "contacted", "quoted", "completed", "cancelled"];
  if (!allowed.includes(status)) {
    throw new HamperError("Status tidak dikenali.", { status: "Status tidak dikenali." });
  }
  const [row] = await sql`
    UPDATE hamper_requests
    SET status = ${status}, updated_at = now()
    WHERE code = ${String(code || "").toUpperCase()}
    RETURNING *
  `;
  if (!row) throw new HamperError("Permintaan tidak ditemukan.");
  return toRequest(row);
}

/* ---------------------------- Admin: boxes ---------------------------- */

function validateBox(input = {}) {
  const fields = {};
  const name = String(input.name ?? "").trim();
  const slug = String(input.slug ?? "").trim().toLowerCase();
  const description = String(input.description ?? "").trim();
  const image_url = String(input.image_url ?? "").trim();
  const accent = String(input.accent ?? "#54242b").trim();
  const base_price = Number.parseInt(String(input.base_price ?? ""), 10);
  const sort_order = Number.parseInt(String(input.sort_order ?? "0"), 10) || 0;

  if (!name) fields.name = "Nama kemasan wajib diisi.";
  else if (name.length > 80) fields.name = "Nama maksimal 80 karakter.";
  if (!slug) fields.slug = "Slug wajib diisi.";
  else if (!/^[a-z0-9-]{2,60}$/.test(slug))
    fields.slug = "Slug hanya huruf kecil, angka, dan tanda hubung.";
  if (!Number.isInteger(base_price) || base_price < 0)
    fields.base_price = "Harga dasar harus angka bulat ≥ 0.";
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) fields.accent = "Warna aksen harus format #rrggbb.";
  if (description.length > 500) fields.description = "Deskripsi maksimal 500 karakter.";
  if (image_url && image_url.length > 500) fields.image_url = "URL gambar terlalu panjang.";

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    data: { name, slug, description, image_url, accent, base_price, sort_order },
  };
}

export async function createHamperBox(input) {
  await ensureSchema();
  const sql = getSql();
  const { valid, fields, data } = validateBox(input);
  if (!valid) throw new HamperError("Periksa data kemasan.", fields);
  try {
    const [row] = await sql`
      INSERT INTO hamper_boxes (slug, name, description, image_url, base_price, accent, sort_order)
      VALUES (${data.slug}, ${data.name}, ${data.description}, ${data.image_url}, ${data.base_price}, ${data.accent}, ${data.sort_order})
      RETURNING *
    `;
    return toBox(row);
  } catch (error) {
    if (String(error?.code) === "23505")
      throw new HamperError("Slug sudah dipakai.", { slug: "Slug sudah dipakai." });
    throw error;
  }
}

export async function updateHamperBox(id, input) {
  await ensureSchema();
  const sql = getSql();
  const boxId = Number.parseInt(String(id), 10);
  if (!Number.isInteger(boxId)) throw new HamperError("Kemasan tidak ditemukan.");
  const { valid, fields, data } = validateBox(input);
  if (!valid) throw new HamperError("Periksa data kemasan.", fields);
  try {
    const [row] = await sql`
      UPDATE hamper_boxes SET
        slug = ${data.slug}, name = ${data.name}, description = ${data.description},
        image_url = ${data.image_url}, base_price = ${data.base_price},
        accent = ${data.accent}, sort_order = ${data.sort_order}, updated_at = now()
      WHERE id = ${boxId}
      RETURNING *
    `;
    if (!row) throw new HamperError("Kemasan tidak ditemukan.");
    return toBox(row);
  } catch (error) {
    if (String(error?.code) === "23505")
      throw new HamperError("Slug sudah dipakai.", { slug: "Slug sudah dipakai." });
    throw error;
  }
}

export async function setHamperBoxActive(id, active) {
  await ensureSchema();
  const sql = getSql();
  const boxId = Number.parseInt(String(id), 10);
  const [row] = await sql`
    UPDATE hamper_boxes SET active = ${Boolean(active)}, updated_at = now()
    WHERE id = ${boxId} RETURNING *
  `;
  if (!row) throw new HamperError("Kemasan tidak ditemukan.");
  return toBox(row);
}

/* ---------------------------- Admin: sizes ---------------------------- */

function validateSize(input = {}) {
  const fields = {};
  const name = String(input.name ?? "").trim();
  const slug = String(input.slug ?? "").trim().toLowerCase();
  const description = String(input.description ?? "").trim();
  const image_url = String(input.image_url ?? "").trim();
  const capacity = Number.parseInt(String(input.capacity ?? ""), 10);
  const extra_price = Number.parseInt(String(input.extra_price ?? ""), 10);
  const sort_order = Number.parseInt(String(input.sort_order ?? "0"), 10) || 0;

  if (!name) fields.name = "Nama ukuran wajib diisi.";
  else if (name.length > 80) fields.name = "Nama maksimal 80 karakter.";
  if (!slug) fields.slug = "Slug wajib diisi.";
  else if (!/^[a-z0-9-]{2,60}$/.test(slug))
    fields.slug = "Slug hanya huruf kecil, angka, dan tanda hubung.";
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 50)
    fields.capacity = "Kapasitas harus 1–50 jar.";
  if (!Number.isInteger(extra_price) || extra_price < 0)
    fields.extra_price = "Biaya tambahan harus angka bulat ≥ 0.";
  if (description.length > 500) fields.description = "Deskripsi maksimal 500 karakter.";
  if (image_url && image_url.length > 500) fields.image_url = "URL gambar terlalu panjang.";

  return {
    valid: Object.keys(fields).length === 0,
    fields,
    data: { name, slug, description, image_url, capacity, extra_price, sort_order },
  };
}

export async function createHamperSize(input) {
  await ensureSchema();
  const sql = getSql();
  const { valid, fields, data } = validateSize(input);
  if (!valid) throw new HamperError("Periksa data ukuran.", fields);
  try {
    const [row] = await sql`
      INSERT INTO hamper_sizes (slug, name, description, image_url, capacity, extra_price, sort_order)
      VALUES (${data.slug}, ${data.name}, ${data.description}, ${data.image_url}, ${data.capacity}, ${data.extra_price}, ${data.sort_order})
      RETURNING *
    `;
    return toSize(row);
  } catch (error) {
    if (String(error?.code) === "23505")
      throw new HamperError("Slug sudah dipakai.", { slug: "Slug sudah dipakai." });
    throw error;
  }
}

export async function updateHamperSize(id, input) {
  await ensureSchema();
  const sql = getSql();
  const sizeId = Number.parseInt(String(id), 10);
  if (!Number.isInteger(sizeId)) throw new HamperError("Ukuran tidak ditemukan.");
  const { valid, fields, data } = validateSize(input);
  if (!valid) throw new HamperError("Periksa data ukuran.", fields);
  try {
    const [row] = await sql`
      UPDATE hamper_sizes SET
        slug = ${data.slug}, name = ${data.name}, description = ${data.description},
        image_url = ${data.image_url}, capacity = ${data.capacity},
        extra_price = ${data.extra_price}, sort_order = ${data.sort_order}, updated_at = now()
      WHERE id = ${sizeId}
      RETURNING *
    `;
    if (!row) throw new HamperError("Ukuran tidak ditemukan.");
    return toSize(row);
  } catch (error) {
    if (String(error?.code) === "23505")
      throw new HamperError("Slug sudah dipakai.", { slug: "Slug sudah dipakai." });
    throw error;
  }
}

export async function setHamperSizeActive(id, active) {
  await ensureSchema();
  const sql = getSql();
  const sizeId = Number.parseInt(String(id), 10);
  const [row] = await sql`
    UPDATE hamper_sizes SET active = ${Boolean(active)}, updated_at = now()
    WHERE id = ${sizeId} RETURNING *
  `;
  if (!row) throw new HamperError("Ukuran tidak ditemukan.");
  return toSize(row);
}
