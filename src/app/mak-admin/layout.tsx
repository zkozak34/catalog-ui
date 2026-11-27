import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Yönetim Paneli", template: "%s | Yönetim" }, robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: LayoutProps<"/mak-admin">) {
  return children;
}
