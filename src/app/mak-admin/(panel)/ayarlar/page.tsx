import { AdminHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminSettings } from "@/lib/admin-data";

export const metadata = { title: "Site Ayarları" };

export default async function SettingsPage() {
  const s = await getAdminSettings();
  const social = (s?.socialLinks ?? {}) as Record<string, string>;
  return (
    <>
      <AdminHeader title="Site Ayarları" text="Şirket bilgileri, iletişim, WhatsApp ve SEO" />
      <SettingsForm initial={{
        companyName: s?.companyName ?? "MAKPAR Limited Şirketi",
        tagline: s?.tagline ?? "",
        phones: (s?.phones ?? []).join("\n"),
        email: s?.email ?? "",
        address: s?.address ?? "",
        taxOffice: s?.taxOffice ?? "",
        taxNumber: s?.taxNumber ?? "",
        mapLat: s?.mapLat ?? null,
        mapLng: s?.mapLng ?? null,
        mapEmbedUrl: s?.mapEmbedUrl ?? "",
        whatsappNumber: s?.whatsappNumber ?? "",
        whatsappText: s?.whatsappText ?? "",
        instagram: social.instagram ?? "",
        facebook: social.facebook ?? "",
        linkedin: social.linkedin ?? "",
        youtube: social.youtube ?? "",
        seoTitle: s?.seoTitle ?? "",
        seoDescription: s?.seoDescription ?? "",
      }} />
    </>
  );
}
