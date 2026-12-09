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

const SEED_HAMPER_BOXES = [
  {
    slug: "luxury-rigid",
    name: "Luxury Rigid Box",
    description:
      "Kotak kaku berlapis kain burgundy dengan tutup magnet dan ornamen kawung beraksen gold. Pilihan paling formal untuk hadiah istimewa.",
    image_url: "/images/hampers/box-luxury-rigid.svg",
    base_price: 45000,
    accent: "#54242b",
    sort_order: 1,
  },
  {
    slug: "magnetic-gift",
    name: "Magnetic Gift Box",
    description:
      "Kotak cocoa dengan tutup magnetik dan panel ivory bermotif parang. Rapi, kokoh, dan mudah dibuka tanpa merusak kemasan.",
    image_url: "/images/hampers/box-magnetic.svg",
    base_price: 55000,
    accent: "#7a5a3a",
    sort_order: 2,
  },
  {
    slug: "premium-drawer",
    name: "Premium Drawer Box",
    description:
      "Kemasan laci dengan tarikan gold dan sekat isian. Memberi pengalaman membuka hadiah yang perlahan dan berkesan.",
    image_url: "/images/hampers/box-drawer.svg",
    base_price: 60000,
    accent: "#a65f48",
    sort_order: 3,
  },
  {
    slug: "woven-basket",
    name: "Woven Traditional Basket",
    description:
      "Keranjang rotan anyaman dengan alas linen ivory. Hangat, alami, dan kental nuansa Nusantara.",
    image_url: "/images/hampers/box-basket.svg",
    base_price: 50000,
    accent: "#b69a62",
    sort_order: 4,
  },
  {
    slug: "classic-tin",
    name: "Classic Cookie Tin",
    description:
      "Kaleng kue klasik berwarna burgundy dengan aksen gold. Cocok untuk hadiah yang ingin disimpan lama setelah isinya habis.",
    image_url: "/images/hampers/box-tin.svg",
    base_price: 30000,
    accent: "#3d181e",
    sort_order: 5,
  },
  {
    slug: "festive-hampers",
    name: "Festive Hampers Box",
    description:
      "Hamper besar bertingkat dengan pita gold, kartu ucapan, dan dekorasi kering. Ditujukan untuk momen perayaan besar.",
    image_url: "/images/hampers/box-festive.svg",
    base_price: 70000,
    accent: "#8a3a3a",
    sort_order: 6,
  },
];

const SEED_HAMPER_SIZES = [
  {
    slug: "small",
    name: "Small",
    description: "Untuk 3 jar kue. Cocok sebagai ucapan terima kasih yang ringkas.",
    image_url: "",
    capacity: 3,
    extra_price: 0,
    sort_order: 1,
  },
  {
    slug: "medium",
    name: "Medium",
    description: "Untuk 5 jar kue. Pilihan seimbang untuk hadiah pribadi.",
    image_url: "",
    capacity: 5,
    extra_price: 40000,
    sort_order: 2,
  },
  {
    slug: "large",
    name: "Large",
    description: "Untuk 8 jar kue. Ideal untuk keluarga dan rekan kerja.",
    image_url: "",
    capacity: 8,
    extra_price: 90000,
    sort_order: 3,
  },
  {
    slug: "premium-grand",
    name: "Premium Grand",
    description: "Untuk 12 jar kue. Hamper perayaan paling lengkap dan megah.",
    image_url: "",
    capacity: 12,
    extra_price: 160000,
    sort_order: 4,
  },
];

const SEED_HAMPER_THEMES = [
  { slug: "birthday", name: "Birthday", description: "Ulang tahun yang hangat dan personal.", accent: "#a65f48", sort_order: 1 },
  { slug: "wedding", name: "Wedding", description: "Penghargaan untuk momen sakral.", accent: "#b69a62", sort_order: 2 },
  { slug: "corporate", name: "Corporate Gift", description: "Kesan profesional untuk mitra dan klien.", accent: "#54242b", sort_order: 3 },
  { slug: "thank-you", name: "Thank You", description: "Ucapan tulus tanpa banyak kata.", accent: "#7a5a3a", sort_order: 4 },
  { slug: "festive", name: "Festive Season", description: "Untuk hari raya dan perayaan akhir tahun.", accent: "#8a3a3a", sort_order: 5 },
];

