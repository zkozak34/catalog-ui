"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveSettings } from "@/lib/actions/settings";
import { settingsSchema, type SettingsInput } from "@/lib/validations/admin";
import { Field } from "./ui";

const numOrNull = { setValueAs: (v: string) => (v === "" || v == null ? null : Number(v)) };

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<SettingsInput>({ resolver: zodResolver(settingsSchema), defaultValues: initial });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const res = await saveSettings(v);
      if (res.ok) toast.success("Ayarlar kaydedildi");
      else toast.error(res.error);
    }),
  );
  const group = "space-y-4 border bg-card p-6";
  const legend = "eyebrow mb-1";

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6">
      <section className={group}>
        <h2 className={legend}>Şirket</h2>
        <Field label="Şirket adı *" error={errors.companyName?.message} htmlFor="companyName"><Input id="companyName" {...register("companyName")} /></Field>
        <Field label="Slogan" htmlFor="tagline"><Input id="tagline" {...register("tagline")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Vergi dairesi" hint="Fatura çıktısında görünür" htmlFor="taxOffice"><Input id="taxOffice" {...register("taxOffice")} /></Field>
          <Field label="Vergi no" error={errors.taxNumber?.message} htmlFor="taxNumber"><Input id="taxNumber" inputMode="numeric" maxLength={11} {...register("taxNumber")} /></Field>
        </div>
      </section>
      <section className={group}>
        <h2 className={legend}>İletişim</h2>
        <Field label="Telefonlar" hint="Her satıra bir numara" htmlFor="phones"><Textarea id="phones" rows={3} {...register("phones")} /></Field>
        <Field label="E-posta" error={errors.email?.message} htmlFor="email"><Input id="email" type="email" {...register("email")} /></Field>
        <Field label="Adres" htmlFor="address"><Textarea id="address" rows={2} {...register("address")} /></Field>
      </section>
      <section className={group}>
        <h2 className={legend}>Harita</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Enlem" error={errors.mapLat?.message} htmlFor="mapLat"><Input id="mapLat" type="number" step="any" {...register("mapLat", numOrNull)} /></Field>
          <Field label="Boylam" error={errors.mapLng?.message} htmlFor="mapLng"><Input id="mapLng" type="number" step="any" {...register("mapLng", numOrNull)} /></Field>
        </div>
        <Field label="Harita embed URL (opsiyonel)" error={errors.mapEmbedUrl?.message} hint="Doluysa koordinat yerine bu kullanılır (Google Maps → Paylaş → Harita yerleştir → src)" htmlFor="mapEmbedUrl"><Input id="mapEmbedUrl" {...register("mapEmbedUrl")} /></Field>
      </section>
      <section className={group}>
        <h2 className={legend}>WhatsApp</h2>
        <Field label="WhatsApp numarası" error={errors.whatsappNumber?.message} hint="Ülke koduyla, örn. 905325744955. Boşsa buton gizlenir." htmlFor="whatsappNumber"><Input id="whatsappNumber" {...register("whatsappNumber")} /></Field>
        <Field label="Varsayılan mesaj" htmlFor="whatsappText"><Input id="whatsappText" {...register("whatsappText")} /></Field>
      </section>
      <section className={group}>
        <h2 className={legend}>Sosyal bağlantılar</h2>
        {(["instagram", "facebook", "linkedin", "youtube"] as const).map((k) => (
          <Field key={k} label={k[0].toUpperCase() + k.slice(1)} error={errors[k]?.message} htmlFor={k}><Input id={k} placeholder="https://" {...register(k)} /></Field>
        ))}
      </section>
      <section className={group}>
        <h2 className={legend}>SEO varsayılanları</h2>
        <Field label="Site başlığı" htmlFor="seoTitle"><Input id="seoTitle" {...register("seoTitle")} /></Field>
        <Field label="Site açıklaması" htmlFor="seoDescription"><Textarea id="seoDescription" rows={3} {...register("seoDescription")} /></Field>
      </section>
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
    </form>
  );
}
