"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitInquiry } from "@/lib/actions/inquiry";
import { inquirySchema, type InquiryInput } from "@/lib/validations/inquiry";

type Props = {
  defaultType: "CONTACT" | "QUOTE";
  defaultProductId?: string;
  products: { id: string; name: string }[];
  successText: string;
};

export function InquiryForm({ defaultType, defaultProductId, products, successText }: Props) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const {
    register, handleSubmit, control, setValue, formState: { errors },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { type: defaultType, name: "", email: "", phone: "", company: "", message: "", productId: defaultProductId ?? "", website: "" },
  });
  const type = useWatch({ control, name: "type" });

  if (done) {
    return (
      <div className="border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-primary" />
        <p className="mt-4 font-display text-lg font-semibold">{successText}</p>
      </div>
    );
  }

  const onSubmit = handleSubmit((values) => {
    setError(null);
    start(async () => {
      const res = await submitInquiry(values);
      if (res.ok) setDone(true);
      else setError(res.error);
    });
  });

  const field = "space-y-1.5";
  const err = (m?: string) => m && <p className="text-sm text-destructive" role="alert">{m}</p>;

  return (
    <form onSubmit={onSubmit} className="space-y-5 border bg-card p-6 sm:p-8" noValidate>
      <div className="inline-flex border p-0.5" role="tablist" aria-label="Talep türü">
        {([["QUOTE", "Teklif Al"], ["CONTACT", "Mesaj Gönder"]] as const).map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={type === v}
            onClick={() => setValue("type", v)}
            className={`px-4 py-1.5 text-sm font-medium ${type === v ? "bg-[#16181b] text-white" : "text-muted-foreground"}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className={field}><Label htmlFor="name">Ad Soyad *</Label><Input id="name" autoComplete="name" {...register("name")} />{err(errors.name?.message)}</div>
        <div className={field}><Label htmlFor="company">Firma</Label><Input id="company" autoComplete="organization" {...register("company")} /></div>
        <div className={field}><Label htmlFor="email">E-posta</Label><Input id="email" type="email" autoComplete="email" {...register("email")} />{err(errors.email?.message)}</div>
        <div className={field}><Label htmlFor="phone">Telefon</Label><Input id="phone" type="tel" autoComplete="tel" {...register("phone")} /></div>
      </div>

      {type === "QUOTE" && products.length > 0 && (
        <div className={field}>
          <Label htmlFor="productId">İlgilendiğiniz ürün</Label>
          <select id="productId" {...register("productId")} className="h-9 w-full border border-input bg-transparent px-3 text-sm">
            <option value="">Seçiniz (opsiyonel)</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      )}

      <div className={field}><Label htmlFor="message">Mesajınız *</Label><Textarea id="message" rows={6} {...register("message")} />{err(errors.message?.message)}</div>

      {/* Bot tuzağı */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Web sitesi<input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Gönderiliyor…" : "Gönder"}</Button>
    </form>
  );
}
