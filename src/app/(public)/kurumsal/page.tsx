import { SectionHeading, PageHero } from "@/components/public/section-heading";
import { getPublicPage } from "@/lib/public-data";

export async function generateMetadata() {
  const p = await getPublicPage("about");
  return { title: p.seoTitle ?? "Kurumsal", description: p.seoDescription ?? p.data.intro };
}

export default async function AboutPage() {
  const { data: d } = await getPublicPage("about");
  return (
    <>
      <PageHero eyebrow="Kurumsal" title="Hakkımızda" text={d.intro} />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Tarihçe" title="1995'ten bugüne" />
        <ol className="mt-10 border-l">
          {(d.history ?? []).map((h: { year: string; text: string }, i: number) => (
            <li key={i} className="relative grid gap-2 py-5 pl-8 sm:grid-cols-[8rem_1fr]">
              <span className="absolute -left-[5px] top-7 size-2.5 bg-primary" />
              <span className="font-display text-2xl font-bold">{h.year}</span>
              <p className="max-w-2xl text-muted-foreground">{h.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-px border bg-border md:grid-cols-2">
          <div className="bg-card p-8"><p className="eyebrow">Misyon</p><p className="mt-4 text-lg leading-relaxed">{d.mission}</p></div>
          <div className="bg-[#16181b] p-8 text-white"><p className="eyebrow !text-white/50">Vizyon</p><p className="mt-4 text-lg leading-relaxed">{d.vision}</p></div>
        </div>

        {d.values?.length > 0 && (
          <div className="mt-16">
            <SectionHeading eyebrow="Değerlerimiz" title="Çalışma ilkelerimiz" />
            <div className="mt-8 grid gap-px border bg-border md:grid-cols-3">
              {d.values.map((v: { title: string; text: string }, i: number) => (
                <div key={i} className="bg-card p-6">
                  <p className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 font-display text-xl font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
