import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 10;

/**
 * GET /health
 * Melakukan query aktual ke Neon (bukan status statis).
 * Tidak pernah mengembalikan connection string atau kredensial.
 */
export async function GET() {
  const timestamp = new Date().toISOString();

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "disconnected",
        timestamp,
        message: "DATABASE_URL is not configured.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const sql = getSql();
    const startedAt = Date.now();
    const rows = await sql`SELECT 1 AS ok`;
    const latencyMs = Date.now() - startedAt;

    if (rows[0]?.ok !== 1) throw new Error("Unexpected health query result");

    return NextResponse.json(
      {
        status: "healthy",
        database: "connected",
        provider: "Neon",
        timestamp,
        latency_ms: latencyMs,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[health]", error?.name || "Error", error?.code || "");
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "disconnected",
        timestamp,
        message: "Database connection check failed.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
