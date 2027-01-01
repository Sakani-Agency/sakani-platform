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
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const requestedRole = String(formData.get("role") ?? "");

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !allowedRoles.includes(requestedRole as (typeof allowedRoles)[number])) {
    redirect(`/${locale}/admin?section=team&error=invalid_member`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);

  const { data, error } = await supabase.rpc("add_sakani_team_member_by_email", {
    p_email: email,
    p_role: requestedRole
  });

  if (error) {
    const message = error.message.toLowerCase();
    const code = message.includes("user_not_found") ? "user_not_found"
      : message.includes("already_member") ? "already_member"
      : message.includes("role_not_allowed") ? "role"
      : message.includes("cannot_add_self") ? "self"
      : message.includes("not_allowed") ? "forbidden"
      : "member";
    redirect(`/${locale}/admin?section=team&error=${code}`);
  }

  redirect(`/${locale}/admin?section=team&member_added=1`);
}


export async function updateTeamMember(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const membershipId = String(formData.get("membership_id") ?? "").trim();
  const requestedRole = String(formData.get("role") ?? "");
  const isActive = formData.get("is_active") === "on";

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(membershipId) ||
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

  const { data: target } = await supabase.from("organization_memberships")
    .select("id,user_id,role,is_active")
    .eq("id", membershipId)
    .eq("organization_id", access.organization.id)
    .maybeSingle();

  if (!target || target.user_id === user.id) redirect(`/${locale}/admin?error=member_target`);
  if (access.membership.role === "admin" &&
      (["owner", "admin"].includes(target.role) || ["owner", "admin"].includes(requestedRole))) {
    redirect(`/${locale}/admin?error=role`);
  }

  if (target.role === "owner" && (requestedRole !== "owner" || !isActive)) {
    const { count, error: countError } = await supabase.from("organization_memberships")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", access.organization.id)
      .eq("role", "owner")
      .eq("is_active", true);
    if (countError || (count ?? 0) <= 1) redirect(`/${locale}/admin?error=last_owner`);
  }

  const { error } = await supabase.from("organization_memberships")
    .update({ role: requestedRole, is_active: isActive })
    .eq("id", membershipId)
    .eq("organization_id", access.organization.id);

  redirect(error ? `/${locale}/admin?error=member_update` : `/${locale}/admin?member_updated=1`);
}


const taskStatuses = ["todo", "in_progress", "waiting", "done", "cancelled"] as const;
const leadStatuses = ["new", "contacted", "qualified", "converted", "not_interested"] as const;
const campaignPlatforms = ["facebook", "instagram", "tiktok", "whatsapp", "telegram", "other"] as const;

