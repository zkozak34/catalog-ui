// Cloudflare Turnstile sunucu tarafı doğrulaması.
// TURNSTILE_SITE_KEY ve TURNSTILE_SECRET_KEY tanımlı değilse koruma devre dışıdır.

export const turnstileSiteKey = () => process.env.TURNSTILE_SITE_KEY || "";
export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);

export async function verifyTurnstile(token: string | null | undefined, ip?: string): Promise<boolean> {
  if (!turnstileEnabled()) return true;
  if (!token || typeof token !== "string" || token.length > 2048) return false;
  try {
    const body = new FormData();
    body.append("secret", process.env.TURNSTILE_SECRET_KEY!);
    body.append("response", token);
    if (ip && ip !== "unknown") body.append("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (e) {
    console.error("Turnstile doğrulama hatası:", e);
    return false;
  }
}
