import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Depolama soyutlaması: ileride S3 / Supabase Storage için yeni bir StorageProvider eklenir.
export type UploadKind = "image" | "pdf";

export interface StoredFile {
  url: string; // Tarayıcıdan erişilen yol
  size: number;
  mime: string;
}

export interface StorageProvider {
  save(file: File, kind: UploadKind): Promise<StoredFile>;
  delete(url: string): Promise<void>;
}

const RULES: Record<UploadKind, { mimes: Record<string, string>; maxMb: number; dir: string }> = {
  image: {
    mimes: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" },
    maxMb: Number(process.env.MAX_IMAGE_MB ?? 5),
    dir: "images",
  },
  pdf: {
    mimes: { "application/pdf": "pdf" },
    maxMb: Number(process.env.MAX_PDF_MB ?? 25),
    dir: "pdfs",
  },
};

export const UPLOAD_ROOT = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR ?? "uploads");

// Dosyanın gerçek içeriğini (magic bytes) kontrol eder; yalnızca MIME başlığına güvenmez.
function matchesSignature(buf: Buffer, mime: string): boolean {
  switch (mime) {
    case "image/jpeg":
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case "image/png":
      return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/webp":
      return buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
    case "application/pdf":
      return buf.subarray(0, 5).toString() === "%PDF-";
    default:
      return false;
  }
}

class LocalStorageProvider implements StorageProvider {
  async save(file: File, kind: UploadKind): Promise<StoredFile> {
    const rule = RULES[kind];
    const ext = rule.mimes[file.type];
    if (!ext) {
      throw new Error(
        kind === "pdf" ? "Yalnızca PDF dosyası yüklenebilir." : "Yalnızca JPG, PNG veya WebP görsel yüklenebilir.",
      );
    }
    if (file.size === 0) throw new Error("Dosya boş.");
    if (file.size > rule.maxMb * 1024 * 1024) {
      throw new Error(`Dosya boyutu en fazla ${rule.maxMb} MB olabilir.`);
    }
    const buf = Buffer.from(await file.arrayBuffer());
    if (!matchesSignature(buf, file.type)) throw new Error("Dosya içeriği türüyle uyuşmuyor.");

    const dir = path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, rule.dir);
    await mkdir(dir, { recursive: true });
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), buf);
    return { url: `/uploads/${rule.dir}/${name}`, size: file.size, mime: file.type };
  }

  async delete(url: string): Promise<void> {
    if (!url.startsWith("/uploads/")) return; // /seed/... gibi dış yolları silme
    const target = path.resolve(/*turbopackIgnore: true*/ UPLOAD_ROOT, url.replace(/^\/uploads\//, ""));
    if (!target.startsWith(UPLOAD_ROOT + path.sep)) return; // dizin dışına çıkmayı engelle
    await unlink(target).catch(() => {});
  }
}

export const storage: StorageProvider = new LocalStorageProvider();

export async function readUpload(segments: string[]): Promise<{ data: Buffer; ext: string } | null> {
  const target = path.resolve(/*turbopackIgnore: true*/ UPLOAD_ROOT, ...segments);
  if (!target.startsWith(UPLOAD_ROOT + path.sep)) return null;
  try {
    return { data: await readFile(target), ext: path.extname(target).slice(1).toLowerCase() };
  } catch {
    return null;
  }
}
