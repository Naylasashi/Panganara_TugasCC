import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { updateOrderStatus } from "@/lib/orders";
import { isOrderCode, validateOrderStatus } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { code } = await params;
  if (!isOrderCode(code)) {
    return NextResponse.json({ error: "Kode pesanan tidak valid." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const { valid, fields, data } = validateOrderStatus(body);
  if (!valid) {
    return NextResponse.json(
      { error: "Periksa kembali status pesanan.", fields },
      { status: 422 },
    );
  }

  try {
    const order = await updateOrderStatus(code, data);
    if (!order) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    revalidatePath("/manage/orders");
    return NextResponse.json(
      { order, message: "Status pesanan diperbarui." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
        { status: 503 },
      );
    }
    console.error("[api/orders/:code]", error?.name || "Error", error?.code || "");
    return NextResponse.json(
      { error: "Status pesanan gagal diperbarui." },
      { status: 500 },
    );
  }
}
