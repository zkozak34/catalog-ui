import Link from "next/link";
import { AdminHeader } from "@/components/admin/page-header";
import { DeleteButton, MoveButtons } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import { deleteCategory } from "@/lib/actions/categories";
import { db } from "@/lib/db";

export const metadata = { title: "Kategoriler" };

export default async function CategoriesPage() {
  const rows = await db.category.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <AdminHeader title="Kategoriler" text="Ürün kategorilerini ekleyin, düzenleyin ve sıralayın" actionHref="/mak-admin/kategoriler/yeni" actionLabel="Yeni kategori" />
      <div className="overflow-x-auto border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary text-left"><tr><th className="p-3">Ad</th><th className="p-3">Slug</th><th className="p-3">Ürün</th><th className="p-3">Durum</th><th className="p-3">Sıra</th><th className="p-3" /></tr></thead>
          <tbody className="divide-y">
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3 font-mono text-xs">{c.slug}</td>
                <td className="p-3">{c._count.products}</td>
                <td className="p-3">{c.isActive ? "Aktif" : <span className="text-muted-foreground">Pasif</span>}</td>
                <td className="p-3"><MoveButtons model="category" id={c.id} /></td>
                <td className="p-3"><div className="flex justify-end gap-2">
                  <Link href={`/mak-admin/kategoriler/${c.id}`} className={buttonVariants({ variant: "outline" })}>Düzenle</Link>
                  <DeleteButton action={deleteCategory.bind(null, c.id)} message={`“${c.name}” kategorisi silinsin mi?`} />
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Kategori yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
