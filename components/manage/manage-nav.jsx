import Link from "next/link";

const ITEMS = [
  { href: "/manage", label: "Produk" },
  { href: "/manage/orders", label: "Pesanan" },
  { href: "/manage/hampers", label: "Hampers" },
];

export function ManageNav({ active }) {
  return (
    <nav className="shell flex gap-2 pt-8" aria-label="Navigasi pengelolaan">
      {ITEMS.map((item) => {
        const isActive = item.href === active;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`border px-4 py-2 text-[9px] font-medium uppercase tracking-[0.18em] transition-colors ${
              isActive
                ? "border-burgundy bg-burgundy text-ivory"
                : "border-burgundy/20 text-cocoa/60 hover:border-burgundy hover:text-burgundy"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
