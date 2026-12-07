import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { getOrderByCode, markAwaitingConfirmation } from "@/lib/orders";
import { isOrderCode } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(_request, { params }) {
  const { code } = await params;

  if (!isOrderCode(code)) {
    return NextResponse.json({ error: "Kode pesanan tidak valid." }, { status: 400 });
  }

  try {
    const updated = await markAwaitingConfirmation(code);
    if (updated) {
      return NextResponse.json(
        {
          order: updated,
          message: "Terima kasih. Konfirmasi pembayaran Anda sedang kami periksa.",
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const existing = await getOrderByCode(code);
    if (!existing) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json(
      {
        error:
          existing.payment_status === "paid"
            ? "Pembayaran pesanan ini sudah tercatat lunas."
            : "Konfirmasi pembayaran tidak tersedia untuk pesanan ini.",
      },
      { status: 409 },
    );
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
        { status: 503 },
      );
    }
    console.error(
      "[api/orders/confirm]",
      error?.name || "Error",
      error?.code || "",
    );
    return NextResponse.json(
      { error: "Konfirmasi gagal diproses. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
