import { ensureSchema, getSql, isDatabaseConfigured } from "@/lib/db";

function toPlain(row) {
  return {
    ...row,
    price: Number(row.price),
    created_at: new Date(row.created_at).toISOString(),
    updated_at: new Date(row.updated_at).toISOString(),
  };
}

export async function listProducts({ category } = {}) {
  await ensureSchema();
  const sql = getSql();

  const rows = category
    ? await sql`
        SELECT id, name, price, description, category, image_url, created_at, updated_at
        FROM products
        WHERE category = ${category}
        ORDER BY id ASC
      `
    : await sql`
        SELECT id, name, price, description, category, image_url, created_at, updated_at
        FROM products
        ORDER BY id ASC
      `;

  return rows.map(toPlain);
}

export async function getProductById(id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, price, description, category, image_url, created_at, updated_at
    FROM products
    WHERE id = ${id}
    LIMIT 1
  `;
  return rows[0] ? toPlain(rows[0]) : null;
}

export async function createProduct(data) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO products (name, price, description, category, image_url)
    VALUES (${data.name}, ${data.price}, ${data.description}, ${data.category}, ${data.image_url})
    RETURNING id, name, price, description, category, image_url, created_at, updated_at
  `;
  return toPlain(rows[0]);
}

export async function updateProduct(id, data) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    UPDATE products
    SET
      name = ${data.name},
      price = ${data.price},
      description = ${data.description},
      category = ${data.category},
      image_url = ${data.image_url},
      updated_at = now()
    WHERE id = ${id}
    RETURNING id, name, price, description, category, image_url, created_at, updated_at
  `;
  return rows[0] ? toPlain(rows[0]) : null;
}

export async function deleteProduct(id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM products
    WHERE id = ${id}
    RETURNING id
  `;
  return Boolean(rows[0]);
}

export async function createInquiry(data) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO inquiries (name, email, message)
    VALUES (${data.name}, ${data.email}, ${data.message})
    RETURNING id, created_at
  `;
  return rows[0];
}

export { isDatabaseConfigured };
