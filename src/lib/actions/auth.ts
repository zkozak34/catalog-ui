"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { loginLimited, signIn, signOut } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (loginLimited(clientIp(await headers()), email)) {
    return "Çok fazla hatalı deneme. Lütfen 15 dakika sonra tekrar deneyin.";
  }
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      turnstile: formData.get("turnstile"),
      redirectTo: "/mak-admin",
    });
    return null;
  } catch (e) {
    if (e instanceof AuthError) return "E-posta veya şifre hatalı.";
    throw e; // redirect
  }
}

export async function logout() {
  await signOut({ redirectTo: "/mak-admin/login" });
}
