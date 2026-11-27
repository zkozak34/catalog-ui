"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileMenu({ nav }: { nav: readonly { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" aria-label="Menüyü aç" />}>
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-80 bg-background">
        <SheetTitle className="sr-only">Menü</SheetTitle>
        <div className="flex flex-col px-5 pb-6 pt-14">
        <form action="/urunler" className="flex border bg-card">
          <input name="q" type="search" placeholder="Ürün ara…" className="h-10 flex-1 bg-transparent px-3 text-sm outline-none" />
          <button type="submit" aria-label="Ara" className="grid size-10 place-items-center"><Search className="size-4" /></button>
        </form>
        <nav className="mt-4 flex flex-col" aria-label="Mobil menü">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b py-3 font-display text-lg font-medium">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/iletisim?konu=teklif" className={buttonVariants({className: "mx-4 mt-6"})}>Teklif Al</Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
