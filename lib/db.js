import { neon } from "@neondatabase/serverless";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL belum dikonfigurasi.");
    this.name = "DatabaseNotConfiguredError";
  }
}

/**
 * Neon melalui Vercel Marketplace menyediakan DATABASE_URL.
 * POSTGRES_URL disediakan oleh integrasi versi lama sebagai cadangan.
 * Nilai kredensial tidak pernah dikirim ke browser.
 */
export function getDatabaseUrl() {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    "";

  if (!url.trim()) throw new DatabaseNotConfiguredError();
  return url;
}

export function isDatabaseConfigured() {
  return Boolean(
    (process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      "").trim(),
  );
}

let client = null;
let cachedUrl = null;

export function getSql() {
  const url = getDatabaseUrl();
  if (!client || cachedUrl !== url) {
    client = neon(url);
    cachedUrl = url;
  }
  return client;
}

let schemaPromise = null;

export function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = initializeSchema().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

const SEED_PRODUCTS = [
  {
    name: "Nastar Klasik",
    price: 68000,
    category: "Signature Cookies",
    image_url: "/images/nastar.jpg",
    description:
      "Nastar dengan kulit butter yang lembut dan selai nanas yang dimasak perlahan hingga pekat. Manis, asam, dan hangat dalam satu gigitan.",
  },
  {
    name: "Kastengel Premium",
    price: 75000,
    category: "Cheese Collection",
    image_url: "/images/kastengel.jpg",
    description:
      "Kastengel renyah dengan keju Edam pilihan dan taburan keju parut. Gurihnya dalam, ringan di lidah, dan wangi butter yang menenangkan.",
  },
  {
    name: "Putri Salju",
    price: 62000,
    category: "Traditional Cookies",
    image_url: "/images/putri-salju.jpg",
    description:
      "Kue bulan sabit yang lumer, dibalut gula halus seperti salju pertama. Lembut, harum butter, dan tidak berlebihan manis.",
  },
  {
    name: "Lidah Kucing",
    price: 55000,
    category: "Traditional Cookies",
    image_url: "/images/lidah-kucing.jpg",
    description:
      "Biskuit tipis bertekstur renyah dengan aroma vanilla dan butter. Ringan, rapuh, dan sempurna menemani secangkir teh.",
  },
  {
    name: "Sagu Keju",
    price: 58000,
    category: "Cheese Collection",
    image_url: "/images/sagu-keju.jpg",
    description:
      "Sagu keju dengan tekstur lumer dan aroma panggang yang khas. Gurih keju yang hangat, dibuat dari resep warisan keluarga.",
  },
  {
    name: "Chocolate Chip Cookies",
    price: 72000,
    category: "Sweet Collection",
    image_url: "/images/choco-chip.jpg",
    description:
      "Cookies tebal dengan cokelat hitam berlimpah, pinggir renyah dan tengah yang lembut. Klasik yang selalu dicari.",
  },
  {
    name: "Kue Semprit",
    price: 52000,
    category: "Traditional Cookies",
    image_url: "/images/semprit.jpg",
    description:
      "Semprit butter berbentuk bunga dengan sentuhan selai di tengah. Manis lembut yang mengingatkan pada meja hari raya.",
  },
  {
    name: "Palm Cheese Cookies",
    price: 64000,
    category: "Cheese Collection",
    image_url: "/images/palm-cheese.jpg",
    description:
      "Cookies berlapis berbentuk daun palem dengan keju tajam yang seimbang. Renyah berlapis, gurih memikat.",
  },
  {
    name: "Kue Kacang",
    price: 56000,
    category: "Traditional Cookies",
    image_url: "/images/kue-kacang.jpg",
    description:
      "Kue kacang tanah sangrai yang harum dan renyah, dibentuk bulat sederhana seperti di toples hari raya. Gurih, manis, dan akrab.",
  },
  {
    name: "Biji Ketapang",
    price: 54000,
    category: "Traditional Cookies",
    image_url: "/images/biji-ketapang.jpg",
    description:
      "Kue kering kecil bertekstur renyah dari santan dan tepung, dipanggang hingga keemasan. Camilan sore yang bersahaja.",
  },
  {
    name: "Kue Satu",
    price: 52000,
    category: "Traditional Cookies",
    image_url: "/images/kue-satu.jpg",
    description:
      "Kue mung bean yang lumer di mulut dengan manis lembut dan aroma khas. Klasik yang selalu hadir di meja keluarga.",
  },
  {
    name: "Kue Bawang",
    price: 59000,
    category: "Signature Cookies",
    image_url: "/images/kue-bawang.jpg",
    description:
      "Kue kering gurih beraroma bawang dengan taburan wijen. Renyah dan ringan — pas untuk teman berbincang tanpa manis berlebih.",
  },
];

async function initializeSchema() {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL CHECK (price > 0),
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS products_name_unique
    ON products (lower(name))
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS products_category_idx
    ON products (category)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS inquiries (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      shipping_method TEXT NOT NULL,
      shipping_cost INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
      subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
      total INTEGER NOT NULL CHECK (total >= 0),
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      order_status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS orders_created_idx
    ON orders (created_at DESC)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER,
      name TEXT NOT NULL,
      price INTEGER NOT NULL CHECK (price >= 0),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      image_url TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS order_items_order_idx
    ON order_items (order_id)
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  // Seed hanya dijalankan sekali, ditandai di app_meta. Dengan begitu produk
  // yang dihapus admin tidak muncul kembali saat proses baru dijalankan,
  // sementara database lama yang belum punya 12 produk tetap dilengkapi.
  const [seedState] = await sql`
    SELECT value FROM app_meta WHERE key = 'seed_products_v2' LIMIT 1
  `;

  if (!seedState) {
    // Seluruh nilai dikirim sebagai parameter ($1, $2, ...) — bukan string SQL.
    const params = [];
    const placeholders = SEED_PRODUCTS.map((product, index) => {
      const offset = index * 5;
      params.push(
        product.name,
        product.price,
        product.description,
        product.category,
        product.image_url,
      );
      return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5})`;
    }).join(", ");

    await sql.query(
      `INSERT INTO products (name, price, description, category, image_url)
       SELECT v.name, v.price::integer, v.description, v.category, v.image_url
       FROM (VALUES ${placeholders})
         AS v(name, price, description, category, image_url)
       WHERE NOT EXISTS (
         SELECT 1 FROM products p WHERE lower(p.name) = lower(v.name)
       )
       ON CONFLICT DO NOTHING`,
      params,
    );

    await sql`
      INSERT INTO app_meta (key, value)
      VALUES ('seed_products_v2', 'done')
      ON CONFLICT (key) DO NOTHING
    `;
  }
}
