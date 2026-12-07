# PANGANARA — Indonesian Heritage Luxury Cookies

PANGANARA adalah toko kue kering artisan berbasis web yang dibangun sebagai tugas individu mata kuliah **Cloud Computing**. Aplikasi menampilkan brand story, katalog produk dari database cloud, keranjang belanja, checkout, pesanan, pembayaran manual, serta halaman **Product Management** dan **Pesanan** dengan operasi CRUD lengkap.

Tagline: **A Taste of Indonesian Heritage**

---

## 1. Identitas Mahasiswa

| Keterangan | Nilai |
| --- | --- |
| Nama | `[NAMA MAHASISWA]` |
| NIM | `[NIM]` |
| Program Studi | Sistem Informasi |
| Mata Kuliah | Cloud Computing |

> Ganti nilai `student.name` dan `student.nim` di `lib/site.js` sebelum melakukan deployment final. Identitas ini hanya tampil sebagai kredit kecil di bagian paling bawah footer — tidak muncul di navbar maupun metadata publik.

---

## 2. Fitur Utama

- **Landing page editorial** dengan hero, brand story, philosophy band, koleksi produk, craft section, dan contact form.
- **Koleksi produk dari Neon PostgreSQL** — bukan data statis di kode.
- **Keranjang belanja** berbasis `localStorage`, dengan drawer, ubah jumlah, dan hitung subtotal otomatis.
- **Checkout** (`/checkout`): data penerima, pilihan kurir/ambil di atelier, metode pembayaran transfer/COD, dan ringkasan biaya real-time.
- **Pesanan** (`/orders/[code]`): kode pesanan, rincian item, status pesanan, instruksi transfer, dan tombol konfirmasi pembayaran.
- **Pembayaran manual**: transfer bank (detail dari Environment Variables) atau COD. Tidak ada nomor rekening yang dikarang di kode.
- **Product Management** (`/manage`): tambah, lihat, ubah, dan hapus produk.
- **Manajemen Pesanan** (`/manage/orders`): pantau pesanan, ubah status pembayaran dan status pesanan.
- **API CRUD** dengan validasi server-side dan query parameterized; total pesanan dihitung ulang di server dari harga database.
- **Contact form** yang menyimpan pesan ke tabel `inquiries` (dilengkapi honeypot anti-bot).
- **Health check** `/health` yang melakukan query nyata ke database:
  - `200` + `{ status: "healthy" }` jika database terhubung.
  - `503` + `{ status: "unhealthy" }` jika database tidak terhubung.
- **Seed otomatis 12 produk** — dijalankan sekali, ditandai di tabel `app_meta`, tanpa menimpa produk yang sudah diubah admin.
- **Desain responsif** dengan palet heritage: `#54242B`, `#B69A62`, `#F5F0E6`, `#34251F`, `#A65F48`, `#DCCDB9`.
- **Aksesibilitas & keamanan dasar**: semantic HTML, focus states, security headers, validasi input, proteksi admin opsional, dan tidak ada kredensial di sisi client.

---

## 3. Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router, JavaScript) |
| UI | React 19, Tailwind CSS 4 |
| Database | Neon PostgreSQL (serverless) |
| Driver | `@neondatabase/serverless` |
| Hosting | Vercel |
| Integrasi DB | Neon via Vercel Marketplace |

Tidak menggunakan Supabase, Firebase, MySQL, atau database lokal.

---

## 4. Struktur Proyek

