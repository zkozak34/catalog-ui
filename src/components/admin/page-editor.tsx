"use client";

import { useId, useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { savePage } from "@/lib/actions/pages";
import type { PageField } from "@/lib/page-schemas";

type Obj = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Change = (v: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any

// Alanları ızgarada yerleştirir: kısa metinler yan yana, uzun metinler tam genişlik.
function FieldGrid({ fields, value, onChange, single = false }: { fields: PageField[]; value: Obj; onChange: (v: Obj) => void; single?: boolean }) {
  return (
    <div className={`grid gap-x-5 gap-y-4 ${single ? "" : "md:grid-cols-2"}`}>
      {fields.map((f) => (
        <div key={f.key} className={f.type === "text" || single ? "" : "md:col-span-2"}>
          <FieldRenderer field={f} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
        </div>
      ))}
    </div>
  );
}

function TextField({ field, value, onChange }: { field: Extract<PageField, { type: "text" | "textarea" }>; value: string; onChange: Change }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold">{field.label}</Label>
      {field.type === "text" ? (
        <Input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="h-10 bg-background" />
      ) : (
        <Textarea id={id} rows={4} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="bg-background" />
      )}
    </div>
  );
}

function FieldRenderer({ field, value, onChange }: { field: PageField; value: any; onChange: Change }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (field.type === "text" || field.type === "textarea") {
    return <TextField field={field} value={value} onChange={onChange} />;
  }

  // İç içe grup (örn. Sol blok / Sağ blok): kendi başlıklı kart
  if (field.type === "group") {
    return (
      <div className="border bg-background">
        <div className="border-b border-l-4 border-l-primary bg-secondary px-4 py-2.5 text-sm font-semibold">{field.label}</div>
        <div className="p-4"><FieldGrid fields={field.fields} value={value ?? {}} onChange={onChange} /></div>
      </div>
    );
  }

  if (field.type === "strings") {
    const list: string[] = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-2">
        {list.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-6 shrink-0 text-center font-mono text-xs text-muted-foreground">{i + 1}</span>
            <Input aria-label={`${field.label} ${i + 1}`} value={s} className="h-10 bg-background" onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
            <Button type="button" variant="outline" size="icon" aria-label="Sil" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 /></Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => onChange([...list, ""])}><Plus /> Ekle</Button>
      </div>
    );
  }

  const list: Obj[] = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((item, i) => (
          <div key={i} className="border bg-background">
            <div className="flex items-center justify-between border-b bg-secondary py-1.5 pl-4 pr-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">{field.label} · {String(i + 1).padStart(2, "0")}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 /> Sil</Button>
            </div>
            <div className="p-4">
              <FieldGrid single fields={field.fields} value={item} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} />
            </div>
          </div>
        ))}
      </div>
      <Button type="button" variant="outline" onClick={() => onChange([...list, {}])}><Plus /> {field.label} ekle</Button>
    </div>
  );
}

// Üst seviye bölüm kartı: numaralı koyu başlık şeridi
function Section({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  return (
    <section className="border bg-card shadow-[0_1px_0_rgba(0,0,0,0.04)]">
      <header className="flex items-center gap-3 bg-[#16181b] px-5 py-3 text-white">
        <span className="font-mono text-xs text-primary">{String(index).padStart(2, "0")}</span>
        <h2 className="font-display text-base font-semibold">{title}</h2>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageEditor({ pageKey, fields, initial, seoTitle, seoDescription }: {
  pageKey: string; fields: PageField[]; initial: Obj; seoTitle: string; seoDescription: string;
}) {
  const [data, setData] = useState<Obj>(initial);
  const [seo, setSeo] = useState({ seoTitle, seoDescription });
  const [pending, start] = useTransition();

  const submit = () =>
    start(async () => {
      const res = await savePage(pageKey, { data, ...seo });
      if (res.ok) toast.success("Sayfa kaydedildi");
      else toast.error(res.error);
    });

  return (
    <div className="max-w-6xl space-y-6">
      {fields.map((f, i) => (
        <Section key={f.key} index={i + 1} title={f.label}>
          {f.type === "group" ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {f.fields.every((x) => x.type === "group") ? (
                f.fields.map((g) => <FieldRenderer key={g.key} field={g} value={(data[f.key] ?? {})[g.key]} onChange={(v) => setData({ ...data, [f.key]: { ...(data[f.key] ?? {}), [g.key]: v } })} />)
              ) : (
                <div className="lg:col-span-2"><FieldGrid fields={f.fields} value={data[f.key] ?? {}} onChange={(v) => setData({ ...data, [f.key]: v })} /></div>
              )}
            </div>
          ) : (
            <FieldRenderer field={f} value={data[f.key]} onChange={(v) => setData({ ...data, [f.key]: v })} />
          )}
        </Section>
      ))}

      <Section index={fields.length + 1} title="SEO">
        <div className="grid gap-x-5 gap-y-4 md:grid-cols-2">
          <div className="space-y-1.5"><Label className="text-[13px] font-semibold">SEO başlığı</Label><Input className="h-10 bg-background" value={seo.seoTitle} onChange={(e) => setSeo({ ...seo, seoTitle: e.target.value })} /></div>
          <div className="space-y-1.5"><Label className="text-[13px] font-semibold">SEO açıklaması</Label><Textarea rows={3} className="bg-background" value={seo.seoDescription} onChange={(e) => setSeo({ ...seo, seoDescription: e.target.value })} /></div>
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <p className="text-sm text-muted-foreground">Değişiklikler “Kaydet” butonuna basınca yayına alınır.</p>
        <Button size="lg" onClick={submit} disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
      </div>
    </div>
  );
}
