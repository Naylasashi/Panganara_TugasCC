import { randomUUID } from "node:crypto";
import { ensureSchema, getSql } from "@/lib/db";
import { cartTotals } from "@/lib/shop";

export class OrderError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.name = "OrderError";
    this.fields = fields;
  }
}

function toOrder(row) {
  return {
    id: row.id,
    code: row.code,
    customer_name: row.customer_name,
    customer_email: row.customer_email,
    customer_phone: row.customer_phone,
    address: row.address,
    city: row.city,
    postal_code: row.postal_code,
    notes: row.notes,
    shipping_method: row.shipping_method,
    shipping_cost: Number(row.shipping_cost),
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    payment_method: row.payment_method,
    payment_status: row.payment_status,
    order_status: row.order_status,
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
    item_count: row.item_count != null ? Number(row.item_count) : undefined,
  };
}

function toItem(row) {
  return {
    id: row.id,
    order_id: row.order_id,
    product_id: row.product_id,
    name: row.name,
    price: Number(row.price),
    quantity: Number(row.quantity),
    image_url: row.image_url,
  };
}

function generateCode() {
  return `PGR-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
}

export async function createOrder({ customer, items, shippingMethod, paymentMethod }) {
  await ensureSchema();
  const sql = getSql();

  // Gabungkan kuantitas untuk produk yang sama.
  const quantities = new Map();
  for (const item of items) {
    quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity);
  }

  const ids = [...quantities.keys()];
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(", ");
  const rows = ids.length
    ? await sql.query(
        `SELECT id, name, price, image_url
         FROM products
         WHERE id IN (${placeholders})`,
        ids,
      )
    : [];

  const products = new Map(rows.map((row) => [Number(row.id), row]));

  const lineItems = [];
  for (const [id, quantity] of quantities) {
    const product = products.get(Number(id));
    if (!product) {
      throw new OrderError("Salah satu produk tidak lagi tersedia.", {
        items: "Perbarui keranjang Anda, lalu coba lagi.",
      });
    }
    lineItems.push({
      product_id: Number(product.id),
      name: product.name,
      price: Number(product.price),
      quantity,
      image_url: product.image_url || "",
    });
  }

  if (lineItems.length === 0) {
    throw new OrderError("Keranjang Anda masih kosong.", {
      items: "Tambahkan produk sebelum melanjutkan.",
    });
  }

  const totals = cartTotals(lineItems, shippingMethod);
  const code = generateCode();

  const valueRows = [];
  const itemParams = [];
  lineItems.forEach((item, index) => {
    const base = index * 5;
    valueRows.push(
      `($${base + 2}::int, $${base + 3}, $${base + 4}::int, $${base + 5}::int, $${base + 6})`,
    );
    itemParams.push(
      item.product_id,
      item.name,
      item.price,
      item.quantity,
      item.image_url,
    );
  });

  const results = await sql.transaction((txn) => [
    txn`
      INSERT INTO orders (
        code, customer_name, customer_email, customer_phone,
        address, city, postal_code, notes,
        shipping_method, shipping_cost, subtotal, total,
        payment_method, payment_status, order_status
      )
      VALUES (
        ${code}, ${customer.name}, ${customer.email}, ${customer.phone},
        ${customer.address}, ${customer.city}, ${customer.postalCode}, ${customer.notes},
        ${shippingMethod}, ${totals.shipping}, ${totals.subtotal}, ${totals.total},
        ${paymentMethod}, 'pending', 'new'
      )
      RETURNING *
    `,
    txn.query(
      `INSERT INTO order_items (order_id, product_id, name, price, quantity, image_url)
       SELECT o.id, v.product_id, v.name, v.price, v.quantity, v.image_url
       FROM orders o
       CROSS JOIN (VALUES ${valueRows.join(", ")})
         AS v(product_id, name, price, quantity, image_url)
       WHERE o.code = $1`,
      [code, ...itemParams],
    ),
  ]);

  const orderRow = results[0][0];
  return {
    ...toOrder(orderRow),
    items: lineItems.map((item, index) => ({
      id: index + 1,
      order_id: orderRow.id,
      ...item,
    })),
  };
}

export async function getOrderByCode(code) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM orders WHERE code = ${code} LIMIT 1
  `;
  if (!rows[0]) return null;

  const items = await sql`
    SELECT id, order_id, product_id, name, price, quantity, image_url
    FROM order_items
    WHERE order_id = ${rows[0].id}
    ORDER BY id ASC
  `;

  return {
    ...toOrder(rows[0]),
    items: items.map(toItem),
  };
}

export async function listOrders({ limit = 100 } = {}) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT o.*,
      (SELECT count(*)::int FROM order_items oi WHERE oi.order_id = o.id) AS item_count
    FROM orders o
    ORDER BY o.created_at DESC
    LIMIT ${Math.min(Math.max(Number(limit) || 100, 1), 200)}
  `;
  return rows.map(toOrder);
}

export async function updateOrderStatus(code, { paymentStatus, orderStatus }) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE orders
    SET
      payment_status = COALESCE(${paymentStatus ?? null}, payment_status),
      order_status = COALESCE(${orderStatus ?? null}, order_status),
      updated_at = now()
    WHERE code = ${code}
    RETURNING *
  `;
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function markAwaitingConfirmation(code) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE orders
    SET payment_status = 'awaiting_confirmation', updated_at = now()
    WHERE code = ${code}
      AND payment_status = 'pending'
      AND payment_method = 'transfer'
    RETURNING *
  `;
  return rows[0] ? toOrder(rows[0]) : null;
}
