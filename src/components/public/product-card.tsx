import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function ProductCard({
  href, name, summary, image, label, eager = false,
}: { href: string; name: string; summary?: string | null; image?: string | null; label?: string; eager?: boolean }) {
  return (
    <Link href={href} className="group flex flex-col border bg-card transition-colors hover:border-primary">
      <div className="relative aspect-[4/3] overflow-hidden border-b bg-secondary">
        {image ? (
          <Image src={image} alt={name} fill {...(eager ? { loading: "eager", fetchPriority: "high" } : {})} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="bg-grid absolute inset-0" />
        )}
        {label && <span className="absolute left-3 top-3 bg-background px-2 py-1 font-mono text-[11px] uppercase tracking-wider">{label}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-display text-lg font-semibold leading-snug">{name}</h3>
        {summary && <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{summary}</p>}
        <span className="mt-auto flex items-center gap-1 pt-3 text-sm font-medium text-primary">
          İncele <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
