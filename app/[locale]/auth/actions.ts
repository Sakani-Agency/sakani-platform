"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

function safeLocale(value: FormDataEntryValue | null): "ar" | "en" | "am" {
  const locale = String(value ?? "ar");
  return isLocale(locale) ? locale : "ar";
}

function safeNext(value: FormDataEntryValue | null, locale: "ar" | "en" | "am"): string {
  const next = String(value ?? "");
  const isSafeNext = !next.startsWith("//") && (next.startsWith(`/${locale}/requests/new`) || next === `/${locale}/admin` || next.startsWith(`/${locale}/admin/`));
  return isSafeNext ? next : `/${locale}/account`;
}

export async function signUp(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");
  const next = safeNext(formData.get("next"), locale);

  if (password !== confirmPassword) {
    redirect(`/${locale}/auth?error=password_mismatch`);
  }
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
    const callbackUrl = new URL(`/${locale}/auth/callback`, origin);
    callbackUrl.searchParams.set("next", next);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, ...(phone ? { phone } : {}) },
        emailRedirectTo: callbackUrl.toString()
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
  const next = safeNext(formData.get("next"), locale);

  if (!email || !password) redirect(`/${locale}/auth?error=invalid`);

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[sakani-auth] signin failed", { code: error.code, message: error.message, status: error.status });
      redirect(`/${locale}/auth?error=login`);
    }
    console.info("[sakani-auth] signin succeeded", { userIdPresent: Boolean(data.user?.id), sessionPresent: Boolean(data.session) });
    redirect(next);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[sakani-auth] signin exception", error instanceof Error ? error.message : "unknown error");
    redirect(`/${locale}/auth?error=server`);
  }
}

export async function requestPasswordReset(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) redirect(`/${locale}/auth/forgot-password?error=invalid`);

  try {
    const headerStore = await headers();
    const origin = process.env.NEXT_PUBLIC_SITE_URL || headerStore.get("origin") || "";
    if (!origin) redirect(`/${locale}/auth/forgot-password?error=configuration`);
    const redirectTo = new URL(
      `/${locale}/auth/callback?next=${encodeURIComponent(`/${locale}/auth/update-password`)}`,
      origin
    ).toString();
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) {
      console.error("[sakani-auth] password reset request failed", { code: error.code, message: error.message, status: error.status });
      redirect(`/${locale}/auth/forgot-password?error=reset`);
    }
    redirect(`/${locale}/auth/check-reset-email`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[sakani-auth] password reset exception", error instanceof Error ? error.message : "unknown error");
    redirect(`/${locale}/auth/forgot-password?error=server`);
  }
}

export async function updatePassword(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");
  if (password.length < 8 || password !== confirm) {
    redirect(`/${locale}/auth/update-password?error=invalid`);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      console.error("[sakani-auth] password update failed", { code: error.code, message: error.message, status: error.status });
      redirect(`/${locale}/auth/update-password?error=update`);
    }
    redirect(`/${locale}/account`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[sakani-auth] password update exception", error instanceof Error ? error.message : "unknown error");
    redirect(`/${locale}/auth/update-password?error=server`);
  }
}

export async function signOut(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}`);
}
