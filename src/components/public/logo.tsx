import Link from "next/link";

export function Logo({ name = "MAKPAR", light = false }: { name?: string; light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${name} anasayfa`}>
      <span className="grid size-9 place-items-center bg-primary font-display text-lg font-bold text-primary-foreground">M</span>
      <span className={`font-display text-xl font-bold tracking-tight ${light ? "text-white" : ""}`}>
        {name.split(" ")[0]}
        <span className="text-primary">.</span>
      </span>
    </Link>
  );
}
