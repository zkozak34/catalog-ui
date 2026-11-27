"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setInquiryStatus } from "@/lib/actions/inquiries";
import { INQUIRY_STATUS_LABEL } from "@/lib/labels";

export function InquiryStatusSelect({ id, status }: { id: string; status: keyof typeof INQUIRY_STATUS_LABEL }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Durum">
      {(Object.keys(INQUIRY_STATUS_LABEL) as (keyof typeof INQUIRY_STATUS_LABEL)[]).map((s) => (
        <button
          key={s}
          type="button"
          disabled={pending}
          aria-pressed={s === status}
          onClick={() =>
            start(async () => {
              const res = await setInquiryStatus(id, s);
              if (!res.ok) toast.error(res.error);
              else toast.success(`Durum: ${INQUIRY_STATUS_LABEL[s]}`);
              router.refresh();
            })
          }
          className={`border px-3 py-1.5 text-sm ${s === status ? "border-[#16181b] bg-[#16181b] text-white" : "bg-card hover:border-primary"}`}
        >
          {INQUIRY_STATUS_LABEL[s]}
        </button>
      ))}
    </div>
  );
}