```
panganara/
├── app/
│   ├── api/
│   │   ├── products/route.js               # GET (list) + POST (create)
│   │   ├── products/[id]/route.js          # GET + PUT + DELETE
│   │   ├── orders/route.js                 # POST (buat pesanan) + GET (admin)
│   │   ├── orders/[code]/route.js            # PATCH (status pesanan, admin)
│   │   ├── orders/[code]/confirm-payment/route.js  # POST konfirmasi transfer
│   │   ├── admin/login/route.js            # POST login admin opsional
│   │   ├── admin/logout/route.js           # POST logout admin
│   │   └── inquiries/route.js              # POST contact form
│   ├── health/route.js                     # GET /health (query nyata ke Neon)
│   ├── checkout/page.js                    # halaman checkout
│   ├── orders/[code]/page.js               # detail & konfirmasi pesanan
│   ├── manage/page.js                      # halaman Product Management
│   ├── manage/orders/page.js               # halaman manajemen pesanan
│   ├── credits/page.js                     # atribusi foto
│   ├── page.js                             # homepage
│   ├── layout.js                           # metadata, font, navbar, cart provider
│   ├── globals.css                         # theme, pattern batik, komponen
│   ├── error.js                            # error boundary
│   ├── not-found.js                        # halaman 404
│   ├── robots.js                           # robots.txt
│   └── sitemap.js                          # sitemap.xml
├── components/
│   ├── cart/                               # cart provider, drawer, tombol
│   ├── checkout/checkout-form.jsx          # form checkout + ringkasan
│   ├── orders/order-actions.jsx            # tombol konfirmasi pembayaran
│   ├── manage/product-manager.jsx          # UI CRUD produk
│   ├── manage/order-manager.jsx            # UI manajemen pesanan
│   ├── manage/admin-login.jsx              # login admin opsional
│   ├── manage/manage-nav.jsx               # navigasi produk/pesanan
│   ├── site-header.jsx
│   ├── site-footer.jsx
│   ├── collection.jsx
│   ├── contact-form.jsx
│   ├── product-card.jsx
│   └── ...
├── lib/
│   ├── db.js                               # koneksi Neon + schema + seed
│   ├── products.js                         # repository produk & inquiry
│   ├── orders.js                           # repository pesanan
│   ├── shop.js                             # ongkir, pembayaran, total, status
│   ├── payment.js                          # detail bank & konfigurasi admin
│   ├── admin.js                            # sesi admin opsional
│   ├── validation.js                       # validasi input
│   ├── categories.js
│   ├── image-credits.js
│   └── site.js                             # identitas mahasiswa & metadata situs
├── scripts/
│   ├── db-check.mjs                        # cek koneksi & jumlah produk
│   └── smoke-test.mjs                      # tes end-to-end API CRUD
├── public/images/                          # foto produk (ilustrasi, berlisensi)
├── .env.example
└── next.config.mjs
```

---

## 5. Skema Database

### Tabel `products`

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | ID produk |
| `name` | `TEXT NOT NULL` | Nama produk (unik, case-insensitive) |
| `price` | `INTEGER NOT NULL CHECK (price > 0)` | Harga dalam Rupiah |
| `description` | `TEXT NOT NULL` | Deskripsi produk |
| `category` | `TEXT NOT NULL` | Kategori produk |
| `image_url` | `TEXT NOT NULL` | Path/URL gambar |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | Waktu dibuat |
| `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | Waktu diubah |

Index: `products_name_unique` pada `lower(name)` dan `products_category_idx` pada `category`.

### Tabel `inquiries`

| Kolom | Tipe |
| --- | --- |
| `id` | `SERIAL PRIMARY KEY` |
| `name` | `TEXT NOT NULL` |
| `email` | `TEXT NOT NULL` |
| `message` | `TEXT NOT NULL` |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` |

### Tabel `orders`

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | ID pesanan |
| `code` | `TEXT NOT NULL UNIQUE` | Kode publik, format `PGR-XXXXXXXXXX` |
| `customer_name` | `TEXT NOT NULL` | Nama penerima |
| `customer_email` | `TEXT NOT NULL` | Email penerima |
| `customer_phone` | `TEXT NOT NULL` | Telepon penerima |
| `address` | `TEXT NOT NULL` | Alamat pengiriman |
| `city` | `TEXT NOT NULL` | Kota |
| `postal_code` | `TEXT NOT NULL` | Kode pos |
| `notes` | `TEXT NOT NULL DEFAULT ''` | Catatan pembeli |
| `shipping_method` | `TEXT NOT NULL` | `courier` atau `pickup` |
| `shipping_cost` | `INTEGER NOT NULL` | Ongkir (Rupiah) |
| `subtotal` | `INTEGER NOT NULL` | Subtotal (Rupiah) |
| `total` | `INTEGER NOT NULL` | Total akhir (Rupiah) |
| `payment_method` | `TEXT NOT NULL` | `transfer` atau `cod` |
| `payment_status` | `TEXT NOT NULL DEFAULT 'pending'` | `pending`, `awaiting_confirmation`, `paid`, `cancelled` |
| `order_status` | `TEXT NOT NULL DEFAULT 'new'` | `new`, `processing`, `shipped`, `completed`, `cancelled` |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | Waktu dibuat |
| `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | Waktu diubah |

### Tabel `order_items`

| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL PRIMARY KEY` | ID item |
| `order_id` | `INTEGER REFERENCES orders(id) ON DELETE CASCADE` | Relasi ke pesanan |
| `product_id` | `INTEGER` | ID produk saat pemesanan (boleh kosong) |
| `name` | `TEXT NOT NULL` | Nama produk (snapshot) |
| `price` | `INTEGER NOT NULL` | Harga satuan (snapshot) |
| `quantity` | `INTEGER NOT NULL CHECK (quantity > 0)` | Jumlah |
| `image_url` | `TEXT NOT NULL DEFAULT ''` | Gambar (snapshot) |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` | Waktu dibuat |

Schema dibuat otomatis saat request pertama melalui `ensureSchema()`. Seed katalog berisi 12 produk dan hanya dijalankan sekali (ditandai di `app_meta`), sehingga produk yang dihapus admin tidak muncul kembali setelah redeploy. Harga dan total pesanan dihitung ulang di server dari harga produk di database — client hanya mengirim ID produk dan jumlah.

---

## 6. Environment Variables

Buat file `.env.local` di root proyek:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/neondb?sslmode=require"

# Opsional — URL absolut untuk metadata/canonical.
# NEXT_PUBLIC_SITE_URL="https://domain-anda.vercel.app"

# Opsional — detail rekening untuk instruksi transfer.
# Jika salah satu kosong, halaman pesanan meminta pembeli menghubungi kontak.
BANK_NAME=""
BANK_ACCOUNT_NUMBER=""
BANK_ACCOUNT_NAME=""

# Opsional — kata sandi halaman /manage dan /manage/orders.
# Jika kosong, halaman pengelolaan terbuka (cocok untuk demo lokal).
ADMIN_PASSWORD=""
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Connection string **pooled** dari Neon. Di Vercel dibuat otomatis oleh integrasi Marketplace. |
| `NEXT_PUBLIC_SITE_URL` | Tidak | URL absolut untuk metadata/canonical. Jika kosong, memakai URL Vercel atau localhost. |
| `BANK_NAME` | Tidak | Nama bank untuk instruksi transfer, mis. `BCA`. |
| `BANK_ACCOUNT_NUMBER` | Tidak | Nomor rekening tujuan transfer. |
| `BANK_ACCOUNT_NAME` | Tidak | Nama pemilik rekening. |
| `ADMIN_PASSWORD` | Tidak | Jika diisi, `/manage` dan `/manage/orders` meminta login dan API mutasi dilindungi. |

Kode juga menerima `POSTGRES_URL` / `POSTGRES_PRISMA_URL` sebagai fallback untuk kompatibilitas integrasi lama. **Jangan commit `.env.local`.**

> Pembayaran saat ini bersifat **manual** (transfer bank atau COD), bukan payment gateway. Isi `BANK_*` dengan data rekening sungguhan bila ingin menampilkan instruksi transfer. Jika dikosongkan, pembeli diarahkan menghubungi formulir kontak.

---

## 7. Menjalankan Secara Lokal

Prasyarat: Node.js 20+ dan akun Neon.

```powershell
cd "D:\Semester 5\Cloud Computing\UAS\panganara"
cmd /c "npm install"
```

Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL` dengan pooled connection string Neon.

