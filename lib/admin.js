import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { isAdminConfigured } from "@/lib/payment";

export const ADMIN_COOKIE = "panganara_admin";

export { isAdminConfigured };

/**
 * Token sesi diturunkan dari ADMIN_PASSWORD, bukan menyimpan kata sandi
 * di cookie. Jika ADMIN_PASSWORD berubah, sesi lama otomatis tidak berlaku.
 */
export function adminToken(password = process.env.ADMIN_PASSWORD || "") {
  return createHmac("sha256", password)
    .update("panganara-admin-v1")
    .digest("hex");
}

export async function isAdmin() {
  if (!isAdminConfigured()) return true;

  const store = await cookies();
  const value = store.get(ADMIN_COOKIE)?.value || "";
  const expected = adminToken();

  if (!value || value.length !== expected.length) return false;

  return timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}

export function adminCookieOptions() {
  return {
    name: ADMIN_COOKIE,
    value: adminToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  };
}
