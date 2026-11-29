import { cn } from "@/lib/utils";

/**
 * Aşamalı (bölümlü) formlarda kullanılan standart bölüm kartı:
 * koyu, numaralı başlık şeridi + içerik alanı.
 *
 * - `cols={2}`: içerik sm ve üzerinde iki sütunlu ızgara (tam genişlik için alana `sm:col-span-2` verin)
 * - `cols={1}`: alanlar alt alta (varsayılan)
 */
export function FormSection({
  no,
  title,
  action,
  cols = 1,
  className,
  bodyClassName,
  children,
}: {
  no: string | number;
  title: string;
  /** Başlık şeridinin sağında gösterilecek kısa içerik (örn. belge numarası) */
  action?: React.ReactNode;
  cols?: 1 | 2;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  const n = typeof no === "number" ? String(no).padStart(2, "0") : no;
  return (
    <section className={cn("border bg-card", className)}>
      <h2 className="flex items-center gap-3 bg-[#16181b] px-5 py-3 text-sm font-semibold text-white">
        <span className="font-mono text-xs text-primary">{n}</span>
        {title}
        {action && <span className="ml-auto font-mono text-xs font-normal text-white/70">{action}</span>}
      </h2>
      <div className={cn(cols === 2 ? "grid gap-5 p-5 sm:grid-cols-2" : "space-y-4 p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
