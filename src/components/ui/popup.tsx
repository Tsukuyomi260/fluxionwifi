"use client";

// Fenêtre commune : titre, fermeture et contenu défilant.

import { useState } from "react";
import { Check, Copy, X } from "lucide-react";

export const popField = "w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none";
export const popLabel = "block text-xs font-bold text-slate-300";
export const popPrimary = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50";
export const popGhost = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50";

export function Popup({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-3" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-2xl border border-white/10 bg-[#16213E] p-4 text-left text-slate-100 shadow-2xl ${wide ? "max-w-3xl" : "max-w-md"}`}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-base font-bold">{title}</h3>
          <button type="button" aria-label="Fermer" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3">{children}</div>
      </div>
    </div>
  );
}

export function CopyButton({ text, label = "Copier" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={popGhost} onClick={async () => {
      try {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      } catch { /* presse-papiers indisponible */ }
    }}>
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {done ? "Copié" : label}
    </button>
  );
}

export function Code({ children }: { children: string }) {
  return <pre className="max-h-48 overflow-auto rounded-lg bg-[#0B1020] p-3 text-[11px] leading-relaxed text-emerald-300">{children}</pre>;
}
