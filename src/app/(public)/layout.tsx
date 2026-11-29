import { Footer } from "@/components/public/footer";
import { FloatingActions } from "@/components/public/floating-actions";
import { Header } from "@/components/public/header";
import { getPublicSettings } from "@/lib/public-data";

// İçerik admin panelinden değiştiği için sayfalar her istekte güncel okunur.
export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const s = (await getPublicSettings()) ?? {
    companyName: "MAKPAR", tagline: null, phones: [], email: null, address: null, whatsappNumber: null, whatsappText: null,
  };
  return (
    <>
      <Header companyName={s.companyName} />
      <main className="flex-1">{children}</main>
      <Footer s={s} />
      <FloatingActions whatsappNumber={s.whatsappNumber} whatsappText={s.whatsappText} />
    </>
  );
}
