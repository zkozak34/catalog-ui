import { auth } from "@/lib/auth";
import { customerWhere, parseStatus } from "@/lib/customers";
import { db } from "@/lib/db";
import { CUSTOMER_STATUS_LABEL } from "@/lib/labels";

export const dynamic = "force-dynamic";

// Excel (TR) uyumu için ';' ayırıcı ve UTF-8 BOM. Formül enjeksiyonuna karşı = + - @ ile başlayan hücreler kaçışlanır.
function cell(v: string | null | undefined): string {
  let s = (v ?? "").replace(/\r?\n/g, " ");
  // Uluslararası telefon biçimi (+90 …) güvenli sayılır; diğer formül başlangıçları kaçışlanır
  if (/^[=+\-@\t]/.test(s) && !/^\+[\d\s()-]+$/.test(s)) s = `'${s}`;
  return /[";]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: Request) {
  if (!(await auth())?.user) return new Response("Yetkisiz", { status: 401 });
  const url = new URL(req.url);
  const rows = await db.customer.findMany({
    where: customerWhere(url.searchParams.get("q") ?? undefined, parseStatus(url.searchParams.get("durum"))),
    orderBy: { createdAt: "desc" },
  });
  const head = ["Firma", "Yetkili", "E-posta", "Telefon", "Vergi dairesi", "Vergi no", "Adres", "İl", "İlçe", "Ülke", "Web sitesi", "Durum", "Notlar", "Kayıt tarihi"];
  const lines = rows.map((c) =>
    [c.companyName, c.contactName, c.email, c.phone, c.taxOffice, c.taxNumber, c.address, c.city, c.district, c.country, c.website, CUSTOMER_STATUS_LABEL[c.status], c.notes, c.createdAt.toISOString().slice(0, 10)].map(cell).join(";"),
  );
  const body = "﻿" + [head.join(";"), ...lines].join("\r\n") + "\r\n";
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="musteriler-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
