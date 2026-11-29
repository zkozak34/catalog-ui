// Genel sabitler (veritabanı erişimi yok; istemci ve sunucuda güvenle import edilebilir)
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const NAV = [
  { href: "/", label: "Anasayfa" },
  { href: "/urunler", label: "Ürünlerimiz" },
  { href: "/kurumsal", label: "Hakkımızda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/iletisim", label: "İletişim" },
] as const;
