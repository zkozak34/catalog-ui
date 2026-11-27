import { Prisma } from "@/generated/prisma/client";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

// Prisma hatalarını kullanıcıya anlaşılır Türkçe mesaja çevirir.
export function toError(e: unknown): ActionResult {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") return { ok: false, error: "Bu slug veya ad zaten kullanılıyor." };
    if (e.code === "P2003") return { ok: false, error: "Bu kayıt başka kayıtlarla ilişkili olduğu için silinemez." };
    if (e.code === "P2025") return { ok: false, error: "Kayıt bulunamadı." };
  }
  console.error(e);
  return { ok: false, error: e instanceof Error ? e.message : "Beklenmeyen bir hata oluştu." };
}
