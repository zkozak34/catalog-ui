import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export function AdminHeader({ title, text, actionHref, actionLabel }: { title: string; text?: string; actionHref?: string; actionLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-sm text-muted-foreground">{text}</p>}
      </div>
      {actionHref && <Link href={actionHref} className={buttonVariants({})}>{actionLabel}</Link>}
    </div>
  );
}
export { Button };
