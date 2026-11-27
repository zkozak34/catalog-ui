import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { storage, type UploadKind } from "@/lib/storage";

export async function POST(req: Request) {
  if (!(await auth())?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  const kind = form.get("kind");
  if (!(file instanceof File) || (kind !== "image" && kind !== "pdf")) {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }
  try {
    const saved = await storage.save(file, kind as UploadKind);
    return NextResponse.json(saved);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Yükleme başarısız" }, { status: 400 });
  }
}
