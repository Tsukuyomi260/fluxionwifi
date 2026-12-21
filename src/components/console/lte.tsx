"use client";

// Briques visuelles de la Console, calquées sur le modèle EVISIONS (AdminLTE / Bootstrap).

type Variant =
  | "primary" | "success" | "info" | "warning" | "danger" | "secondary" | "light"
  | "o-primary" | "o-success" | "o-info" | "o-warning" | "o-danger" | "o-secondary" | "o-purple" | "purple";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-[#007bff] border-[#007bff] text-white hover:bg-[#0069d9]",
  success: "bg-[#28a745] border-[#28a745] text-white hover:bg-[#218838]",
  info: "bg-[#17a2b8] border-[#17a2b8] text-white hover:bg-[#138496]",
  warning: "bg-[#ffc107] border-[#ffc107] text-[#1f2d3d] hover:bg-[#e0a800]",
  danger: "bg-[#dc3545] border-[#dc3545] text-white hover:bg-[#c82333]",
  secondary: "bg-[#6c757d] border-[#6c757d] text-white hover:bg-[#5a6268]",
  light: "bg-white border-[#ced4da] text-[#1f2d3d] hover:bg-[#f4f6f9]",
  purple: "bg-[#7c3aed] border-[#7c3aed] text-white hover:bg-[#6d28d9]",
  "o-primary": "border-[#007bff] text-[#007bff] hover:bg-[#007bff] hover:text-white",
  "o-success": "border-[#28a745] text-[#28a745] hover:bg-[#28a745] hover:text-white",
  "o-info": "border-[#17a2b8] text-[#17a2b8] hover:bg-[#17a2b8] hover:text-white",
  "o-warning": "border-[#ffc107] text-[#b58900] hover:bg-[#ffc107] hover:text-[#1f2d3d]",
  "o-danger": "border-[#dc3545] text-[#dc3545] hover:bg-[#dc3545] hover:text-white",
  "o-secondary": "border-[#6c757d] text-[#6c757d] hover:bg-[#6c757d] hover:text-white",
  "o-purple": "border-[#7c3aed] text-[#7c3aed] hover:bg-[#7c3aed] hover:text-white",
};

export function btnClass(variant: Variant = "light", size: "xs" | "sm" | "md" = "sm"): string {
  const s = size === "xs" ? "h-7 min-w-7 px-1.5 text-xs" : size === "sm" ? "h-[31px] px-2.5 text-[13px]" : "h-[38px] px-3 text-sm";
  return `inline-flex shrink-0 items-center justify-center gap-1.5 rounded border transition-colors disabled:pointer-events-none disabled:opacity-50 ${s} ${VARIANTS[variant]}`;
}

export function Btn({ variant = "light", size = "sm", className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "xs" | "sm" | "md" }) {
  return <button type="button" {...props} className={`${btnClass(variant, size)} ${className}`} />;
}

export const input = "h-[38px] w-full rounded border border-[#ced4da] bg-white px-3 text-sm text-[#495057] placeholder:text-[#939ba2] focus:border-[#80bdff] focus:outline-none focus:ring-2 focus:ring-[#007bff]/25 disabled:bg-[#e9ecef]";
export const inputSm = "h-[31px] rounded border border-[#ced4da] bg-white px-2 text-[13px] text-[#495057] placeholder:text-[#939ba2] focus:border-[#80bdff] focus:outline-none";
export const labelClass = "mb-1 block text-sm font-bold text-[#212529]";
export const hint = "mt-1 text-[11px] leading-snug text-[#6c757d]";
export const th = "border-b-2 border-[#dee2e6] px-3 py-2 text-left align-bottom font-bold";
export const td = "border-b border-[#dee2e6] px-3 py-2 align-middle";
export const tableClass = "w-full border-collapse text-[13px] text-[#212529]";

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="mb-3 text-[28px] font-medium leading-tight text-[#212529]">{children}</h1>;
}

export function Card({
  title, tools, children, header, outline, bodyClass = "p-4", className = "",
}: {
  title?: React.ReactNode;
  tools?: React.ReactNode;
  children?: React.ReactNode;
  header?: "success" | "primary" | "plain";
  outline?: string; // couleur du liseré haut
  bodyClass?: string;
  className?: string;
}) {
  const bar = header === "success" ? "bg-[#28a745] text-white" : header === "primary" ? "bg-[#007bff] text-white" : "border-b border-black/10 text-[#212529]";
  return (
    <div className={`overflow-hidden rounded bg-white shadow-[0_0_1px_rgba(0,0,0,.13),0_1px_3px_rgba(0,0,0,.2)] ${className}`} style={outline ? { borderTop: `3px solid ${outline}` } : undefined}>
      {title !== undefined && (
        <div className={`flex min-h-[46px] flex-wrap items-center gap-2 px-4 py-2 ${bar}`}>
          <h3 className="flex items-center gap-2 text-[17px] font-normal">{title}</h3>
          {tools && <div className="ml-auto flex flex-wrap items-center gap-2">{tools}</div>}
        </div>
      )}
      {children !== undefined && <div className={bodyClass}>{children}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: React.ReactNode }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-[#212529]">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-4 w-7 shrink-0 rounded-full transition-colors ${checked ? "bg-[#007bff]" : "bg-[#adb5bd]"}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${checked ? "left-3.5" : "left-0.5"}`} />
      </button>
      {label}
    </label>
  );
}

/** Onglets soulignés façon EVISIONS (inventaire, journal des clients). */
export function Tabs<T extends string>({ items, value, onChange }: { items: { key: T; label: string; icon: React.ComponentType<{ className?: string }> }[]; value: T; onChange: (k: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_#dee2e6]">
      {items.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onChange(t.key)}
          className={`flex shrink-0 items-center gap-1.5 rounded-t border px-3 py-2 text-[13px] ${value === t.key ? "border-[#dee2e6] border-b-white bg-white text-[#495057]" : "border-transparent text-[#007bff] hover:border-[#e9ecef]"}`}
        >
          <t.icon className="h-3.5 w-3.5" /> {t.label}
        </button>
      ))}
    </div>
  );
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const body = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + body], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
