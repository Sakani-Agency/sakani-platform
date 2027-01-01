import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const code = request.nextUrl.searchParams.get("code");
  const requestedNext = request.nextUrl.searchParams.get("next");
  const recoveryPath = `/${locale}/auth/update-password`;
  const requestPrefix = `/${locale}/requests/new`;
  const safeRequestPath = requestedNext && requestedNext.startsWith(requestPrefix) && !requestedNext.startsWith("//") ? requestedNext : null;
  const safeAdminPath = requestedNext && (requestedNext === `/${locale}/admin` || requestedNext.startsWith(`/${locale}/admin/`)) && !requestedNext.startsWith("//") ? requestedNext : null;
  const next = requestedNext === recoveryPath ? recoveryPath : safeAdminPath ?? safeRequestPath ?? `/${locale}/account`;

  if (!code) {
    return NextResponse.redirect(new URL(`/${locale}/auth?error=verification`, request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[sakani-auth] callback exchange failed", { code: error.code, message: error.message });
    return NextResponse.redirect(new URL(`/${locale}/auth?error=verification`, request.url));
  }

  return NextResponse.redirect(new URL(next, request.url));
}
