"use client";

import { useCart } from "@/components/cart/cart-provider";
import { BagIcon } from "@/components/icons";

export function CartButton({ className = "" }) {
  const { count, setOpen, ready } = useCart();

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={`relative flex h-10 w-10 items-center justify-center border border-burgundy/20 text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy hover:text-ivory ${className}`}
      aria-label={count > 0 ? `Buka keranjang, ${count} item` : "Buka keranjang"}
    >
      <BagIcon className="h-4 w-4" />
      {ready && count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[8px] font-medium leading-none text-ivory ring-2 ring-ivory">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