```powershell
cmd /c "npm run db:check"
```

Jika berhasil, perintah menampilkan status koneksi dan jumlah produk (awalnya 12 setelah seed).

Jalankan development server:

```powershell
cmd /c "npm run dev"
```

Buka `http://localhost:3000`. Jika port 3000 dipakai proses lain, Next.js otomatis memakai port berikutnya (misalnya `3001`).

---

## 8. Pengujian

```powershell
# Lint
cmd /c "npm run lint"

# Build produksi
cmd /c "npm run build"

# Cek koneksi database + jumlah produk
cmd /c "npm run db:check"

# Smoke test CRUD end-to-end (server harus berjalan)
cmd /c "npm run test:smoke"
```

`npm run test:smoke` menguji:

1. `GET /health` → `200`.
2. `GET /api/products` → daftar produk (seed 12).
3. `POST /api/products` → membuat produk uji.
4. `GET /api/products/[id]` → membaca produk uji.
5. `PUT /api/products/[id]` → mengubah produk uji.
6. `DELETE /api/products/[id]` → menghapus produk uji.
7. Validasi input tidak valid → `422`.
8. `POST /api/inquiries` → menyimpan pesan.

Default base URL adalah `http://localhost:3000`. Ubah dengan:

```powershell
$env:SMOKE_BASE_URL = "https://domain-anda.vercel.app"
cmd /c "npm run test:smoke"
```

### 8.1 Uji alur pemesanan (manual)

1. Buka beranda, klik **Tambah ke Keranjang** pada satu atau dua produk.
2. Buka drawer keranjang → **Lanjut ke Checkout**.
3. Isi data penerima, pilih kurir/ambil di atelier dan transfer/COD.
4. Klik **Buat Pesanan**; halaman `/orders/[code]` harus menampilkan kode dan rincian.
5. Jika transfer, klik **Saya Sudah Membayar** → status menjadi *Menunggu konfirmasi*.
6. Buka `/manage/orders`, ubah status pembayaran menjadi **Lunas** dan status pesanan menjadi **Diproses/Dikirim**.
7. Muat ulang halaman pesanan untuk memastikan status ikut berubah.

**Catatan:** `ensureSchema()` di-cache per proses. Setelah mengubah schema atau menambah tabel, **restart** `npm run dev` agar tabel baru dibuat.

---

## 9. Deployment ke Vercel

### 9.1 Push ke GitHub

