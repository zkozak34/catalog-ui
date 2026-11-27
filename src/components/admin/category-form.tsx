"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveCategory } from "@/lib/actions/categories";
import { categorySchema, type CategoryInput } from "@/lib/validations/admin";
import { Field, ImageUploader, Toggle } from "./ui";

export function CategoryForm({ id, initial }: { id: string | null; initial: CategoryInput }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, formState: { errors } } = useForm<CategoryInput>({ resolver: zodResolver(categorySchema), defaultValues: initial });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const res = await saveCategory(id, v);
      if (!res.ok) { toast.error(res.error); return; }
      toast.success("Kategori kaydedildi");
      router.push("/mak-admin/kategoriler");
      router.refresh();
    }),
  );

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-5 border bg-card p-6">
      <Field label="Kategori adı *" error={errors.name?.message} htmlFor="name"><Input id="name" {...register("name")} /></Field>
      <Field label="Slug" error={errors.slug?.message} hint="Boş bırakılırsa addan üretilir" htmlFor="slug"><Input id="slug" {...register("slug")} /></Field>
      <Field label="Açıklama" error={errors.description?.message} htmlFor="description"><Textarea id="description" rows={3} {...register("description")} /></Field>
      <Field label="Görsel">
        <Controller control={control} name="imageUrl" render={({ field }) => <ImageUploader value={field.value ? [field.value] : []} onChange={(v) => field.onChange(v[0] ?? null)} />} />
      </Field>
      <Field label="Sıra" error={errors.order?.message} htmlFor="order"><Input id="order" type="number" className="w-32" {...register("order", { valueAsNumber: true })} /></Field>
      <Controller control={control} name="isActive" render={({ field }) => <Toggle label="Sitede göster (aktif)" checked={field.value} onChange={field.onChange} />} />
      <div className="flex gap-3"><Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button></div>
    </form>
  );
}
