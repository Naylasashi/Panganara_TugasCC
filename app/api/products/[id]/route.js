import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { deleteProduct, getProductById, updateProduct } from "@/lib/products";
import { parseProductId, validateProduct } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function failure(error, fallback) {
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
  console.error("[api/products/:id]", error?.name || "Error", error?.code || "");
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const productId = parseProductId(id);
  if (!productId) {
    return NextResponse.json({ error: "ID produk tidak valid." }, { status: 400 });
  }

  try {
    const product = await getProductById(productId);
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json(
      { product },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Gagal mengambil produk.");
  }
}

export async function PUT(request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { id } = await params;
  const productId = parseProductId(id);
  if (!productId) {
    return NextResponse.json({ error: "ID produk tidak valid." }, { status: 400 });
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
    const product = await updateProduct(productId, data);
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/manage");
    return NextResponse.json(
      { product, message: "Produk berhasil diperbarui." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Produk gagal diperbarui.");
  }
}

export async function DELETE(_request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { id } = await params;
  const productId = parseProductId(id);
  if (!productId) {
    return NextResponse.json({ error: "ID produk tidak valid." }, { status: 400 });
  }

  try {
    const deleted = await deleteProduct(productId);
    if (!deleted) {
      return NextResponse.json({ error: "Produk tidak ditemukan." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/manage");
    return NextResponse.json(
      { message: "Produk berhasil dihapus." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Produk gagal dihapus.");
  }
}
