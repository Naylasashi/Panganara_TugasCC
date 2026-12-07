import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { createOrder, listOrders, OrderError } from "@/lib/orders";
import { validateOrder } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function failure(error, fallback) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
      { status: 503 },
    );
  }
  if (error instanceof OrderError) {
    return NextResponse.json(
      { error: error.message, fields: error.fields },
      { status: 422 },
    );
  }
  console.error("[api/orders]", error?.name || "Error", error?.code || "");
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const { valid, fields, data } = validateOrder(body);
  if (!valid) {
    return NextResponse.json(
      { error: "Periksa kembali data pesanan Anda.", fields },
      { status: 422 },
    );
  }

  try {
    const order = await createOrder(data);
    revalidatePath("/manage/orders");
    return NextResponse.json(
      { order, message: "Pesanan berhasil dibuat." },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Pesanan gagal dibuat. Silakan coba lagi.");
  }
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const orders = await listOrders();
    return NextResponse.json(
      { orders, count: orders.length },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Gagal mengambil pesanan.");
  }
}
