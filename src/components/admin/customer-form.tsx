"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveCustomer } from "@/lib/actions/customers";
import { CUSTOMER_STATUS_LABEL } from "@/lib/labels";
import { customerSchema, type CustomerInput } from "@/lib/validations/admin";
import { FormSection } from "./form-section";
import { Field } from "./ui";

export function CustomerForm({ id, initial }: { id: string | null; initial: CustomerInput }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, formState: { errors } } = useForm<CustomerInput>({ resolver: zodResolver(customerSchema), defaultValues: initial });

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const res = await saveCustomer(id, v);
      if (!res.ok) { toast.error(res.error); return; }
      toast.success("Müşteri kaydedildi");
      router.push("/mak-admin/musteriler");
      router.refresh();
    }),
  );

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-6" noValidate>
      <FormSection no="01" title="Firma bilgileri" cols={2}>
        <Field label="Firma adı *" error={errors.companyName?.message} htmlFor="companyName"><Input id="companyName" {...register("companyName")} /></Field>
        <Field label="Durum" htmlFor="status">
          <Controller control={control} name="status" render={({ field }) => (
            <Select value={field.value} onValueChange={(v) => v && field.onChange(v)} items={Object.entries(CUSTOMER_STATUS_LABEL).map(([value, label]) => ({ value, label }))}>
              <SelectTrigger id="status" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(CUSTOMER_STATUS_LABEL).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          )} />
        </Field>
        <Field label="Vergi dairesi" error={errors.taxOffice?.message} htmlFor="taxOffice"><Input id="taxOffice" {...register("taxOffice")} /></Field>
        <Field label="Vergi no / TCKN" error={errors.taxNumber?.message} htmlFor="taxNumber"><Input id="taxNumber" inputMode="numeric" maxLength={11} {...register("taxNumber")} /></Field>
      </FormSection>

      <FormSection no="02" title="İletişim" cols={2}>
        <Field label="Yetkili kişi" error={errors.contactName?.message} htmlFor="contactName"><Input id="contactName" {...register("contactName")} /></Field>
        <Field label="Telefon" error={errors.phone?.message} htmlFor="phone"><Input id="phone" type="tel" autoComplete="off" {...register("phone")} /></Field>
        <Field label="E-posta" error={errors.email?.message} htmlFor="email"><Input id="email" type="email" autoComplete="off" {...register("email")} /></Field>
        <Field label="Web sitesi" error={errors.website?.message} hint="https://…" htmlFor="website"><Input id="website" {...register("website")} /></Field>
      </FormSection>

      <FormSection no="03" title="Adres" cols={2}>
        <div className="sm:col-span-2"><Field label="Açık adres" error={errors.address?.message} htmlFor="address"><Textarea id="address" rows={2} {...register("address")} /></Field></div>
        <Field label="İl" error={errors.city?.message} htmlFor="city"><Input id="city" {...register("city")} /></Field>
        <Field label="İlçe" error={errors.district?.message} htmlFor="district"><Input id="district" {...register("district")} /></Field>
        <Field label="Ülke" error={errors.country?.message} htmlFor="country"><Input id="country" {...register("country")} /></Field>
      </FormSection>

      <FormSection no="04" title="Notlar" cols={2}>
        <div className="sm:col-span-2"><Field label="Dahili notlar" error={errors.notes?.message} hint="Yalnızca yönetim panelinde görünür" htmlFor="notes"><Textarea id="notes" rows={5} {...register("notes")} /></Field></div>
      </FormSection>

      <div className="flex gap-3"><Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button></div>
    </form>
  );
}
