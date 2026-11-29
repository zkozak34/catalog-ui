// Satış hesaplamaları. Hem formda (canlı toplam) hem sunucuda (kayıt) AYNI fonksiyon kullanılır;
// hesap tamsayı kuruş üzerinden yapıldığı için kayan nokta sapması oluşmaz.

export type LineInput = { quantity: number; unitPrice: number; vatRate: number; discountPct: number };
export type LineResult = { gross: number; discount: number; net: number; vat: number }; // kuruş
export type Totals = { subtotal: number; discountTotal: number; netTotal: number; vatTotal: number; total: number }; // kuruş

const num = (n: number) => (Number.isFinite(n) ? n : 0);

export function calcLine(l: LineInput): LineResult {
  const unitC = Math.round(num(l.unitPrice) * 100);
  const qtyM = Math.round(num(l.quantity) * 1000);
  const pctC = Math.round(num(l.discountPct) * 100);
  const gross = Math.round((unitC * qtyM) / 1000);
  const discount = Math.round((gross * pctC) / 10000);
  const net = gross - discount;
  const vat = Math.round((net * num(l.vatRate)) / 100);
  return { gross, discount, net, vat };
}

export function calcTotals(lines: LineInput[]): Totals {
  const t = lines.map(calcLine).reduce(
    (a, r) => ({ subtotal: a.subtotal + r.gross, discountTotal: a.discountTotal + r.discount, netTotal: a.netTotal + r.net, vatTotal: a.vatTotal + r.vat }),
    { subtotal: 0, discountTotal: 0, netTotal: 0, vatTotal: 0 },
  );
  return { ...t, total: t.netTotal + t.vatTotal };
}

/** Kuruş → "1234.50" (veritabanı Decimal için) */
export const centsToDecimal = (c: number) => (c / 100).toFixed(2);

export const CURRENCY_SYMBOL = { TRY: "₺", EUR: "€", USD: "$" } as const;

/** 1234.5 → "1.234,50 ₺" */
export function money(value: number | string | { toString(): string }, currency: keyof typeof CURRENCY_SYMBOL = "TRY"): string {
  const n = Number(value.toString());
  return `${n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${CURRENCY_SYMBOL[currency]}`;
}
