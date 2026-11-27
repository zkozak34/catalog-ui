import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AdminHeader } from "@/components/admin/page-header";
import { PAGE_SCHEMAS } from "@/lib/page-schemas";

export const metadata = { title: "Sayfa İçerikleri" };

export default function PagesIndex() {
  return (
    <>
      <AdminHeader title="Sayfa İçerikleri" text="Sitedeki sayfaların metinlerini düzenleyin" />
      <ul className="divide-y border bg-card">
        {Object.entries(PAGE_SCHEMAS).map(([key, p]) => (
          <li key={key}>
            <Link href={`/mak-admin/sayfalar/${key}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-secondary">
              <div><p className="font-display font-semibold">{p.title}</p><p className="text-sm text-muted-foreground">{p.description}</p></div>
              <ChevronRight className="size-4" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
