"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveProduct } from "@/lib/actions/products";
import { productSchema, type ProductInput } from "@/lib/validations/admin";
import { CheckList, Field, ImageUploader, Toggle } from "./ui";

export function ProductForm({ id, initial, categories, catalogs }: {
  id: string | null;
  initial: ProductInput;
  categories: { id: string; name: string }[];
  catalogs: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, formState: { errors } } = useForm<ProductInput>({ resolver: zodResolver(productSchema), defaultValues: initial });
  const specs = useFieldArray({ control, name: "specs" });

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
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5 border bg-card p-6">
      <div className="grid gap-5 sm:grid-cols-2">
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
      </div>
      <Field label="Kısa özet" error={errors.summary?.message} htmlFor="summary"><Textarea id="summary" rows={2} {...register("summary")} /></Field>
      <Field label="Detaylı açıklama" error={errors.description?.message} htmlFor="description"><Textarea id="description" rows={8} {...register("description")} /></Field>

      <Field label="Görseller" hint="İlk görsel kapak olarak kullanılır (JPG, PNG, WebP)">
        <Controller control={control} name="images" render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} max={8} />} />
      </Field>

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

      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="isPublished" render={({ field }) => <Toggle label="Yayında" checked={field.value} onChange={field.onChange} />} />
        <Controller control={control} name="isFeatured" render={({ field }) => <Toggle label="Öne çıkan (anasayfada göster)" checked={field.value} onChange={field.onChange} />} />
      </div>
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
    </form>
  );
}
