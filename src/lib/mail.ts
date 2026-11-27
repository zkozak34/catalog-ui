import nodemailer from "nodemailer";

// SMTP yapılandırılmamışsa sessizce atlanır; talep yine veritabanına kaydedilir.
export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.NOTIFY_EMAIL);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendInquiryNotification(i: {
  type: "CONTACT" | "QUOTE";
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  message: string;
  productNames?: string[];
}) {
  if (!isMailConfigured()) return;
  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    const label = i.type === "QUOTE" ? "Teklif talebi" : "İletişim mesajı";
    const rows: [string, string | null | undefined][] = [
      ["Ad Soyad", i.name],
      ["E-posta", i.email],
      ["Telefon", i.phone],
      ["Firma", i.company],
      ["Ürünler", i.productNames?.join(", ")],
    ];
    const html =
      `<h2>${label}</h2><table cellpadding="6">` +
      rows.filter(([, v]) => v).map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v!)}</td></tr>`).join("") +
      `</table><p style="white-space:pre-wrap">${esc(i.message)}</p>`;
    await transport.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.NOTIFY_EMAIL,
      replyTo: i.email || undefined,
      subject: `[MAKPAR] ${label}: ${i.name}`,
      html,
    });
  } catch (err) {
    console.error("E-posta gönderilemedi:", err);
  }
}
