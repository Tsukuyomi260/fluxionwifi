"use client";

import { useEffect, useState } from "react";

export const field = "h-10 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#1A1D26] focus:border-[#2B7FFF] focus:outline-none";
export const btn = "inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold disabled:opacity-40";

export function Title({ children }: { children: React.ReactNode }) {
  return <h1 className="text-2xl font-bold text-[#1A1D26]">{children}</h1>;
}

export function Card({ title, children }: { title?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white">
      {title && <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-5 py-3.5 text-base font-semibold text-[#1A1D26]">{title}</div>}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#374151]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#2B7FFF]" />
      <span>{children}</span>
    </label>
  );
}

/** Réglage conservé dans le navigateur en attendant la base. */
export function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const v = localStorage.getItem(key);
        if (v) setValue(JSON.parse(v) as T);
      } catch {
        /* stockage indisponible */
      }
    }, 0);
    return () => clearTimeout(id);
  }, [key]);
  return [
    value,
    (v: T) => {
      setValue(v);
      try {
        localStorage.setItem(key, JSON.stringify(v));
      } catch {
        /* stockage indisponible */
      }
    },
  ];
}
