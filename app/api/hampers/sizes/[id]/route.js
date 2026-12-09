import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { HamperError, setHamperSizeActive, updateHamperSize } from "@/lib/hampers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function PUT(request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  try {
    const size = await updateHamperSize(id, body);
    revalidatePath("/");
    revalidatePath("/manage/hampers");
    return NextResponse.json(
      { size, message: "Ukuran berhasil diperbarui." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof HamperError) {
      return NextResponse.json({ error: error.message, fields: error.fields }, { status: 422 });
    }
    console.error("[api/hampers/sizes/:id]", error?.name || "Error");
    return NextResponse.json({ error: "Ukuran gagal diperbarui." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  try {
    const size = await setHamperSizeActive(id, Boolean(body.active));
    revalidatePath("/");
    revalidatePath("/manage/hampers");
    return NextResponse.json(
      { size, message: size.active ? "Ukuran diaktifkan." : "Ukuran dinonaktifkan." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof HamperError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("[api/hampers/sizes/:id]", error?.name || "Error");
    return NextResponse.json({ error: "Status ukuran gagal diubah." }, { status: 500 });
  }
}
