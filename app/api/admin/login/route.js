import { NextResponse } from "next/server";
import { adminCookieOptions, isAdminConfigured } from "@/lib/admin";

export const runtime = "nodejs";

export async function POST(request) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ ok: true });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const password = typeof body?.password === "string" ? body.password : "";
  const expected = process.env.ADMIN_PASSWORD || "";

  if (!password || password !== expected) {
    return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieOptions());
  return response;
}
