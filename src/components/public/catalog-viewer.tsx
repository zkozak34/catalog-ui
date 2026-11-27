"use client";

import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function CatalogViewer({ title, url }: { title: string; url: string }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        <Eye /> Görüntüle
      </DialogTrigger>
      <DialogContent className="h-[90vh] max-w-5xl gap-0 p-0 sm:max-w-5xl">
        <DialogTitle className="border-b px-4 py-3 text-sm font-medium">{title}</DialogTitle>
        <iframe src={url} title={title} className="h-full w-full" />
      </DialogContent>
    </Dialog>
  );
}
