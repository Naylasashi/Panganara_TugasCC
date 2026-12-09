import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { HamperError, createHamperRequest, listHamperRequests } from "@/lib/hampers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function failure(error, fallback = "Terjadi kesalahan pada server.") {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
      { status: 503 },
    );
  }
  console.error("[api/hampers/requests]", error?.name || "Error", error?.code || "");
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  try {
    const requests = await listHamperRequests();
    return NextResponse.json(
      { requests, count: requests.length },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error, "Gagal mengambil permintaan hamper.");
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  // Honeypot: bot biasanya mengisi kolom yang tidak terlihat.
  if (typeof body.company === "string" && body.company.trim()) {
    return NextResponse.json({ message: "Permintaan diterima." }, { status: 201 });
  }

  try {
    const hamper = await createHamperRequest(body);
    revalidatePath("/manage/hampers");
    return NextResponse.json(
      {
        message: "Permintaan hamper berhasil dikirim.",
        request: hamper,
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof HamperError) {
      return NextResponse.json({ error: error.message, fields: error.fields }, { status: 422 });
    }
    return failure(error, "Permintaan hamper gagal dikirim.");
  }
}
