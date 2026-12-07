import { ensureSchema, getSql, isDatabaseConfigured } from "../lib/db.js";

if (!isDatabaseConfigured()) {
  console.error(
    "FAIL: DATABASE_URL belum diatur. Isi .env.local atau hubungkan Neon melalui Vercel Marketplace.",
  );
  process.exit(1);
}

try {
  const sql = getSql();
  const [meta] = await sql`SELECT current_database() AS database, current_user AS db_user`;
  await ensureSchema();

  const [count] = await sql`SELECT count(*)::int AS total FROM products`;
  const [health] = await sql`SELECT 1 AS ok`;

  if (health.ok !== 1) throw new Error("Health query tidak mengembalikan hasil.");

  console.log("PASS: koneksi Neon berhasil.");
  console.log(`  database : ${meta.database}`);
  console.log(`  user     : ${meta.db_user}`);
  console.log(`  produk   : ${count.total}`);
  console.log("  tabel    : products, inquiries, orders, order_items, app_meta siap digunakan.");
  process.exit(0);
} catch (error) {
  console.error("FAIL:", error?.name || "Error", error?.code || "");
  console.error(
    "Periksa DATABASE_URL, status database Neon, dan koneksi internet.",
  );
  process.exit(1);
}
