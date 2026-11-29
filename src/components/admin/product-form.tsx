"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProduct } from "@/lib/actions/products";
import { productSchema, type ProductInput } from "@/lib/validations/admin";
import { FormSection } from "./form-section";
import { CheckList, Field, ImageUploader, Toggle } from "./ui";

const toNum = (s: string) => (s ? Number(s.replace(",", ".")) : NaN);
const fmt = (n: number) => (Number.isFinite(n) ? (Math.round(n * 100) / 100).toFixed(2) : "");
const CURRENCY_LABEL = { TRY: "₺ TRY", EUR: "€ EUR", USD: "$ USD" } as const;

export function ProductForm({ id, initial, categories, catalogs }: {
  id: string | null;
  initial: ProductInput;
  categories: { id: string; name: string }[];
  catalogs: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, setValue, getValues, formState: { errors } } = useForm<ProductInput>({ resolver: zodResolver(productSchema), defaultValues: initial });
  const specs = useFieldArray({ control, name: "specs" });
  const [excl, cost, currency] = useWatch({ control, name: ["priceExclVat", "costPrice", "currency"] });
  const sym = { TRY: "₺", EUR: "€", USD: "$" }[currency];
  const e = toNum(excl), c = toNum(cost);
  const margin = Number.isFinite(e) && Number.isFinite(c) && e > 0 ? { amount: e - c, pct: ((e - c) / e) * 100 } : null;

  // KDV hariç / dahil alanları KDV oranına göre birbirini günceller
  const rate = () => { const r = getValues("vatRate"); return Number.isFinite(r) ? r : 0; };
  const fromExcl = (v: string) => { const n = toNum(v); setValue("priceInclVat", fmt(n * (1 + rate() / 100)), { shouldDirty: true }); };
  const fromIncl = (v: string) => { const n = toNum(v); setValue("priceExclVat", fmt(n / (1 + rate() / 100)), { shouldDirty: true }); };
  const fromRate = () => { const n = toNum(getValues("priceExclVat")); if (Number.isFinite(n)) setValue("priceInclVat", fmt(n * (1 + rate() / 100)), { shouldDirty: true }); };

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const res = await saveProduct(id, v);
      if (!res.ok) { toast.error(res.error); return; }
      toast.success("Ürün kaydedildi");
      router.push("/mak-admin/urunler");
      router.refresh();
    }),
  );

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-6">
      <FormSection no="01" title="Temel bilgiler" cols={2}>
        <Field label="Ürün adı *" error={errors.name?.message} htmlFor="name"><Input id="name" {...register("name")} /></Field>
        <Field label="Slug" error={errors.slug?.message} hint="Boş bırakılırsa addan üretilir" htmlFor="slug"><Input id="slug" {...register("slug")} /></Field>
        <Field label="Kategori *" error={errors.categoryId?.message} htmlFor="categoryId">
          <Controller control={control} name="categoryId" render={({ field }) => (
            <Select
              value={field.value || null}
              onValueChange={(v) => field.onChange(v ?? "")}
              items={categories.map((c) => ({ value: c.id, label: c.name }))}
            >
              <SelectTrigger id="categoryId" className="w-full" aria-invalid={!!errors.categoryId}>
                <SelectValue placeholder="Seçiniz" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )} />
        </Field>
        <Field label="Sıra" error={errors.order?.message} htmlFor="order"><Input id="order" type="number" {...register("order", { valueAsNumber: true })} /></Field>
        <div className="sm:col-span-2"><Field label="Kısa özet" error={errors.summary?.message} htmlFor="summary"><Textarea id="summary" rows={2} {...register("summary")} /></Field></div>
        <div className="sm:col-span-2"><Field label="Detaylı açıklama" error={errors.description?.message} htmlFor="description"><Textarea id="description" rows={8} {...register("description")} /></Field></div>
      </FormSection>

      <FormSection no="02" title="Görseller">
        <Field label="Görseller" hint="İlk görsel kapak olarak kullanılır (JPG, PNG, WebP)">
          <Controller control={control} name="images" render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} max={8} />} />
        </Field>
      </FormSection>

      <FormSection no="03" title="Teknik özellikler ve kataloglar">

      <div className="space-y-2">
        <p className="text-sm font-medium">Teknik özellikler</p>
        {specs.fields.map((f, i) => (
          <div key={f.id} className="flex gap-2">
            <Input placeholder="Özellik (örn. Malzeme)" aria-label="Özellik adı" {...register(`specs.${i}.key`)} />
            <Input placeholder="Değer (örn. ABS)" aria-label="Özellik değeri" {...register(`specs.${i}.value`)} />
            <Button type="button" variant="outline" size="icon" aria-label="Sil" onClick={() => specs.remove(i)}><Trash2 /></Button>
          </div>
        ))}
        {errors.specs && <p className="text-sm text-destructive">Özellik adı ve değeri boş olamaz</p>}
        <Button type="button" variant="outline" onClick={() => specs.append({ key: "", value: "" })}><Plus /> Özellik ekle</Button>
      </div>

      <Field label="İlişkili PDF kataloglar">
        <Controller control={control} name="catalogIds" render={({ field }) => (
          <CheckList items={catalogs.map((c) => ({ id: c.id, label: c.title }))} value={field.value} onChange={field.onChange} empty="Henüz katalog yok." />
        )} />
      </Field>
      </FormSection>

      <FormSection no="04" title="Fiyatlandırma" cols={2} bodyClassName="lg:grid-cols-3">
        <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-3">Yalnızca yönetim panelinde görünür; sitede hiçbir yerde gösterilmez.</p>
        <>
          <Field label="Maliyet" error={errors.costPrice?.message} htmlFor="costPrice"><Input id="costPrice" inputMode="decimal" placeholder="0,00" {...register("costPrice")} /></Field>
          <Field label="Satış (KDV hariç)" error={errors.priceExclVat?.message} htmlFor="priceExclVat"><Input id="priceExclVat" inputMode="decimal" placeholder="0,00" {...register("priceExclVat", { onChange: (ev) => fromExcl(ev.target.value) })} /></Field>
          <Field label="Satış (KDV dahil)" error={errors.priceInclVat?.message} htmlFor="priceInclVat"><Input id="priceInclVat" inputMode="decimal" placeholder="0,00" {...register("priceInclVat", { onChange: (ev) => fromIncl(ev.target.value) })} /></Field>
          <Field label="KDV oranı (%)" error={errors.vatRate?.message} htmlFor="vatRate"><Input id="vatRate" type="number" min={0} max={100} {...register("vatRate", { valueAsNumber: true, onChange: fromRate })} /></Field>
          <Field label="Para birimi" htmlFor="currency">
            <Controller control={control} name="currency" render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => v && field.onChange(v)} items={Object.entries(CURRENCY_LABEL).map(([value, label]) => ({ value, label }))}>
                <SelectTrigger id="currency" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(CURRENCY_LABEL).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </Field>
          <div className="flex items-end pb-1 text-sm">
            {margin ? (
              <p>Brüt kâr: <b className={margin.amount < 0 ? "text-destructive" : ""}>{sym}{fmt(margin.amount)}</b> <span className="text-muted-foreground">(%{margin.pct.toFixed(1)})</span></p>
            ) : <p className="text-xs text-muted-foreground">Maliyet ve KDV hariç fiyat girilince kâr hesaplanır.</p>}
          </div>
        </>
      </FormSection>

      <FormSection no="05" title="Yayın">
        <div className="flex flex-wrap gap-6">
          <Controller control={control} name="isPublished" render={({ field }) => <Toggle label="Yayında" checked={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="isFeatured" render={({ field }) => <Toggle label="Öne çıkan (anasayfada göster)" checked={field.value} onChange={field.onChange} />} />
        </div>
      </FormSection>

      <Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
    </form>
  );
}
