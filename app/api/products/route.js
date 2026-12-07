import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { CATEGORIES } from "@/lib/categories";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { createProduct, listProducts } from "@/lib/products";
import { validateProduct } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function failure(error, fallback = "Terjadi kesalahan pada server.") {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
      { status: 503 },
    );
  }
  if (error?.code === "23505") {
    return NextResponse.json(
      { error: "Nama produk sudah digunakan. Gunakan nama lain." },
      { status: 409 },
    );
  }
  console.error("[api/products]", error?.name || "Error", error?.code || "");
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "";

  if (category && !CATEGORIES.includes(category)) {
    return NextResponse.json({ error: "Kategori tidak dikenali." }, { status: 400 });
  }

  try {
    const products = await listProducts({ category: category || undefined });
    return NextResponse.json(
      { products, count: products.length },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Gagal mengambil produk.");
  }
}

export async function POST(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const { valid, fields, data } = validateProduct(body);
  if (!valid) {
    return NextResponse.json(
      { error: "Periksa kembali data produk.", fields },
      { status: 422 },
    );
  }

  try {
    const product = await createProduct(data);
    revalidatePath("/");
    revalidatePath("/manage");
    return NextResponse.json(
      { product, message: "Produk berhasil ditambahkan." },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Produk gagal ditambahkan.");
  }
}
