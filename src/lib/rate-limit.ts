// Bellek içi oran sınırlama. Tek süreçli dağıtım (tek Docker konteyneri) için yeterlidir;
// birden fazla örnek çalıştırılırsa Redis gibi ortak bir depoya taşınmalıdır.

type Bucket = { count: number; first: number; windowMs: number };
const buckets = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

function sweep(now: number) {
  for (const [k, b] of buckets) if (now - b.first > b.windowMs) buckets.delete(k);
}

/** Sayacı artırmadan, limit aşıldı mı bakar. */
export function isLimited(key: string, max: number, windowMs: number): boolean {
  const b = buckets.get(key);
  if (!b) return false;
  if (Date.now() - b.first > windowMs) {
    buckets.delete(key);
    return false;
  }
  return b.count >= max;
}

/** Sayacı bir artırır (pencere dolduysa sıfırdan başlar). */
export function hit(key: string, windowMs: number): void {
  const now = Date.now();
  if (buckets.size > MAX_KEYS) sweep(now);
  const b = buckets.get(key);
  if (!b || now - b.first > windowMs) buckets.set(key, { count: 1, first: now, windowMs });
  else b.count++;
}

export function reset(key: string): void {
  buckets.delete(key);
}

/**
 * İstemci IP'si. Ters proxy'nin (Nginx/Caddy) eklediği, X-Forwarded-For'un SON değeri kullanılır;
 * ilk değer istemci tarafından sahtelenebilir.
 */
export function clientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return headers.get("x-real-ip") ?? "unknown";
}
