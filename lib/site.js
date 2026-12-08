const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";

export const site = {
  name: "PANGANARA",
  tagline: "A Taste of Indonesian Heritage",
  description:
    "Panganara menghadirkan kue kering artisan yang mengangkat kekayaan cita rasa dan tradisi kuliner Indonesia — dibuat dalam batch kecil dengan bahan pilihan, detail, dan estetika.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  student: {
    // Nama dan NIM ditampilkan sebagai kredit di bagian paling bawah situs.
    name: "Naylasashi R. Putri",
    nim: "241011700945",
  },
};

export const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "Our Story", href: "/#story" },
  { label: "Collection", href: "/#collection" },
  { label: "Hampers", href: "/#hampers" },
  { label: "Contact", href: "/#contact" },
];
