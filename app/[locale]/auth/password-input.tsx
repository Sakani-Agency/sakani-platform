"use client";

import { useState } from "react";

type PasswordInputProps = {
  name: string;
  autoComplete: string;
  showLabel: string;
  hideLabel: string;
  minLength?: number;
  required?: boolean;
};

export default function PasswordInput({
  name,
  autoComplete,
  showLabel,
  hideLabel,
  minLength,
  required = true
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        required={required}
        minLength={minLength}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        className="w-full rounded-xl border p-3 pe-12"
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        className="absolute inset-y-0 end-2 flex items-center justify-center rounded-lg px-2 text-slate-500 hover:text-sakani focus-visible:outline focus-visible:outline-2 focus-visible:outline-sakani"
      >
        {visible ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9 7-.2 1.1-1 2.3-2.2 3.4M6.2 6.2C4.1 7.5 2.5 9.6 2 12c.5 2.5 4 7 10 7 1.2 0 2.3-.2 3.3-.6" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
