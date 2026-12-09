import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { DatabaseNotConfiguredError } from "@/lib/db";
import {
  HamperError,
  createHamperSize,
  listHamperAdminConfig,
} from "@/lib/hampers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  try {
    const config = await listHamperAdminConfig();
    return NextResponse.json({ sizes: config.sizes }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: "Layanan tidak tersedia." }, { status: 503 });
    }
    console.error("[api/hampers/sizes]", error?.name || "Error");
    return NextResponse.json({ error: "Gagal mengambil data ukuran." }, { status: 500 });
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

  try {
    const size = await createHamperSize(body);
    revalidatePath("/");
    revalidatePath("/manage/hampers");
    return NextResponse.json(
      { size, message: "Ukuran berhasil ditambahkan." },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof HamperError) {
      return NextResponse.json({ error: error.message, fields: error.fields }, { status: 422 });
    }
    console.error("[api/hampers/sizes]", error?.name || "Error");
    return NextResponse.json({ error: "Ukuran gagal ditambahkan." }, { status: 500 });
  }
}
