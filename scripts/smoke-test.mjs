const base = (process.argv[2] || process.env.BASE_URL || "http://localhost:3000").replace(
  /\/$/,
  "",
);

let passed = 0;
let failed = 0;

function ok(label, detail = "") {
  passed += 1;
  console.log(`PASS  ${label}${detail ? ` — ${detail}` : ""}`);
}

function fail(label, detail = "") {
  failed += 1;
  console.log(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
}

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  return { response, body };
}

console.log(`Smoke test Panganara → ${base}\n`);

let createdId = null;

try {
  {
    const { response, body } = await request("/health");
    if (response.status === 200 && body.status === "healthy") {
      ok("/health", `database=${body.database}, ${body.latency_ms}ms`);
    } else {
      fail("/health", `HTTP ${response.status}, status=${body.status || "?"}`);
    }
  }

  {
    const { response, body } = await request("/api/products");
    if (response.ok && Array.isArray(body.products)) {
      ok("GET /api/products", `${body.products.length} produk dari Neon`);
    } else {
      fail("GET /api/products", `HTTP ${response.status}`);
    }
  }

  {
    const name = `ZZ Smoke Test ${Date.now()}`;
    const { response, body } = await request("/api/products", {
      method: "POST",
      body: JSON.stringify({
        name,
        price: 12345,
        category: "Sweet Collection",
        image_url: "/images/choco-chip.jpg",
        description: "Produk sementara untuk pengujian otomatis CRUD Panganara.",
      }),
    });
    if (response.status === 201 && body.product?.id) {
      createdId = body.product.id;
      ok("POST /api/products", `id=${createdId}`);
    } else {
      fail("POST /api/products", `HTTP ${response.status} ${body.error || ""}`);
    }
  }

  if (createdId) {
    const { response, body } = await request("/api/products");
    const found = body.products?.some((product) => product.id === createdId);
    if (response.ok && found) ok("READ setelah CREATE", "data persist di Neon");
    else fail("READ setelah CREATE", "produk tidak ditemukan");
  }

  if (createdId) {
    const { response, body } = await request(`/api/products/${createdId}`, {
      method: "PUT",
      body: JSON.stringify({
        name: `ZZ Smoke Test Edited ${Date.now()}`,
        price: 23456,
        category: "Signature Cookies",
        image_url: "/images/nastar.jpg",
        description: "Produk sementara yang telah diperbarui oleh smoke test.",
      }),
    });
    if (response.ok && body.product?.price === 23456) {
      ok("PUT /api/products/:id", "harga diperbarui");
    } else {
      fail("PUT /api/products/:id", `HTTP ${response.status}`);
    }
  }

  if (createdId) {
    const { response, body } = await request(`/api/products/${createdId}`, {
      method: "DELETE",
    });
    if (response.ok) ok("DELETE /api/products/:id", "produk uji dihapus");
    else fail("DELETE /api/products/:id", `HTTP ${response.status} ${body.error || ""}`);
  }

  {
    const { response } = await request("/api/products", {
      method: "POST",
      body: JSON.stringify({
        name: "",
        price: -5,
        category: "Tidak Ada",
        image_url: "javascript:alert(1)",
        description: "x",
      }),
    });
    if (response.status === 422) ok("Validasi input", "input tidak valid ditolak 422");
    else fail("Validasi input", `HTTP ${response.status}, seharusnya 422`);
  }

  {
    const { response } = await request("/api/products/999999999", {
      method: "DELETE",
    });
    if (response.status === 404) ok("404 produk tidak ditemukan");
    else fail("404 produk tidak ditemukan", `HTTP ${response.status}`);
  }
} catch (error) {
  fail("Koneksi ke server", error?.message || "unknown error");
  console.error(
    "\nPastikan dev server berjalan (npm run dev) atau BASE_URL produksi benar.",
  );
}

console.log(`\nHasil: ${passed} PASS, ${failed} FAIL`);
process.exit(failed === 0 ? 0 : 1);
