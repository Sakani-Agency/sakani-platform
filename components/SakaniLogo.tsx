type SakaniLogoProps = { locale?: string; compact?: boolean; light?: boolean };

export default function SakaniLogo({ locale = "ar", compact = false, light = false }: SakaniLogoProps) {
  const name = locale === "ar" ? "وكالة سكني" : locale === "am" ? "ሳካኒ ኤጀንሲ" : "SAKANI AGENCY";
  const subtitle = locale === "ar" ? "مأواك ودليلك في أديس" : locale === "am" ? "በአዲስ አበባ መመሪያዎ" : "YOUR HOME & GUIDE IN ADDIS";
  return (
    <span className="inline-flex items-center gap-3" dir="ltr">
      <svg aria-hidden="true" viewBox="0 0 64 64" className="h-12 w-12 shrink-0">
        <rect x="1.5" y="1.5" width="61" height="61" rx="18" fill={light ? "#f3f0e9" : "#303a36"} stroke="#c6a45b" strokeWidth="1.5" />
        <path d="M12 31 32 14l20 17v20H12Z" fill="none" stroke="#d6b66f" strokeWidth="3" strokeLinejoin="round" />
        <path d="M23 51V35h18v16M27 35v16M37 35v16" fill="none" stroke="#d6b66f" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M8 31 32 10l24 21" fill="none" stroke="#c6a45b" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {!compact && <span className="min-w-0 text-start">
        <span className={`block text-lg font-extrabold leading-tight ${light ? "text-[#202725]" : "text-[#e4c77f]"}`}>{name}</span>
        <span className={`mt-1 block text-[10px] font-semibold tracking-wide ${light ? "text-[#68716e]" : "text-[#d5d9d7]"}`}>{subtitle}</span>
      </span>}
    </span>
  );
}
