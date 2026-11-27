"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveCatalog } from "@/lib/actions/catalogs";
import { catalogSchema, type CatalogInput } from "@/lib/validations/admin";
import { formatBytes } from "@/lib/utils";
import { CheckList, Field, ImageUploader, PdfUploader, Toggle } from "./ui";

export function CatalogForm({ id, initial, products }: { id: string | null; initial: CatalogInput; products: { id: string; name: string }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, setValue, formState: { errors } } = useForm<CatalogInput>({ resolver: zodResolver(catalogSchema), defaultValues: initial });
  const size = useWatch({ control, name: "fileSize" });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const res = await saveCatalog(id, v);
      if (!res.ok) { toast.error(res.error); return; }
      toast.success("Katalog kaydedildi");
      router.push("/mak-admin/kataloglar");
      router.refresh();
    }),
  );

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5 border bg-card p-6">
      <Field label="Başlık *" error={errors.title?.message} htmlFor="title"><Input id="title" {...register("title")} /></Field>
      <Field label="Açıklama" error={errors.description?.message} htmlFor="description"><Textarea id="description" rows={3} {...register("description")} /></Field>
      <Field label="PDF dosyası *" error={errors.fileUrl?.message} hint={size ? `Dosya boyutu: ${formatBytes(size)}` : "Yalnızca PDF, en fazla 25 MB"}>
        <Controller control={control} name="fileUrl" render={({ field }) => (
          <PdfUploader value={field.value} onChange={(url, s) => { field.onChange(url); setValue("fileSize", s); }} />
        )} />
      </Field>
      <Field label="Kapak görseli (opsiyonel)">
        <Controller control={control} name="coverUrl" render={({ field }) => <ImageUploader value={field.value ? [field.value] : []} onChange={(v) => field.onChange(v[0] ?? null)} />} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Sayfa sayısı (opsiyonel)" error={errors.pageCount?.message} htmlFor="pageCount">
          <Input id="pageCount" type="number" {...register("pageCount", { setValueAs: (v) => (v === "" || v == null ? null : Number(v)) })} />
        </Field>
        <Field label="Sıra" error={errors.order?.message} htmlFor="order"><Input id="order" type="number" {...register("order", { valueAsNumber: true })} /></Field>
      </div>
      <Field label="İlişkili ürünler (opsiyonel)">
        <Controller control={control} name="productIds" render={({ field }) => (
          <CheckList items={products.map((p) => ({ id: p.id, label: p.name }))} value={field.value} onChange={field.onChange} empty="Henüz ürün yok." />
        )} />
      </Field>
      <Controller control={control} name="isActive" render={({ field }) => <Toggle label="Yayında (aktif)" checked={field.value} onChange={field.onChange} />} />
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
    </form>
  );
}
