"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, FileText, ImagePlus, Trash2, Upload, X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { moveItem } from "@/lib/actions/reorder";
import type { ActionResult } from "@/lib/actions/helpers";

export function Field({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}

export const selectClass = "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

async function upload(file: File, kind: "image" | "pdf") {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("kind", kind);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Yükleme başarısız");
  return json as { url: string; size: number };
}

// Çoklu veya tekli görsel yükleyici
export function ImageUploader({ value, onChange, max = 1 }: { value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const urls: string[] = [];
    for (const f of Array.from(files).slice(0, max - value.length)) {
      try {
        urls.push((await upload(f, "image")).url);
      } catch (e) {
        toast.error(`${f.name}: ${e instanceof Error ? e.message : "hata"}`);
      }
    }
    onChange([...value, ...urls]);
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-wrap gap-3">
      {value.map((url, i) => (
        <div key={url} className="relative size-28 border bg-secondary">
          <Image src={url} alt="" fill sizes="112px" className="object-cover" />
          {i === 0 && max > 1 && <span className="absolute bottom-0 left-0 bg-primary px-1.5 text-[10px] text-white">Kapak</span>}
          <button type="button" aria-label="Görseli kaldır" onClick={() => onChange(value.filter((u) => u !== url))} className="absolute right-0 top-0 bg-[#16181b] p-1 text-white"><X className="size-3.5" /></button>
        </div>
      ))}
      {value.length < max && (
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="grid size-28 place-items-center border border-dashed text-xs text-muted-foreground hover:border-primary hover:text-primary">
          <span className="flex flex-col items-center gap-1"><ImagePlus className="size-5" />{busy ? "Yükleniyor…" : "Görsel ekle"}</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={max > 1} hidden onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}

// PDF yükleyici: yüklenince boyut bilgisini de döndürür
export function PdfUploader({ value, onChange }: { value: string; onChange: (url: string, size: number | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const r = await upload(file, "pdf");
      onChange(r.url, r.size);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Yükleme başarısız");
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (
        <a href={value} target="_blank" className="flex items-center gap-2 border bg-secondary px-3 py-2 text-sm"><FileText className="size-4 text-primary" />PDF dosyasını aç</a>
      )}
      <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
        <Upload /> {busy ? "Yükleniyor…" : value ? "PDF'i değiştir" : "PDF yükle"}
      </Button>
      <input ref={input} type="file" accept="application/pdf" hidden onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}

export function DeleteButton({ action, message = "Bu kaydı silmek istediğinize emin misiniz?", redirectTo, label = "Sil" }: {
  action: () => Promise<ActionResult>; message?: string; redirectTo?: string; label?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="destructive"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(message)) return;
        start(async () => {
          const res = await action();
          if (!res.ok) { toast.error(res.error); return; }
          toast.success("Silindi");
          if (redirectTo) router.push(redirectTo);
          else router.refresh();
        });
      }}
    >
      <Trash2 /> {label}
    </Button>
  );
}

export function MoveButtons({ model, id }: { model: "category" | "product" | "catalog"; id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const move = (dir: "up" | "down") =>
    start(async () => {
      const res = await moveItem(model, id, dir);
      if (!res.ok) toast.error(res.error);
      router.refresh();
    });
  return (
    <span className="inline-flex">
      <Button type="button" variant="ghost" size="icon" aria-label="Yukarı taşı" disabled={pending} onClick={() => move("up")}><ArrowUp /></Button>
      <Button type="button" variant="ghost" size="icon" aria-label="Aşağı taşı" disabled={pending} onClick={() => move("down")}><ArrowDown /></Button>
    </span>
  );
}

export function CheckList({ items, value, onChange, empty }: { items: { id: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="max-h-48 space-y-1 overflow-y-auto border bg-background p-3">
      {items.map((it) => (
        <label key={it.id} className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={value.includes(it.id)} onChange={(e) => onChange(e.target.checked ? [...value, it.id] : value.filter((v) => v !== it.id))} />
          {it.label}
        </label>
      ))}
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[#e8590c]" />
      {label}
    </label>
  );
}
