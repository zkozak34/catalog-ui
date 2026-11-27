import Link from "next/link";
import { FileText, MessageCircle } from "lucide-react";

// Sağ altta sabit WhatsApp ve Hızlı Teklif butonları (numara/metin ayarlardan gelir).
export function FloatingActions({ whatsappNumber, whatsappText }: { whatsappNumber?: string | null; whatsappText?: string | null }) {
  const wa = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, "")}${whatsappText ? `?text=${encodeURIComponent(whatsappText)}` : ""}`
    : null;
  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <Link
        href="/iletisim?konu=teklif"
        className="flex h-11 items-center gap-2 bg-[#16181b] px-3.5 sm:px-4 text-sm font-medium text-white shadow-lg transition-colors hover:bg-primary"
      >
        <FileText className="size-4" /> <span className="max-sm:sr-only">Hızlı Teklif</span>
      </Link>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp ile yazın"
          className="flex h-11 items-center gap-2 bg-[#25d366] px-3.5 sm:px-4 text-sm font-medium text-white shadow-lg transition-opacity hover:opacity-90"
        >
          <MessageCircle className="size-4" /> <span className="max-sm:sr-only">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
