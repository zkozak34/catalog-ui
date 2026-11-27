import { createHash, timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { authConfig } from "./auth.config";

const sha = (s: string) => createHash("sha256").update(s).digest();
const safeEqual = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

// Basit brute-force koruması: e-posta başına 15 dakikada 5 hatalı deneme
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function blocked(key: string) {
  const a = attempts.get(key);
  if (!a) return false;
  if (Date.now() - a.first > WINDOW) {
    attempts.delete(key);
    return false;
  }
  return a.count >= MAX_ATTEMPTS;
}
function fail(key: string) {
  const a = attempts.get(key);
  if (!a || Date.now() - a.first > WINDOW) attempts.set(key, { count: 1, first: Date.now() });
  else a.count++;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminEmail || !adminPassword) return null;
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (blocked(email)) return null;
        const ok = safeEqual(email, adminEmail.toLowerCase()) && safeEqual(password, adminPassword);
        if (!ok) {
          fail(email);
          return null;
        }
        attempts.delete(email);
        return { id: "admin", email: adminEmail, name: "Yönetici" };
      },
    }),
  ],
});

// Sayfalar için: oturum yoksa girişe yönlendirir.
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/mak-admin/login");
  return session;
}

// Server action ve route handler'lar için: oturum yoksa hata fırlatır.
export async function assertAdmin() {
  const session = await auth();
  if (!session?.user) throw new Error("Bu işlem için giriş yapmalısınız.");
  return session;
}
