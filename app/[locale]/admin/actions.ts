"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

const statuses = ["pending", "reviewing", "confirmed", "rejected", "cancelled"] as const;

export async function updateRequestStatus(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const requestId = String(formData.get("request_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(requestId) || !statuses.includes(status as (typeof statuses)[number])) {
    redirect(`/${locale}/admin?error=invalid`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const { data: membership } = await supabase
    .from("organization_memberships")
    .select("role")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!membership || !["owner", "admin", "booking_employee", "customer_service"].includes(membership.role)) {
    redirect(`/${locale}`);
  }

  const { error } = await supabase
    .from("booking_requests")
    .update({ status })
    .eq("id", requestId);

  redirect(error ? `/${locale}/admin?error=update` : `/${locale}/admin?updated=1`);
}


export async function addTeamMember(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const targetUserId = String(formData.get("user_id") ?? "").trim();
  const requestedRole = String(formData.get("role") ?? "");
  const allowed = ["owner", "admin", "booking_employee", "customer_service", "marketing_employee", "services_employee"];
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetUserId) || !allowed.includes(requestedRole)) {
    redirect(`/${locale}/admin?error=invalid_member`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const { data: current } = await supabase.from("organization_memberships")
    .select("role").eq("user_id", user.id).eq("is_active", true).maybeSingle();
  if (!current || !["owner", "admin"].includes(current.role)) redirect(`/${locale}`);

  if (current.role === "admin" && ["owner", "admin"].includes(requestedRole)) {
    redirect(`/${locale}/admin?error=role`);
  }

  const { data: organization } = await supabase.from("organizations")
    .select("id").eq("slug", "sakani-agency").maybeSingle();
  if (!organization) redirect(`/${locale}/admin?error=organization`);

  const { error } = await supabase.from("organization_memberships").insert({
    organization_id: organization.id,
    user_id: targetUserId,
    role: requestedRole,
    is_active: true
  });
  redirect(error ? `/${locale}/admin?error=member` : `/${locale}/admin?member_added=1`);
}
