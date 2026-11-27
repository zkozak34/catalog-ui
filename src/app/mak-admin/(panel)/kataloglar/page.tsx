import Link from "next/link";
import { AdminHeader } from "@/components/admin/page-header";
import { DeleteButton, MoveButtons } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import { deleteCatalog } from "@/lib/actions/catalogs";
import { db } from "@/lib/db";
import { formatBytes } from "@/lib/utils";

export const metadata = { title: "PDF Kataloglar" };

export default async function CatalogsAdminPage() {
  const rows = await db.catalogPdf.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <AdminHeader title="PDF Kataloglar" text="Katalog PDF'lerini yükleyin ve yönetin" actionHref="/mak-admin/kataloglar/yeni" actionLabel="Yeni katalog" />
      <div className="overflow-x-auto border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary text-left"><tr><th className="p-3">Başlık</th><th className="p-3">Boyut</th><th className="p-3">Ürün</th><th className="p-3">Durum</th><th className="p-3">Sıra</th><th className="p-3" /></tr></thead>
          <tbody className="divide-y">
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-medium"><a href={c.fileUrl} target="_blank" className="hover:text-primary">{c.title}</a></td>
                <td className="p-3 font-mono text-xs">{formatBytes(c.fileSize) || "—"}</td>
                <td className="p-3">{c._count.products}</td>
                <td className="p-3">{c.isActive ? "Yayında" : <span className="text-muted-foreground">Pasif</span>}</td>
                <td className="p-3"><MoveButtons model="catalog" id={c.id} /></td>
                <td className="p-3"><div className="flex justify-end gap-2">
                  <Link href={`/mak-admin/kataloglar/${c.id}`} className={buttonVariants({ variant: "outline" })}>Düzenle</Link>
                  <DeleteButton action={deleteCatalog.bind(null, c.id)} message={`“${c.title}” kataloğu ve PDF dosyası silinsin mi?`} />
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Katalog yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
