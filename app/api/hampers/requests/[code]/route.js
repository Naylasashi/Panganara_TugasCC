import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { DatabaseNotConfiguredError } from "@/lib/db";
import {
  HamperError,
  getHamperRequestByCode,
  updateHamperRequestStatus,
} from "@/lib/hampers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request, { params }) {
  const { code } = await params;
  try {
    const hamper = await getHamperRequestByCode(code);
    if (!hamper) {
      return NextResponse.json({ error: "Permintaan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ request: hamper }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
        { status: 503 },
      );
    }
    console.error("[api/hampers/requests/:code]", error?.name || "Error");
    return NextResponse.json({ error: "Gagal mengambil permintaan." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { code } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  try {
    const hamper = await updateHamperRequestStatus(code, String(body.status || ""));
    revalidatePath("/manage/hampers");
    return NextResponse.json(
      { request: hamper, message: "Status diperbarui." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof HamperError) {
      return NextResponse.json({ error: error.message, fields: error.fields }, { status: 422 });
    }
    console.error("[api/hampers/requests/:code]", error?.name || "Error");
    return NextResponse.json({ error: "Status gagal diperbarui." }, { status: 500 });
  }
}
