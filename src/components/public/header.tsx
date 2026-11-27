import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV } from "@/lib/site";
import { Logo } from "./logo";

export function Header({ companyName }: { companyName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Logo name={companyName} />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Ana menü">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <form action="/urunler" className="hidden items-center border bg-card md:flex">
            <input
              name="q"
              type="search"
              placeholder="Ürün ara…"
              aria-label="Ürün ara"
              className="h-9 w-44 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
            />
            <button type="submit" aria-label="Ara" className="grid size-9 place-items-center text-muted-foreground hover:text-primary">
              <Search className="size-4" />
            </button>
          </form>
          <Link href="/iletisim?konu=teklif" className={buttonVariants({className: "hidden sm:inline-flex"})}>Teklif Al</Link>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" aria-label="Menüyü aç" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-background">
              <SheetTitle className="sr-only">Menü</SheetTitle>
              <form action="/urunler" className="mt-10 flex border bg-card">
                <input name="q" type="search" placeholder="Ürün ara…" className="h-10 flex-1 bg-transparent px-3 text-sm outline-none" />
                <button type="submit" aria-label="Ara" className="grid size-10 place-items-center"><Search className="size-4" /></button>
              </form>
              <nav className="mt-4 flex flex-col" aria-label="Mobil menü">
                {NAV.map((n) => (
                  <Link key={n.href} href={n.href} className="border-b py-3 font-display text-lg font-medium">
                    {n.label}
                  </Link>
                ))}
              </nav>
              <Link href="/iletisim?konu=teklif" className={buttonVariants({className: "mx-4 mt-6"})}>Teklif Al</Link>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
