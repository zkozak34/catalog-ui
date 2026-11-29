"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { saveSale } from "@/lib/actions/sales";
import { SALE_STATUS_LABEL } from "@/lib/labels";
import { calcLine, calcTotals, centsToDecimal, CURRENCY_SYMBOL, money } from "@/lib/sales";
import { saleSchema, type SaleInput } from "@/lib/validations/admin";
import { Field } from "./ui";

export type SaleProduct = { id: string; name: string; unitPrice: number | null; vatRate: number; currency: keyof typeof CURRENCY_SYMBOL };

const FREE = "__free__";
const CURRENCIES = Object.entries(CURRENCY_SYMBOL).map(([value, s]) => ({ value, label: `${s} ${value}` }));
const STATUSES = Object.entries(SALE_STATUS_LABEL).map(([value, label]) => ({ value, label }));
const emptyLine = { productId: null, name: "", quantity: 1, unitPrice: 0, vatRate: 20, discountPct: 0 } as const;

export function SaleForm({ id, number, initial, customers, products }: {
  id: string | null;
  number?: string;
  initial: SaleInput;
  customers: { id: string; companyName: string }[];
  products: SaleProduct[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, setValue, getValues, formState: { errors } } = useForm<SaleInput>({ resolver: zodResolver(saleSchema), defaultValues: initial });
  const lines = useFieldArray({ control, name: "items" });
  const items = useWatch({ control, name: "items" });
  const currency = useWatch({ control, name: "currency" });
  const sym = CURRENCY_SYMBOL[currency];
  const totals = calcTotals(items ?? []);

  const onSubmit = handleSubmit((v) =>
    start(async () => {
      const res = await saveSale(id, v);
      if (!res.ok) { toast.error(res.error); return; }
      toast.success("Satış kaydedildi");
      router.push(id ? "/mak-admin/satislar" : `/mak-admin/satislar/${res.id}`);
      router.refresh();
    }),
  );

  // Ürün seçilince ad, birim fiyat ve KDV ürün kartından gelir; sonra serbestçe değiştirilebilir
  function pickProduct(i: number, productId: string) {
    if (productId === FREE) { setValue(`items.${i}.productId`, null, { shouldDirty: true }); return; }
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    setValue(`items.${i}.productId`, p.id, { shouldDirty: true });
    setValue(`items.${i}.name`, p.name, { shouldDirty: true, shouldValidate: true });
    setValue(`items.${i}.vatRate`, p.vatRate, { shouldDirty: true });
    if (p.unitPrice != null && p.currency === getValues("currency")) setValue(`items.${i}.unitPrice`, p.unitPrice, { shouldDirty: true });
    else if (p.unitPrice != null) toast.info(`Ürün fiyatı ${p.currency} cinsinden; satış para birimi farklı olduğu için fiyatı elle girin.`);
  }

  const itemsError = errors.items?.root?.message ?? (typeof errors.items?.message === "string" ? errors.items.message : undefined);

  return (
    <form onSubmit={onSubmit} className="max-w-5xl space-y-6" noValidate>
      <section className="border bg-card">
        <h2 className="flex items-center gap-3 bg-[#16181b] px-5 py-3 text-sm font-semibold text-white"><span className="font-mono text-xs text-primary">01</span>Satış bilgileri{number && <span className="ml-auto font-mono text-xs text-white/70">{number}</span>}</h2>
        <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-1">
            <Field label="Müşteri *" error={errors.customerId?.message} htmlFor="customerId">
              <Controller control={control} name="customerId" render={({ field }) => (
                <Select value={field.value || null} onValueChange={(v) => field.onChange(v ?? "")} items={customers.map((c) => ({ value: c.id, label: c.companyName }))}>
                  <SelectTrigger id="customerId" className="w-full"><SelectValue placeholder="Müşteri seçin" /></SelectTrigger>
                  <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.companyName}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </Field>
          </div>
          <Field label="Satış tarihi *" error={errors.date?.message} htmlFor="date">
            <Controller control={control} name="date" render={({ field }) => <DatePicker id="date" value={field.value} onChange={field.onChange} aria-invalid={!!errors.date} />} />
          </Field>
          <Field label="Vade tarihi" error={errors.dueDate?.message} htmlFor="dueDate">
            <Controller control={control} name="dueDate" render={({ field }) => <DatePicker id="dueDate" value={field.value} onChange={field.onChange} placeholder="Vade yok" clearable aria-invalid={!!errors.dueDate} />} />
          </Field>
          <Field label="Para birimi" htmlFor="currency">
            <Controller control={control} name="currency" render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => v && field.onChange(v)} items={CURRENCIES}>
                <SelectTrigger id="currency" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{CURRENCIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </Field>
          <Field label="Ödeme durumu" htmlFor="status">
            <Controller control={control} name="status" render={({ field }) => (
              <Select value={field.value} onValueChange={(v) => v && field.onChange(v)} items={STATUSES}>
                <SelectTrigger id="status" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            )} />
          </Field>
        </div>
      </section>

      <section className="border bg-card">
        <h2 className="flex items-center gap-3 bg-[#16181b] px-5 py-3 text-sm font-semibold text-white"><span className="font-mono text-xs text-primary">02</span>Ürün ve hizmet satırları</h2>
        <div className="space-y-4 p-5">
          <p className="text-xs text-muted-foreground">Birim fiyatlar KDV hariç girilir; KDV ve iskonto satır bazında hesaplanır.</p>
          {lines.fields.map((f, i) => {
            const r = items?.[i] ? calcLine(items[i]) : { net: 0, vat: 0 };
            const e = errors.items?.[i];
            return (
              <div key={f.id} className="space-y-3 border bg-background p-4">
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                  <Field label="Ürün (opsiyonel)" htmlFor={`product-${i}`}>
                    <Controller control={control} name={`items.${i}.productId`} render={({ field }) => (
                      <Select value={field.value ?? FREE} onValueChange={(v) => v && pickProduct(i, v)} items={[{ value: FREE, label: "Serbest satır (üründen bağımsız)" }, ...products.map((p) => ({ value: p.id, label: p.name }))]}>
                        <SelectTrigger id={`product-${i}`} className="w-full"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value={FREE}>Serbest satır (üründen bağımsız)</SelectItem>
                          {products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )} />
                  </Field>
                  <Field label="Açıklama *" error={e?.name?.message} htmlFor={`name-${i}`}><Input id={`name-${i}`} {...register(`items.${i}.name`)} /></Field>
                </div>
                <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.3fr)_auto]">
                  <Field label="Adet" error={e?.quantity?.message} htmlFor={`qty-${i}`}><Input id={`qty-${i}`} type="number" step="any" min="0" {...register(`items.${i}.quantity`, { valueAsNumber: true })} /></Field>
                  <Field label={`Birim fiyat (${sym})`} error={e?.unitPrice?.message} htmlFor={`price-${i}`}><Input id={`price-${i}`} type="number" step="0.01" min="0" {...register(`items.${i}.unitPrice`, { valueAsNumber: true })} /></Field>
                  <Field label="İskonto (%)" error={e?.discountPct?.message} htmlFor={`disc-${i}`}><Input id={`disc-${i}`} type="number" step="0.01" min="0" max="100" {...register(`items.${i}.discountPct`, { valueAsNumber: true })} /></Field>
                  <Field label="KDV (%)" error={e?.vatRate?.message} htmlFor={`vat-${i}`}><Input id={`vat-${i}`} type="number" step="1" min="0" max="100" {...register(`items.${i}.vatRate`, { valueAsNumber: true })} /></Field>
                  <div className="col-span-2 flex flex-col justify-end text-right text-sm sm:col-span-1">
                    <span className="text-xs text-muted-foreground">Satır toplamı (KDV dahil)</span>
                    <b className="tabular-nums">{money(centsToDecimal(r.net + r.vat), currency)}</b>
                  </div>
                  <div className="col-span-2 flex items-end justify-end sm:col-span-1">
                    <Button type="button" variant="outline" size="icon" aria-label="Satırı sil" disabled={lines.fields.length === 1} onClick={() => lines.remove(i)}><Trash2 /></Button>
                  </div>
                </div>
              </div>
            );
          })}
          {itemsError && <p className="text-sm text-destructive" role="alert">{itemsError}</p>}
          <Button type="button" variant="outline" onClick={() => lines.append({ ...emptyLine })}><Plus /> Satır ekle</Button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="border bg-card">
          <h2 className="flex items-center gap-3 bg-[#16181b] px-5 py-3 text-sm font-semibold text-white"><span className="font-mono text-xs text-primary">03</span>Not</h2>
          <div className="p-5"><Field label="Faturada görünecek not" error={errors.notes?.message} hint="Ödeme koşulları, banka bilgisi vb." htmlFor="notes"><Textarea id="notes" rows={5} {...register("notes")} /></Field></div>
        </section>
        <section className="border bg-card">
          <h2 className="flex items-center gap-3 bg-[#16181b] px-5 py-3 text-sm font-semibold text-white"><span className="font-mono text-xs text-primary">04</span>Toplam</h2>
          <dl className="space-y-2 p-5 text-sm">
            {([["Ara toplam", totals.subtotal], ["İskonto", -totals.discountTotal], ["KDV hariç toplam", totals.netTotal], ["KDV", totals.vatTotal]] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd className="tabular-nums">{money(centsToDecimal(v), currency)}</dd></div>
            ))}
            <div className="flex justify-between border-t pt-3 text-base"><dt className="font-semibold">Genel toplam</dt><dd className="tabular-nums font-bold">{money(centsToDecimal(totals.total), currency)}</dd></div>
          </dl>
        </section>
      </div>

      <div className="flex gap-3"><Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor…" : "Kaydet"}</Button></div>
    </form>
  );
}
