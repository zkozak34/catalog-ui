import type { Prisma } from "@/generated/prisma/client";
import { CUSTOMER_STATUS_LABEL } from "@/lib/labels";

export type CustomerStatusKey = keyof typeof CUSTOMER_STATUS_LABEL;

export function parseStatus(v: unknown): CustomerStatusKey | undefined {
  return typeof v === "string" && v in CUSTOMER_STATUS_LABEL ? (v as CustomerStatusKey) : undefined;
}

/** Liste ve CSV dışa aktarma aynı filtreyi kullanır. */
export function customerWhere(q: string | undefined, status: CustomerStatusKey | undefined): Prisma.CustomerWhereInput {
  const term = q?.trim().slice(0, 100);
  return {
    ...(status ? { status } : {}),
    ...(term
      ? {
          OR: [
            { companyName: { contains: term, mode: "insensitive" } },
            { contactName: { contains: term, mode: "insensitive" } },
            { email: { contains: term, mode: "insensitive" } },
            { phone: { contains: term } },
            { taxNumber: { contains: term } },
            { city: { contains: term, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}
