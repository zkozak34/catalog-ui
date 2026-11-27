"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, FolderTree, Inbox, LayoutDashboard, LogOut, Package, Settings, Files, ExternalLink } from "lucide-react";
import { logout } from "@/lib/actions/auth";

const ITEMS = [
  { href: "/admin", label: "Özet", icon: LayoutDashboard },
  { href: "/admin/talepler", label: "Talepler", icon: Inbox },
  { href: "/admin/urunler", label: "Ürünler", icon: Package },
  { href: "/admin/kategoriler", label: "Kategoriler", icon: FolderTree },
  { href: "/admin/kataloglar", label: "PDF Kataloglar", icon: Files },
  { href: "/admin/sayfalar", label: "Sayfa İçerikleri", icon: FileText },
  { href: "/admin/ayarlar", label: "Site Ayarları", icon: Settings },
];

export function Sidebar({ newCount }: { newCount: number }) {
  const pathname = usePathname();
  return (
    <aside className="flex shrink-0 flex-col border-b bg-card md:sticky md:top-0 md:h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 py-4 md:block">
        <Link href="/admin" className="font-display text-xl font-bold">MAKPAR<span className="text-primary">.</span> <span className="eyebrow ml-1">Panel</span></Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-1 md:flex-col md:overflow-visible md:pb-0" aria-label="Admin menü">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex shrink-0 items-center gap-2.5 px-3 py-2 text-sm ${active ? "bg-[#16181b] text-white" : "hover:bg-secondary"}`}
            >
              <Icon className="size-4" /> {label}
              {href === "/admin/talepler" && newCount > 0 && (
                <span className="ml-auto bg-primary px-1.5 font-mono text-[11px] text-white">{newCount}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="hidden border-t p-2 md:block">
        <a href="/" target="_blank" className="flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-secondary"><ExternalLink className="size-4" /> Siteyi gör</a>
        <form action={logout}>
          <button className="flex w-full items-center gap-2.5 px-3 py-2 text-sm hover:bg-secondary"><LogOut className="size-4" /> Çıkış</button>
        </form>
      </div>
    </aside>
  );
}
