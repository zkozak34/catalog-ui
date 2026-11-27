// Sayfa içeriği editörü için alan şemaları. Admin panelde form olarak çizilir.
export type PageField =
  | { type: "text"; key: string; label: string }
  | { type: "textarea"; key: string; label: string }
  | { type: "group"; key: string; label: string; fields: PageField[] }
  | { type: "strings"; key: string; label: string }
  | { type: "objects"; key: string; label: string; fields: PageField[] };

const side = (label: string): PageField => ({
  type: "group",
  key: label === "Sol blok" ? "left" : "right",
  label,
  fields: [
    { type: "text", key: "eyebrow", label: "Üst etiket" },
    { type: "text", key: "title", label: "Başlık" },
    { type: "textarea", key: "text", label: "Açıklama" },
    { type: "text", key: "ctaLabel", label: "Buton yazısı" },
    { type: "text", key: "ctaHref", label: "Buton bağlantısı (örn. /urunler)" },
  ],
});

const cta = (key: string, label: string, withButton = true): PageField => ({
  type: "group",
  key,
  label,
  fields: [
    { type: "text", key: "title", label: "Başlık" },
    { type: "textarea", key: "text", label: "Metin" },
    ...(withButton ? ([{ type: "text", key: "ctaLabel", label: "Buton yazısı" }] as PageField[]) : []),
  ],
});

export const PAGE_SCHEMAS: Record<string, { title: string; description: string; path: string; fields: PageField[] }> = {
  home: {
    title: "Anasayfa",
    description: "Split hero, sloganlar, öne çıkan alanlar ve çağrı blokları",
    path: "/",
    fields: [
      { type: "group", key: "hero", label: "Hero (iki odak alanı)", fields: [side("Sol blok"), side("Sağ blok")] },
      { type: "strings", key: "slogans", label: "Sloganlar" },
      cta("featured", "Ürün grupları bölümü", false),
      { type: "objects", key: "advantages", label: "Avantaj blokları", fields: [{ type: "text", key: "title", label: "Başlık" }, { type: "textarea", key: "text", label: "Metin" }] },
      cta("catalogCta", "Katalog çağrısı"),
      cta("quoteCta", "Hızlı teklif çağrısı"),
    ],
  },
  about: {
    title: "Kurumsal",
    description: "Hakkımızda, tarihçe, misyon, vizyon ve değerler",
    path: "/kurumsal",
    fields: [
      { type: "textarea", key: "intro", label: "Giriş metni" },
      { type: "objects", key: "history", label: "Tarihçe", fields: [{ type: "text", key: "year", label: "Yıl / dönem" }, { type: "textarea", key: "text", label: "Metin" }] },
      { type: "textarea", key: "mission", label: "Misyon" },
      { type: "textarea", key: "vision", label: "Vizyon" },
      { type: "objects", key: "values", label: "Değerler", fields: [{ type: "text", key: "title", label: "Başlık" }, { type: "textarea", key: "text", label: "Metin" }] },
    ],
  },
  catalog: {
    title: "Katalog",
    description: "Katalog sayfası giriş metni",
    path: "/katalog",
    fields: [
      { type: "textarea", key: "intro", label: "Giriş metni" },
      { type: "text", key: "emptyText", label: "Katalog yokken gösterilen metin" },
    ],
  },
  contact: {
    title: "İletişim",
    description: "İletişim sayfası metinleri",
    path: "/iletisim",
    fields: [
      { type: "textarea", key: "intro", label: "Giriş metni" },
      { type: "text", key: "formTitle", label: "Form başlığı" },
      { type: "text", key: "successText", label: "Gönderim sonrası mesaj" },
    ],
  },
};
