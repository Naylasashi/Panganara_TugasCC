import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { createInquiry } from "@/lib/products";
import { validateInquiry } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  // Honeypot: bot biasanya mengisi kolom yang tidak terlihat.
  if (typeof body.company === "string" && body.company.trim()) {
    return NextResponse.json({ message: "Pesan diterima." }, { status: 201 });
  }

  const { valid, fields, data } = validateInquiry(body);
  if (!valid) {
    return NextResponse.json(
      { error: "Periksa kembali data Anda.", fields },
      { status: 422 },
    );
  }

  try {
    await createInquiry(data);
    return NextResponse.json(
      { message: "Pesan berhasil disimpan." },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: "Layanan sedang tidak tersedia. Silakan coba lagi nanti." },
        { status: 503 },
      );
    }
    console.error("[api/inquiries]", error?.name || "Error", error?.code || "");
    return NextResponse.json(
      { error: "Pesan gagal disimpan. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
