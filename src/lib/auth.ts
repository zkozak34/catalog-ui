import { createHash, timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { authConfig } from "./auth.config";
import { verifyTurnstile } from "./turnstile";
import { clientIp, hit, isLimited, reset } from "./rate-limit";

const sha = (s: string) => createHash("sha256").update(s).digest();
const safeEqual = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

// Brute-force koruması (bellek içi): hatalı denemeler IP ve e-posta başına sayılır.
// IP limiti asıl korumadır; e-posta limiti dağıtık denemeleri keser.
export const LOGIN_WINDOW = 15 * 60 * 1000;
export const LOGIN_MAX_PER_IP = 8;
export const LOGIN_MAX_PER_EMAIL = 10;
export const loginKeys = (ip: string, email: string) => ({ ip: `login:ip:${ip}`, email: `login:email:${email}` });
export const loginLimited = (ip: string, email: string) => {
  const k = loginKeys(ip, email);
  return isLimited(k.ip, LOGIN_MAX_PER_IP, LOGIN_WINDOW) || isLimited(k.email, LOGIN_MAX_PER_EMAIL, LOGIN_WINDOW);
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, turnstile: {} },
      async authorize(credentials, request) {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminEmail || !adminPassword) return null;
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        const ip = clientIp(request.headers);
        const keys = loginKeys(ip, email);
        if (loginLimited(ip, email)) return null;
        // Bot doğrulaması (Turnstile tanımlıysa); doğrudan uç nokta çağrılarını da kapsar
        if (!(await verifyTurnstile(String(credentials?.turnstile ?? ""), ip))) {
          hit(keys.ip, LOGIN_WINDOW);
          return null;
        }
        const ok = safeEqual(email, adminEmail.toLowerCase()) && safeEqual(password, adminPassword);
        if (!ok) {
          hit(keys.ip, LOGIN_WINDOW);
          hit(keys.email, LOGIN_WINDOW);
          return null;
        }
        reset(keys.email);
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
