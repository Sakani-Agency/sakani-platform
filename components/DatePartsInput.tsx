"use client";

import { useMemo, useState } from "react";

type Props = { name: string; label: string; locale: string };

export default function DatePartsInput({ name, label, locale }: Props) {
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  const isoValue = useMemo(() => {
    if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d{4}$/.test(year)) return "";
    const d = Number(day), m = Number(month), y = Number(year);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return "";
    return `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }, [day, month, year]);

  if (locale !== "ar") {
    return <label className="grid gap-2 text-xs font-bold text-[#58625c]">{label}<input name={name} type="date" className="min-w-0 rounded-xl border border-[#e2e4de] bg-white p-3.5 text-sm font-normal"/></label>;
  }

  const partClass = "min-w-0 w-full rounded-xl border border-[#e2e4de] bg-white px-2 py-3.5 text-center text-sm font-semibold text-[#27342d] focus:border-[#c6a45b] focus:outline-none";
  return (
    <fieldset dir="rtl" className="grid min-w-0 gap-2">
      <legend className="mb-2 text-xs font-bold text-[#58625c]">{label}</legend>
      <input type="hidden" name={name} value={isoValue} />
      <div className="grid grid-cols-3 gap-2">
        <label className="grid min-w-0 gap-1 text-center text-[11px] font-medium text-[#68716e]">
          <span>اليوم</span>
          <input aria-label={`${label} - اليوم`} className={partClass} type="text" inputMode="numeric" autoComplete="off" placeholder="يوم" maxLength={2} value={day} onChange={e => setDay(e.target.value.replace(/\D/g, "").slice(0, 2))}/>
        </label>
        <label className="grid min-w-0 gap-1 text-center text-[11px] font-medium text-[#68716e]">
          <span>الشهر</span>
          <input aria-label={`${label} - الشهر`} className={partClass} type="text" inputMode="numeric" autoComplete="off" placeholder="شهر" maxLength={2} value={month} onChange={e => setMonth(e.target.value.replace(/\D/g, "").slice(0, 2))}/>
        </label>
        <label className="grid min-w-0 gap-1 text-center text-[11px] font-medium text-[#68716e]">
          <span>السنة</span>
          <input aria-label={`${label} - السنة`} className={partClass} type="text" inputMode="numeric" autoComplete="off" placeholder="سنة" maxLength={4} value={year} onChange={e => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))}/>
        </label>
      </div>
      <p aria-live="polite" className="min-h-4 text-[10px] font-normal text-[#8b928c]">{isoValue ? `التاريخ المحدد: ${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}` : "أدخل اليوم ثم الشهر ثم السنة"}</p>
    </fieldset>
  );
}
