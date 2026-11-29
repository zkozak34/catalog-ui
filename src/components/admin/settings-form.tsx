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
import { FormSection } from "./form-section";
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

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6">
      <FormSection no={1} title="Şirket">
        <Field label="Şirket adı *" error={errors.companyName?.message} htmlFor="companyName"><Input id="companyName" {...register("companyName")} /></Field>
        <Field label="Slogan" htmlFor="tagline"><Input id="tagline" {...register("tagline")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Vergi dairesi" hint="Fatura çıktısında görünür" htmlFor="taxOffice"><Input id="taxOffice" {...register("taxOffice")} /></Field>
          <Field label="Vergi no" error={errors.taxNumber?.message} htmlFor="taxNumber"><Input id="taxNumber" inputMode="numeric" maxLength={11} {...register("taxNumber")} /></Field>
        </div>
      </FormSection>
      <FormSection no={2} title="İletişim">
        <Field label="Telefonlar" hint="Her satıra bir numara" htmlFor="phones"><Textarea id="phones" rows={3} {...register("phones")} /></Field>
        <Field label="E-posta" error={errors.email?.message} htmlFor="email"><Input id="email" type="email" {...register("email")} /></Field>
        <Field label="Adres" htmlFor="address"><Textarea id="address" rows={2} {...register("address")} /></Field>
      </FormSection>
      <FormSection no={3} title="Harita">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Enlem" error={errors.mapLat?.message} htmlFor="mapLat"><Input id="mapLat" type="number" step="any" {...register("mapLat", numOrNull)} /></Field>
          <Field label="Boylam" error={errors.mapLng?.message} htmlFor="mapLng"><Input id="mapLng" type="number" step="any" {...register("mapLng", numOrNull)} /></Field>
        </div>
        <Field label="Harita embed URL (opsiyonel)" error={errors.mapEmbedUrl?.message} hint="Doluysa koordinat yerine bu kullanılır (Google Maps → Paylaş → Harita yerleştir → src)" htmlFor="mapEmbedUrl"><Input id="mapEmbedUrl" {...register("mapEmbedUrl")} /></Field>
      </FormSection>
      <FormSection no={4} title="WhatsApp">
        <Field label="WhatsApp numarası" error={errors.whatsappNumber?.message} hint="Ülke koduyla, örn. 905325744955. Boşsa buton gizlenir." htmlFor="whatsappNumber"><Input id="whatsappNumber" {...register("whatsappNumber")} /></Field>
        <Field label="Varsayılan mesaj" htmlFor="whatsappText"><Input id="whatsappText" {...register("whatsappText")} /></Field>
      </FormSection>
      <FormSection no={5} title="Sosyal bağlantılar">
        {(["instagram", "facebook", "linkedin", "youtube"] as const).map((k) => (
          <Field key={k} label={k[0].toUpperCase() + k.slice(1)} error={errors[k]?.message} htmlFor={k}><Input id={k} placeholder="https://" {...register(k)} /></Field>
        ))}
      </FormSection>
      <FormSection no={6} title="SEO varsayılanları">
        <Field label="Site başlığı" htmlFor="seoTitle"><Input id="seoTitle" {...register("seoTitle")} /></Field>
        <Field label="Site açıklaması" htmlFor="seoDescription"><Textarea id="seoDescription" rows={3} {...register("seoDescription")} /></Field>
      </FormSection>
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button>
    </form>
  );
}
