"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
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
