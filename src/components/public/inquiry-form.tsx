"use client";

import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Turnstile } from "@/components/turnstile";
import { formatPhoneTR } from "@/lib/phone";
import { submitInquiry } from "@/lib/actions/inquiry";
import { inquirySchema, type InquiryInput } from "@/lib/validations/inquiry";

type Props = {
  defaultType: "CONTACT" | "QUOTE";
  defaultProductId?: string;
  products: { id: string; name: string }[];
  successText: string;
  turnstileSiteKey?: string;
};

export function InquiryForm({ defaultType, defaultProductId, products, successText, turnstileSiteKey }: Props) {
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const {
    register, handleSubmit, control, setValue, formState: { errors },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { type: defaultType, name: "", email: "", phone: "", company: "", message: "", productIds: defaultProductId ? [defaultProductId] : [], website: "" },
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
    if (turnstileSiteKey && !token) { setError("Lütfen güvenlik doğrulamasını tamamlayın."); return; }
    start(async () => {
      const res = await submitInquiry(values, token);
      if (res.ok) setDone(true);
      else { setError(res.error); setResetSignal((n) => n + 1); }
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
        <div className={field}><Label htmlFor="email">E-posta *</Label><Input id="email" type="email" autoComplete="email" {...register("email")} />{err(errors.email?.message)}</div>
        <div className={field}><Label htmlFor="phone">Telefon *</Label><Controller control={control} name="phone" render={({ field: f }) => (
          <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+90 (5XX) XXX XX XX" value={f.value ?? ""} onBlur={f.onBlur} ref={f.ref}
            onChange={(e) => f.onChange(formatPhoneTR(e.target.value) === "+90 " ? "" : formatPhoneTR(e.target.value))} />
        )} />{err(errors.phone?.message)}</div>
      </div>

      {type === "QUOTE" && products.length > 0 && (
        <div className={field}>
          <Label htmlFor="productIds">İlgilendiğiniz ürünler</Label>
          <Controller control={control} name="productIds" render={({ field: f }) => (
            <Select
              multiple
              value={f.value ?? []}
              onValueChange={(v) => f.onChange(v)}
              items={products.map((p) => ({ value: p.id, label: p.name }))}
            >
              <SelectTrigger id="productIds" className="w-full">
                <SelectValue placeholder="Ürün seçin (birden fazla seçebilirsiniz)">
                  {(v: string[]) => {
                    if (!v?.length) return "Ürün seçin (birden fazla seçebilirsiniz)";
                    const names = v.map((id) => products.find((p) => p.id === id)?.name).filter(Boolean);
                    return names.length > 2 ? `${names.slice(0, 2).join(", ")} +${names.length - 2}` : names.join(", ");
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )} />
        </div>
      )}

      <div className={field}><Label htmlFor="message">Mesajınız *</Label><Textarea id="message" rows={6} {...register("message")} />{err(errors.message?.message)}</div>

      {/* Bot tuzağı */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Web sitesi<input tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>

      {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} onToken={setToken} resetSignal={resetSignal} />}

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Gönderiliyor…" : "Gönder"}</Button>
    </form>
  );
}