const SEED_HAMPER_RIBBONS = [
  { slug: "antique-gold", name: "Antique Gold", color: "#b69a62", sort_order: 1 },
  { slug: "deep-burgundy", name: "Deep Burgundy", color: "#54242b", sort_order: 2 },
  { slug: "ivory-satin", name: "Ivory Satin", color: "#f5f0e6", sort_order: 3 },
  { slug: "muted-terracotta", name: "Muted Terracotta", color: "#a65f48", sort_order: 4 },
];

async function seedHamperTables(sql) {
  const [state] = await sql`
    SELECT value FROM app_meta WHERE key = 'seed_hampers_v1' LIMIT 1
  `;
  if (state) return;

  for (const box of SEED_HAMPER_BOXES) {
    await sql`
      INSERT INTO hamper_boxes (slug, name, description, image_url, base_price, accent, sort_order)
      VALUES (${box.slug}, ${box.name}, ${box.description}, ${box.image_url}, ${box.base_price}, ${box.accent}, ${box.sort_order})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  for (const size of SEED_HAMPER_SIZES) {
    await sql`
      INSERT INTO hamper_sizes (slug, name, description, image_url, capacity, extra_price, sort_order)
      VALUES (${size.slug}, ${size.name}, ${size.description}, ${size.image_url}, ${size.capacity}, ${size.extra_price}, ${size.sort_order})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  for (const theme of SEED_HAMPER_THEMES) {
    await sql`
      INSERT INTO hamper_themes (slug, name, description, accent, sort_order)
      VALUES (${theme.slug}, ${theme.name}, ${theme.description}, ${theme.accent}, ${theme.sort_order})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  for (const ribbon of SEED_HAMPER_RIBBONS) {
    await sql`
      INSERT INTO hamper_ribbons (slug, name, color, sort_order)
      VALUES (${ribbon.slug}, ${ribbon.name}, ${ribbon.color}, ${ribbon.sort_order})
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  await sql`
    INSERT INTO app_meta (key, value)
    VALUES ('seed_hampers_v1', 'done')
    ON CONFLICT (key) DO NOTHING
  `;
}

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

  await sql`
    CREATE TABLE IF NOT EXISTS hamper_boxes (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      base_price INTEGER NOT NULL DEFAULT 0 CHECK (base_price >= 0),
      accent TEXT NOT NULL DEFAULT '#54242b',
      sort_order INTEGER NOT NULL DEFAULT 0,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS hamper_sizes (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      capacity INTEGER NOT NULL DEFAULT 1 CHECK (capacity > 0),
      extra_price INTEGER NOT NULL DEFAULT 0 CHECK (extra_price >= 0),
      sort_order INTEGER NOT NULL DEFAULT 0,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS hamper_themes (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      accent TEXT NOT NULL DEFAULT '#54242b',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS hamper_ribbons (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#b69a62',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS hamper_requests (
      id SERIAL PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      box_id INTEGER REFERENCES hamper_boxes(id) ON DELETE SET NULL,
      size_id INTEGER REFERENCES hamper_sizes(id) ON DELETE SET NULL,
      theme_id INTEGER REFERENCES hamper_themes(id) ON DELETE SET NULL,
      ribbon_id INTEGER REFERENCES hamper_ribbons(id) ON DELETE SET NULL,
      box_name TEXT NOT NULL DEFAULT '',
      size_name TEXT NOT NULL DEFAULT '',
      theme_name TEXT NOT NULL DEFAULT '',
      ribbon_name TEXT NOT NULL DEFAULT '',
      capacity INTEGER NOT NULL DEFAULT 0,
      box_price INTEGER NOT NULL DEFAULT 0,
      size_price INTEGER NOT NULL DEFAULT 0,
      items_price INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      items JSONB NOT NULL DEFAULT '[]'::jsonb,
      recipient_name TEXT NOT NULL DEFAULT '',
      card_message TEXT NOT NULL DEFAULT '',
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS hamper_requests_created_idx
    ON hamper_requests (created_at DESC)
  `;

  await seedHamperTables(sql);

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
