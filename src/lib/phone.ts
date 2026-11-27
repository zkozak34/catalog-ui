/** Türkiye telefon maskesi: +90 (5XX) XXX XX XX */
export const PHONE_REGEX = /^\+90 \(\d{3}\) \d{3} \d{2} \d{2}$/;

export function formatPhoneTR(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  // Maske zaten "+90" ile başlar; yapıştırılan 0532… / 90532… / +90532… biçimlerini de karşıla
  if (raw.trimStart().startsWith("+90") || (digits.length > 10 && digits.startsWith("90"))) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (!digits) return "+90 ";
  const p = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)];
  let out = `+90 (${p[0]}`;
  if (p[1]) out += `) ${p[1]}`;
  if (p[2]) out += ` ${p[2]}`;
  if (p[3]) out += ` ${p[3]}`;
  return out;
}
