import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { NAV } from "@/lib/site";
import { Logo } from "./logo";

type Settings = {
  companyName: string;
  tagline: string | null;
  phones: string[];
  email: string | null;
  address: string | null;
};

export function Footer({ s }: { s: Settings }) {
  return (
    <footer className="mt-24 bg-[#16181b] text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo name={s.companyName} light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{s.tagline}</p>
        </div>
        <div>
          <h3 className="eyebrow !text-white/50">Sayfalar</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-primary">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow !text-white/50">İletişim</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {s.phones.map((p) => (
              <li key={p} className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-primary" /><a href={`tel:${p.replace(/\s/g, "")}`}>{p}</a></li>
            ))}
            {s.email && <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-primary" /><a href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s.address && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" /><span>{s.address}</span></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 font-mono text-xs text-white/40 sm:px-6">
          © {new Date().getFullYear()} {s.companyName}. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  );
}
