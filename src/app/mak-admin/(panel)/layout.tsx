import { Sidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: LayoutProps<"/mak-admin">) {
  await requireAdmin();
  const newCount = await db.inquiry.count({ where: { status: "NEW" } });
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar newCount={newCount} />
      <div className="min-w-0 flex-1 p-4 sm:p-8">{children}</div>
    </div>
  );
}
