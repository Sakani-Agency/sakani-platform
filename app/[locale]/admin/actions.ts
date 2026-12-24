"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

const statuses = ["pending", "reviewing", "confirmed", "rejected", "cancelled"] as const;
const allowedRoles = ["owner", "admin", "booking_employee", "customer_service", "marketing_employee", "services_employee"] as const;

async function getSakaniMembership(userId: string) {
  const supabase = await createClient();
  const { data: organization } = await supabase
    .from("organizations")
    .select("id")
    .eq("slug", "sakani-agency")
    .maybeSingle();

  if (!organization) return { supabase, organization: null, membership: null };

  const { data: membership } = await supabase
    .from("organization_memberships")
    .select("role")
    .eq("organization_id", organization.id)
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();

  return { supabase, organization, membership };
}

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

  const access = await getSakaniMembership(user.id);
  if (!access.organization || !access.membership ||
      !["owner", "admin", "booking_employee", "customer_service"].includes(access.membership.role)) {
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

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetUserId) ||
      !allowedRoles.includes(requestedRole as (typeof allowedRoles)[number])) {
    redirect(`/${locale}/admin?error=invalid_member`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const access = await getSakaniMembership(user.id);
  if (!access.organization || !access.membership ||
      !["owner", "admin"].includes(access.membership.role)) {
    redirect(`/${locale}`);
  }

  if (targetUserId === user.id) redirect(`/${locale}/admin?error=self`);
  if (access.membership.role === "admin" && ["owner", "admin"].includes(requestedRole)) {
    redirect(`/${locale}/admin?error=role`);
  }

  const { error } = await supabase.from("organization_memberships").insert({
    organization_id: access.organization.id,
    user_id: targetUserId,
    role: requestedRole,
    is_active: true
  });

  redirect(error ? `/${locale}/admin?error=member` : `/${locale}/admin?member_added=1`);
}
