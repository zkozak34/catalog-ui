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

function FieldRenderer({ field, value, onChange }: { field: PageField; value: any; onChange: (v: any) => void }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const id = useId();
  if (field.type === "text" || field.type === "textarea") {
    const Control = field.type === "text" ? Input : Textarea;
    return <div className="space-y-1.5"><Label htmlFor={id}>{field.label}</Label><Control id={id} {...(field.type === "textarea" ? { rows: 4 } : {})} value={value ?? ""} onChange={(e) => onChange(e.target.value)} /></div>;
  }
  if (field.type === "group") {
    const obj: Obj = value ?? {};
    return (
      <fieldset className="space-y-4 border p-4">
        <legend className="eyebrow px-2">{field.label}</legend>
        {field.fields.map((f) => (
          <FieldRenderer key={f.key} field={f} value={obj[f.key]} onChange={(v) => onChange({ ...obj, [f.key]: v })} />
        ))}
      </fieldset>
    );
  }
  if (field.type === "strings") {
    const list: string[] = Array.isArray(value) ? value : [];
    return (
      <div className="space-y-2">
        <Label>{field.label}</Label>
        {list.map((s, i) => (
          <div key={i} className="flex gap-2">
            <Input value={s} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
            <Button type="button" variant="outline" size="icon" aria-label="Sil" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 /></Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => onChange([...list, ""])}><Plus /> Ekle</Button>
      </div>
    );
  }
  const list: Obj[] = Array.isArray(value) ? value : [];
  return (
    <div className="space-y-3">
      <Label>{field.label}</Label>
      {list.map((item, i) => (
        <div key={i} className="space-y-3 border bg-background p-4">
          {field.fields.map((f) => (
            <FieldRenderer key={f.key} field={f} value={item[f.key]} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))} />
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => onChange(list.filter((_, j) => j !== i))}><Trash2 /> Bu öğeyi sil</Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...list, {}])}><Plus /> Öğe ekle</Button>
    </div>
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
    <div className="max-w-3xl space-y-6">
      {fields.map((f) => (
        <FieldRenderer key={f.key} field={f} value={data[f.key]} onChange={(v) => setData({ ...data, [f.key]: v })} />
      ))}
      <fieldset className="space-y-4 border p-4">
        <legend className="eyebrow px-2">SEO</legend>
        <div className="space-y-1.5"><Label>SEO başlığı</Label><Input value={seo.seoTitle} onChange={(e) => setSeo({ ...seo, seoTitle: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>SEO açıklaması</Label><Textarea rows={3} value={seo.seoDescription} onChange={(e) => setSeo({ ...seo, seoDescription: e.target.value })} /></div>
      </fieldset>
      <Button size="lg" onClick={submit} disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
    </div>
  );
}
