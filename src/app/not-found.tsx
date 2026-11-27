import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="bg-grid grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="font-mono text-sm text-primary">404</p>
        <h1 className="mt-2 font-display text-4xl font-bold">Sayfa bulunamadı</h1>
        <p className="mt-3 text-muted-foreground">Aradığınız sayfa taşınmış veya kaldırılmış olabilir.</p>
        <Link href="/" className={buttonVariants({className: "mt-6"})}>Anasayfaya dön</Link>
      </div>
    </div>
  );
}
