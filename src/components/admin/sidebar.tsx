"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, FolderTree, Inbox, LayoutDashboard, LogOut, Menu, Package, Receipt, Users, Settings, Files, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { logout } from "@/lib/actions/auth";

const ITEMS = [
  { href: "/mak-admin", label: "Özet", icon: LayoutDashboard },
  { href: "/mak-admin/talepler", label: "Talepler", icon: Inbox },
  { href: "/mak-admin/musteriler", label: "Müşteriler", icon: Users },
  { href: "/mak-admin/satislar", label: "Satışlar", icon: Receipt },
  { href: "/mak-admin/urunler", label: "Ürünler", icon: Package },
  { href: "/mak-admin/kategoriler", label: "Kategoriler", icon: FolderTree },
  { href: "/mak-admin/kataloglar", label: "PDF Kataloglar", icon: Files },
  { href: "/mak-admin/sayfalar", label: "Sayfa İçerikleri", icon: FileText },
  { href: "/mak-admin/ayarlar", label: "Site Ayarları", icon: Settings },
];

function NavLinks({ newCount, onNavigate }: { newCount: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/mak-admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 px-3 py-2.5 text-sm ${active ? "bg-[#16181b] text-white" : "hover:bg-secondary"}`}
          >
            <Icon className="size-4" /> {label}
            {href === "/mak-admin/talepler" && newCount > 0 && (
              <span className="ml-auto bg-primary px-1.5 font-mono text-[11px] text-white">{newCount}</span>
            )}
          </Link>
        );
      })}
    </>
  );
}

function Footer() {
  return (
    <>
      <a href="/" target="_blank" className="flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-secondary"><ExternalLink className="size-4" /> Siteyi gör</a>
      <form action={logout}>
        <button className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-secondary"><LogOut className="size-4" /> Çıkış</button>
      </form>
    </>
  );
}

export function Sidebar({ newCount }: { newCount: number }) {
  const [open, setOpen] = useState(false);
  const brand = <>MAKPAR<span className="text-primary">.</span> <span className="eyebrow ml-1">Panel</span></>;
  return (
    <>
      {/* Mobil üst çubuk */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-card px-4 md:hidden">
        <Link href="/mak-admin" className="font-display text-xl font-bold">{brand}</Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="outline" size="icon" aria-label="Menüyü aç" />}>
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-72 bg-card">
            <SheetTitle className="sr-only">Admin menü</SheetTitle>
            <nav className="flex flex-col gap-1 px-3 pb-3 pt-14" aria-label="Admin menü">
              <NavLinks newCount={newCount} onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-2 border-t px-3 pt-3"><Footer /></div>
          </SheetContent>
        </Sheet>
      </header>
      {/* Masaüstü kenar çubuğu */}
      <aside className="hidden shrink-0 flex-col border-r bg-card md:sticky md:top-0 md:flex md:h-screen md:w-60">
        <div className="px-4 py-4">
          <Link href="/mak-admin" className="font-display text-xl font-bold">{brand}</Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-2" aria-label="Admin menü">
          <NavLinks newCount={newCount} />
        </nav>
        <div className="border-t p-2"><Footer /></div>
      </aside>
    </>
  );
}
