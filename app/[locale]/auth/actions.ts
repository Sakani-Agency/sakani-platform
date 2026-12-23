"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

function safeLocale(value: FormDataEntryValue | null): "ar" | "en" | "am" {
  const locale = String(value ?? "ar");
  return isLocale(locale) ? locale : "ar";
}

export async function signUp(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email || password.length < 8) {
    redirect(`/${locale}/auth?error=invalid`);
  }

  const headerStore = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || headerStore.get("origin") || "";
  if (!origin) {
    console.error("[sakani-auth] signup failed: site origin is not configured");
    redirect(`/${locale}/auth?error=configuration`);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, ...(phone ? { phone } : {}) },
        emailRedirectTo: new URL(`/${locale}/auth/callback`, origin).toString()
      }
    });

    if (error) {
      console.error("[sakani-auth] signup failed", { code: error.code, message: error.message, status: error.status });
      redirect(`/${locale}/auth?error=signup`);
    }
    console.info("[sakani-auth] signup request accepted");
    redirect(`/${locale}/auth/check-email`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[sakani-auth] signup exception", error instanceof Error ? error.message : "unknown error");
    redirect(`/${locale}/auth?error=server`);
  }
}

export async function signIn(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) redirect(`/${locale}/auth?error=invalid`);

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[sakani-auth] signin failed", { code: error.code, message: error.message, status: error.status });
      redirect(`/${locale}/auth?error=login`);
    }
    console.info("[sakani-auth] signin succeeded", { userIdPresent: Boolean(data.user?.id), sessionPresent: Boolean(data.session) });
    redirect(`/${locale}/account`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[sakani-auth] signin exception", error instanceof Error ? error.message : "unknown error");
    redirect(`/${locale}/auth?error=server`);
  }
}

export async function signOut(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}`);
}
