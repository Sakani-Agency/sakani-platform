"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

const serviceKeys = ["realEstate", "currency", "travel", "shipping", "universities", "visas", "visitUmrah"] as const;
type ServiceKey = (typeof serviceKeys)[number];

function safeLocale(value: FormDataEntryValue | null): "ar" | "en" | "am" {
  const locale = String(value ?? "ar");
  return isLocale(locale) ? locale : "ar";
}

export async function submitBookingRequest(formData: FormData) {
  const locale = safeLocale(formData.get("locale"));
  const serviceKey = String(formData.get("service_key") ?? "") as ServiceKey;
  const contactName = String(formData.get("contact_name") ?? "").trim();
  const countryCode = String(formData.get("phone_country_code") ?? "").trim();
  const phoneNumber = String(formData.get("phone_number") ?? "").replace(/[\s()-]/g, "");
  const whatsappAvailable = formData.get("whatsapp_available") === "on";
  const details = String(formData.get("details") ?? "").trim();
  const propertySampleId = String(formData.get("property_sample_id") ?? "").trim();
  const allowedPropertySamples = ["demo-01", "demo-02", "demo-03"];

  if (!serviceKeys.includes(serviceKey) || contactName.length < 2 || contactName.length > 120 ||
      !/^\+[1-9][0-9]{0,3}$/.test(countryCode) || !/^[0-9]{6,15}$/.test(phoneNumber) ||
      details.length > 5000) {
    redirect(`/${locale}/requests/new?error=invalid`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user && !user.email_confirmed_at) redirect(`/${locale}/auth/check-email`);

  const { error } = await supabase.from("booking_requests").insert({
    ...(user ? { user_id: user.id } : {}),
    service_key: serviceKey,
    contact_name: contactName,
    phone_country_code: countryCode,
    phone_number: phoneNumber,
    whatsapp_available: whatsappAvailable,
    request_details: { details, ...(allowedPropertySamples.includes(propertySampleId) ? { property_sample_id: propertySampleId } : {}) }
  });

  if (error) redirect(`/${locale}/requests/new?error=submit`);
  if (user) redirect(`/${locale}/account?submitted=1`);
  redirect(`/${locale}/requests/new?submitted=1&service=${encodeURIComponent(serviceKey)}`);
}