async function getStaffContext(locale: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth`);
  const access = await getSakaniMembership(user.id);
  if (!access.organization || !access.membership) redirect(`/${locale}`);
  return { ...access, organization: access.organization!, membership: access.membership!, user };
}

export async function createStaffTask(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const assignedTo = String(formData.get("assigned_to") ?? "").trim();
  const serviceKey = String(formData.get("service_key") ?? "general");
  const priority = String(formData.get("priority") ?? "normal");
  const dueRaw = String(formData.get("due_at") ?? "");
  const dueDate = dueRaw ? new Date(dueRaw) : null;
  if (title.length < 3 || title.length > 180 || !/^[0-9a-f-]{36}$/i.test(assignedTo) || !["low","normal","high","urgent"].includes(priority) || (dueDate && Number.isNaN(dueDate.getTime()))) redirect(`/${locale}/admin?section=tasks&error=task_input`);
  const { supabase, organization, membership, user } = await getStaffContext(locale);
  if (!["owner","admin"].includes(membership.role)) redirect(`/${locale}`);
  const { data: target } = await supabase.from("organization_memberships").select("user_id,role").eq("organization_id", organization.id).eq("user_id", assignedTo).eq("is_active", true).in("role", ["owner","admin","booking_employee","customer_service","marketing_employee","services_employee"]).maybeSingle();
  if (!target) redirect(`/${locale}/admin?section=tasks&error=task_assignee`);
  const { error } = await supabase.from("staff_tasks").insert({
    organization_id: organization.id, title, description, assigned_to: assignedTo, created_by: user.id,
    service_key: serviceKey, priority, due_at: dueDate ? dueDate.toISOString() : null
  });
  redirect(`/${locale}/admin?section=tasks&task_created=${error ? "0" : "1"}`);
}

export async function updateStaffTask(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const taskId = String(formData.get("task_id") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("employee_note") ?? "").trim().slice(0, 2000);
  if (!/^[0-9a-f-]{36}$/i.test(taskId) || !taskStatuses.includes(status as (typeof taskStatuses)[number])) redirect(`/${locale}/admin?section=tasks&error=task_input`);
  const { supabase, membership, user } = await getStaffContext(locale);
  const manager = ["owner","admin"].includes(membership.role);
  const update: Record<string, unknown> = { status, employee_note: note };
  if (status === "done") update.completed_at = new Date().toISOString();
  else update.completed_at = null;
  const { error } = await supabase.from("staff_tasks").update(update).eq("id", taskId).eq(manager ? "id" : "assigned_to", manager ? taskId : user.id);
  redirect(`/${locale}/admin?section=tasks&task_updated=${error ? "0" : "1"}`);
}

export async function createMarketingCampaign(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const name = String(formData.get("name") ?? "").trim();
  const platform = String(formData.get("platform") ?? "");
  const assignedTo = String(formData.get("assigned_to") ?? "").trim();
  const budgetRaw = String(formData.get("budget") ?? "0");
  const budget = Number(budgetRaw);
  if (name.length < 3 || name.length > 160 || !campaignPlatforms.includes(platform as (typeof campaignPlatforms)[number]) || !Number.isFinite(budget) || budget < 0) redirect(`/${locale}/admin?section=marketing&error=campaign_input`);
  const { supabase, organization, membership, user } = await getStaffContext(locale);
  if (!["owner","admin"].includes(membership.role)) redirect(`/${locale}`);
  const startsAt = String(formData.get("starts_at") ?? "");
  const endsAt = String(formData.get("ends_at") ?? "");
  if ((startsAt && endsAt && endsAt < startsAt) || (startsAt && Number.isNaN(Date.parse(startsAt))) || (endsAt && Number.isNaN(Date.parse(endsAt)))) redirect(`/${locale}/admin?section=marketing&error=campaign_dates`);
  if (assignedTo) {
    const { data: target } = await supabase.from("organization_memberships").select("user_id").eq("organization_id", organization.id).eq("user_id", assignedTo).eq("role","marketing_employee").eq("is_active",true).maybeSingle();
    if (!target) redirect(`/${locale}/admin?section=marketing&error=campaign_assignee`);
  }
  const { error } = await supabase.from("marketing_campaigns").insert({
    organization_id: organization.id, name, platform, objective: String(formData.get("objective") ?? "").trim(),
    budget, assigned_to: assignedTo || null, created_by: user.id,
    starts_at: startsAt || null,
    ends_at: endsAt || null
  });
  redirect(`/${locale}/admin?section=marketing&campaign_created=${error ? "0" : "1"}`);
}

export async function createMarketingLead(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const source = String(formData.get("source") ?? "other");
  const campaignId = String(formData.get("campaign_id") ?? "").trim();
  const assignedTo = String(formData.get("assigned_to") ?? "").trim();
  if (fullName.length < 2 || fullName.length > 160 || phone.length < 5 || !["facebook","instagram","tiktok","whatsapp","referral","other"].includes(source) || (campaignId && !/^[0-9a-f-]{36}$/i.test(campaignId))) redirect(`/${locale}/admin?section=marketing&error=lead_input`);
  const { supabase, organization, membership, user } = await getStaffContext(locale);
  const manager = ["owner","admin"].includes(membership.role);
  if (!manager && membership.role !== "marketing_employee") redirect(`/${locale}`);
  if (!manager && assignedTo && assignedTo !== user.id) redirect(`/${locale}`);
  if (manager && assignedTo) {
    const { data: target } = await supabase.from("organization_memberships").select("user_id").eq("organization_id", organization.id).eq("user_id", assignedTo).eq("role","marketing_employee").eq("is_active",true).maybeSingle();
    if (!target) redirect(`/${locale}/admin?section=marketing&error=lead_assignee`);
  }
  const { error } = await supabase.from("marketing_leads").insert({
    organization_id: organization.id, full_name: fullName, phone, source,
    campaign_id: campaignId || null, assigned_to: manager ? (assignedTo || null) : user.id,
    created_by: user.id, notes: String(formData.get("notes") ?? "").trim()
  });
  redirect(`/${locale}/admin?section=marketing&lead_created=${error ? "0" : "1"}`);
}

export async function updateMarketingLead(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const leadId = String(formData.get("lead_id") ?? "");
  const status = String(formData.get("status") ?? "");
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 2000);
  if (!/^[0-9a-f-]{36}$/i.test(leadId) || !leadStatuses.includes(status as (typeof leadStatuses)[number])) redirect(`/${locale}/admin?section=marketing&error=lead_input`);
  const { supabase, membership, user } = await getStaffContext(locale);
  if (!["owner","admin","marketing_employee"].includes(membership.role)) redirect(`/${locale}`);
  const manager = ["owner","admin"].includes(membership.role);
  const { error } = await supabase.from("marketing_leads").update({ status, notes }).eq("id", leadId).eq(manager ? "id" : "assigned_to", manager ? leadId : user.id);
  redirect(`/${locale}/admin?section=marketing&lead_updated=${error ? "0" : "1"}`);
}


export async function updateMarketingCampaign(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const campaignId = String(formData.get("campaign_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(campaignId) || !["planned","active","paused","completed"].includes(status)) redirect(`/${locale}/admin?section=marketing&error=campaign_input`);
  const { supabase, membership, user } = await getStaffContext(locale);
  if (!["owner","admin","marketing_employee"].includes(membership.role)) redirect(`/${locale}`);
  const manager = ["owner","admin"].includes(membership.role);
  const { error } = await supabase.from("marketing_campaigns").update({ status }).eq("id", campaignId).eq(manager ? "id" : "assigned_to", manager ? campaignId : user.id);
  redirect(`/${locale}/admin?section=marketing&campaign_updated=${error ? "0" : "1"}`);
}


export async function saveFlightPricing(formData: FormData) {
  const rawLocale = String(formData.get("locale") ?? "ar");
  const locale = isLocale(rawLocale) ? rawLocale : "ar";
  const mode = String(formData.get("mode") ?? "");
  const value = Number(formData.get("value"));
  const currency = String(formData.get("currency") ?? "USD");
  if (!["fixed", "percent"].includes(mode) || !Number.isFinite(value) || value < 0 || value > 100000 ||
      !["USD", "ETB"].includes(currency) || (mode === "percent" && value > 100)) {
    redirect(`/${locale}/admin?section=flight-pricing&error=flight_pricing_input`);
  }
  const { supabase, organization, membership, user } = await getStaffContext(locale);
  if (!["owner", "admin"].includes(membership.role)) redirect(`/${locale}`);
  const { error } = await supabase.from("flight_pricing_settings").upsert({
    organization_id: organization.id, mode, value, currency, updated_by: user.id, updated_at: new Date().toISOString()
  }, { onConflict: "organization_id" });
  redirect(error ? `/${locale}/admin?section=flight-pricing&error=flight_pricing_save` : `/${locale}/admin?section=flight-pricing&flight_pricing_saved=1&flight_pricing_mode=${mode}&flight_pricing_value=${value}&flight_pricing_currency=${currency}`);
}
