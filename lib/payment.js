/**
 * Detail pembayaran manual dibaca dari Environment Variables agar tidak ada
 * nomor rekening yang dikarang di dalam kode. Halaman pesanan hanya
 * menampilkan instruksi transfer apabila detailnya sudah dikonfigurasi.
 */
export function getBankDetails() {
  const bankName = (process.env.BANK_NAME || "").trim();
  const accountNumber = (process.env.BANK_ACCOUNT_NUMBER || "").trim();
  const accountName = (process.env.BANK_ACCOUNT_NAME || "").trim();

  return {
    bankName,
    accountNumber,
    accountName,
    configured: Boolean(bankName && accountNumber && accountName),
  };
}

export function isAdminConfigured() {
  return Boolean((process.env.ADMIN_PASSWORD || "").trim());
}
