"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createCustomerFromInquiry, linkInquiryToCustomer } from "@/lib/actions/customers";

type Customer = { id: string; companyName: string };

export function InquiryCustomer({ inquiryId, linked, customers }: { inquiryId: string; linked: Customer | null; customers: Customer[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [pick, setPick] = useState<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; error?: string; id?: string }>, okMsg: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) { toast.error(res.error ?? "İşlem başarısız"); return; }
      toast.success(okMsg);
      router.refresh();
    });

  if (linked) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/mak-admin/musteriler/${linked.id}`} className="font-medium text-primary">{linked.companyName}</Link>
        <Button type="button" variant="outline" disabled={pending} onClick={() => run(() => linkInquiryToCustomer(inquiryId, null), "Bağ kaldırıldı")}>Bağı kaldır</Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Button type="button" disabled={pending} onClick={() => run(() => createCustomerFromInquiry(inquiryId), "Müşteri oluşturuldu ve talep bağlandı")}>Müşteriye dönüştür</Button>
      {customers.length > 0 && (
        <div className="flex max-w-lg flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <Select value={pick} onValueChange={setPick} items={customers.map((c) => ({ value: c.id, label: c.companyName }))}>
              <SelectTrigger className="w-full" aria-label="Mevcut müşteri"><SelectValue placeholder="veya mevcut müşteriye bağla…" /></SelectTrigger>
              <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.companyName}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button type="button" variant="outline" disabled={pending || !pick} onClick={() => pick && run(() => linkInquiryToCustomer(inquiryId, pick), "Talep müşteriye bağlandı")}>Bağla</Button>
        </div>
      )}
    </div>
  );
}
