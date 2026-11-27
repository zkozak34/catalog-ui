import { Mail, MapPin, Phone } from "lucide-react";
import { InquiryForm } from "@/components/public/inquiry-form";
import { PageHero } from "@/components/public/section-heading";
import { db } from "@/lib/db";
import { turnstileEnabled, turnstileSiteKey } from "@/lib/turnstile";
import { getPage, getSettings } from "@/lib/site";

export async function generateMetadata() {
  const p = await getPage("contact");
  return { title: p.seoTitle ?? "İletişim", description: p.seoDescription ?? p.data.intro };
}

export default async function ContactPage({ searchParams }: PageProps<"/iletisim">) {
  const sp = await searchParams;
  const [{ data: d }, s, products] = await Promise.all([
    getPage("contact"),
    getSettings(),
    db.product.findMany({ where: { isPublished: true }, select: { id: true, name: true, slug: true }, orderBy: { name: "asc" } }),
  ]);
  const slug = typeof sp.urun === "string" ? sp.urun : undefined;
  const defaultProductId = products.find((p) => p.slug === slug)?.id;
  const quote = sp.konu === "teklif" || Boolean(defaultProductId);

  const mapSrc =
    s?.mapEmbedUrl ||
    (s?.mapLat != null && s?.mapLng != null
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${s.mapLng - 0.01}%2C${s.mapLat - 0.006}%2C${s.mapLng + 0.01}%2C${s.mapLat + 0.006}&layer=mapnik&marker=${s.mapLat}%2C${s.mapLng}`
      : null);

  return (
    <>
      <PageHero eyebrow="İletişim" title="Bizimle iletişime geçin" text={d.intro} />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="mb-5 font-display text-2xl font-bold">{d.formTitle ?? "Bize yazın"}</h2>
          <InquiryForm
            turnstileSiteKey={turnstileEnabled() ? turnstileSiteKey() : undefined}
            defaultType={quote ? "QUOTE" : "CONTACT"}
            defaultProductId={defaultProductId}
            products={products.map(({ id, name }) => ({ id, name }))}
            successText={d.successText ?? "Talebiniz alındı."}
          />
        </div>
        <aside className="space-y-6">
          <ul className="divide-y border bg-card text-sm">
            {s?.phones.map((p) => (
              <li key={p} className="flex items-center gap-3 p-4"><Phone className="size-4 text-primary" /><a href={`tel:${p.replace(/\s/g, "")}`}>{p}</a></li>
            ))}
            {s?.email && <li className="flex items-center gap-3 p-4"><Mail className="size-4 text-primary" /><a href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s?.address && <li className="flex items-start gap-3 p-4"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" /><span>{s.address}</span></li>}
          </ul>
          {mapSrc && (
            <iframe src={mapSrc} title="Harita" loading="lazy" className="aspect-[4/3] w-full border" referrerPolicy="no-referrer-when-downgrade" />
          )}
        </aside>
      </section>
    </>
  );
}