```powershell
cd "D:\Semester 5\Cloud Computing\UAS\panganara"
git add .
git commit -m "feat: PANGANARA storefront with Neon, orders, and manual payment"
git branch -M main
git remote add origin https://github.com/USERNAME/panganara.git
git push -u origin main
```

### 9.2 Import ke Vercel

1. Buka [vercel.com/new](https://vercel.com/new).
2. Import repository `panganara`.
3. Framework Preset: **Next.js** (terdeteksi otomatis).
4. Tambahkan Environment Variable `DATABASE_URL` bila belum memakai integrasi Marketplace.
5. Opsional: tambahkan `BANK_NAME`, `BANK_ACCOUNT_NUMBER`, `BANK_ACCOUNT_NAME`, dan `ADMIN_PASSWORD`.
6. Klik **Deploy**.

Setiap push ke `main` akan memicu **Production Deployment** otomatis.

### 9.3 Menghubungkan Neon melalui Vercel Marketplace

1. Buka project di Vercel → tab **Storage** / **Integrations**.
2. Pilih **Neon** dari Marketplace → **Install**.
3. Buat database baru (region terdekat, misalnya Singapore).
4. Hubungkan ke project `panganara` untuk environment **Production**, **Preview**, dan **Development**.
5. Vercel otomatis menambahkan `DATABASE_URL` (pooled) ke Environment Variables.
6. **Redeploy** project agar environment variable terpakai.

Alternatif lokal: buat database di [neon.tech](https://neon.tech), salin **Pooled connection string**, lalu tempel ke `.env.local`.

### 9.4 Preview Deployment

```powershell
git checkout -b feature/preview-update
# lakukan perubahan
git add .
git commit -m "feat: improve preview experience"
git push -u origin feature/preview-update
```

Vercel otomatis membuat **Preview Deployment** untuk branch tersebut. Setelah diuji dan disetujui:

```powershell
git checkout main
git merge feature/preview-update
git push origin main
```

Push ke `main` memicu **Production Deployment** baru.

---

## 10. Endpoint API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| `GET` | `/api/products` | Daftar produk. Query opsional: `?category=...` |
| `POST` | `/api/products` | Tambah produk (admin) |
| `GET` | `/api/products/[id]` | Detail produk |
| `PUT` | `/api/products/[id]` | Ubah produk (admin) |
| `DELETE` | `/api/products/[id]` | Hapus produk (admin) |
| `POST` | `/api/orders` | Buat pesanan baru |
| `GET` | `/api/orders` | Daftar pesanan (admin) |
| `PATCH` | `/api/orders/[code]` | Ubah status pembayaran/pesanan (admin) |
| `POST` | `/api/orders/[code]/confirm-payment` | Tandai "sudah transfer" |
| `POST` | `/api/admin/login` | Login admin (jika `ADMIN_PASSWORD` diisi) |
| `POST` | `/api/admin/logout` | Logout admin |
| `POST` | `/api/inquiries` | Simpan pesan contact form |
| `GET` | `/health` | Health check dengan query nyata ke Neon |

Contoh body `POST /api/products`:

```json
{
  "name": "Nastar Klasik",
  "price": 68000,
  "description": "Nastar dengan selai nanas...",
  "category": "Signature Cookies",
  "image_url": "/images/nastar.jpg"
}
```

Contoh body `POST /api/orders`:

```json
{
  "customer": {
    "name": "Nama Penerima",
    "email": "nama@email.com",
    "phone": "081234567890",
    "address": "Jalan, nomor rumah, kelurahan, kecamatan",
    "city": "Bandung",
    "postalCode": "40123",
    "notes": "Kartu ucapan ulang tahun"
  },
  "items": [{ "id": 1, "quantity": 2 }],
  "shippingMethod": "courier",
  "paymentMethod": "transfer"
}
```

Kategori yang diterima: `Signature Cookies`, `Traditional Cookies`, `Cheese Collection`, `Sweet Collection`.

Semua query menggunakan parameterized query (`$1`, `$2`, ...) sehingga aman dari SQL injection. Koneksi database hanya dijalankan di server; `DATABASE_URL` tidak pernah dikirim ke browser. Harga dan total pesanan tidak dipercaya dari client — server membacanya ulang dari tabel `products`.

---

## 11. Atribusi Gambar

Foto produk menggunakan gambar berlisensi terbuka dari Wikimedia Commons dan Unsplash sebagai **ilustrasi**, bukan foto resmi PANGANARA. Detail lisensi dan tautan sumber tersedia di halaman `/credits` dan `lib/image-credits.js`.

---

## 12. Catatan Keamanan

- `.env.local` diabaikan oleh Git.
- Tidak ada kredensial di source code atau bundle client.
- Query database parameterized.
- Validasi input di server (`lib/validation.js`).
- Security headers diatur di `next.config.mjs`.
- `/health` tidak mengembalikan connection string, hanya status dan latency.
