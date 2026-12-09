import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { listHamperConfig } from "@/lib/hampers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const config = await listHamperConfig();
    return NextResponse.json(
      { ...config },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
        { status: 503 },
      );
    }
    console.error("[api/hampers/config]", error?.name || "Error", error?.code || "");
    return NextResponse.json({ error: "Gagal mengambil konfigurasi hamper." }, { status: 500 });
  }
}
