import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// /mak-admin altındaki tüm sayfalar için iyimser oturum kontrolü.
// Asıl yetkilendirme sayfa ve server action içinde (requireAdmin / assertAdmin) yapılır.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = { matcher: ["/mak-admin/:path*"] };
