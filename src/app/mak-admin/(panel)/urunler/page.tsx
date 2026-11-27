import Link from "next/link";
import Image from "next/image";
import { AdminHeader } from "@/components/admin/page-header";
import { DeleteButton, MoveButtons } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import { deleteProduct } from "@/lib/actions/products";
import { db } from "@/lib/db";

export const metadata = { title: "Ürünler" };

export default async function ProductsAdminPage() {
  const rows = await db.product.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }], include: { category: true } });
  return (
    <>
      <AdminHeader title="Ürünler" text="Ürünleri ekleyin, düzenleyin, yayınlayın" actionHref="/mak-admin/urunler/yeni" actionLabel="Yeni ürün" />
      <div className="overflow-x-auto border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-secondary text-left"><tr><th className="p-3">Ürün</th><th className="p-3">Kategori</th><th className="p-3">Durum</th><th className="p-3">Sıra</th><th className="p-3" /></tr></thead>
          <tbody className="divide-y">
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="p-3"><div className="flex items-center gap-3">
                  <div className="relative size-10 shrink-0 border bg-secondary">{p.images[0] && <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" />}</div>
                  <span className="font-medium">{p.name}</span>
                </div></td>
                <td className="p-3">{p.category.name}</td>
                <td className="p-3 whitespace-nowrap">{p.isPublished ? "Yayında" : <span className="text-muted-foreground">Taslak</span>}{p.isFeatured && <span className="ml-2 bg-primary px-1.5 py-0.5 font-mono text-[11px] text-white">Öne çıkan</span>}</td>
                <td className="p-3"><MoveButtons model="product" id={p.id} /></td>
                <td className="p-3"><div className="flex justify-end gap-2">
                  <Link href={`/mak-admin/urunler/${p.id}`} className={buttonVariants({ variant: "outline" })}>Düzenle</Link>
                  <DeleteButton action={deleteProduct.bind(null, p.id)} message={`“${p.name}” silinsin mi?`} />
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Ürün yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
