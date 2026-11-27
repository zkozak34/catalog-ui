"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login } from "@/lib/actions/auth";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <div className="bg-grid grid min-h-screen place-items-center bg-background px-4">
      <form action={action} className="w-full max-w-sm space-y-5 border bg-card p-8">
        <div>
          <p className="eyebrow">Yönetim paneli</p>
          <h1 className="mt-2 font-display text-2xl font-bold">MAKPAR<span className="text-primary">.</span> Giriş</h1>
        </div>
        <div className="space-y-1.5"><Label htmlFor="email">E-posta</Label><Input id="email" name="email" type="email" autoComplete="username" required /></div>
        <div className="space-y-1.5"><Label htmlFor="password">Şifre</Label><Input id="password" name="password" type="password" autoComplete="current-password" required /></div>
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? "Giriş yapılıyor…" : "Giriş yap"}</Button>
      </form>
    </div>
  );
}
