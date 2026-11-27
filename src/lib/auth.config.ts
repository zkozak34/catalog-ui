import type { NextAuthConfig } from "next-auth";

// Edge/proxy ile uyumlu yapılandırma (provider içermez).
export const authConfig = {
  pages: { signIn: "/mak-admin/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: [],
  trustHost: true,
  callbacks: {
    authorized({ auth, request }) {
      if (request.nextUrl.pathname === "/mak-admin/login") return true;
      return Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;
