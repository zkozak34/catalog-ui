import Link from "next/link";
import { Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { NAV } from "@/lib/site";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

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
          <MobileMenu nav={NAV} />
        </div>
      </div>
    </header>
  );
}
