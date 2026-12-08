"use client";

// Onglet « Format » de l'atelier : orientation, formats prêts et taille libre.

import { useState } from "react";
import { Printer } from "lucide-react";
import { SIZES, sizeLabel, type Orientation, type Size, type Unit } from "@/lib/studio-content";

const field = "w-24 rounded-xl border border-[#334155] bg-[#111827] px-3 py-2 text-sm text-white focus:border-pink-400 focus:outline-none";
const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-gradient-to-r from-pink-500 to-orange-400 text-white" : "border border-white/10 bg-[#161B33] text-slate-300"}`;

export function FormatTab({ size, onSize, orientation, onOrientation, proof, onProof }: {
  size: Size;
  onSize: (s: Size) => void;
  orientation: Orientation;
  onOrientation: (o: Orientation) => void;
  proof: boolean;
  onProof: (p: boolean) => void;
}) {
  const [custom, setCustom] = useState<{ w: string; h: string; unit: Unit }>({ w: "", h: "", unit: "cm" });
  const valid = Number(custom.w) > 0 && Number(custom.h) > 0;

  return (
    <div className="space-y-3">
      <button type="button" aria-pressed={proof} onClick={() => onProof(!proof)} className={`inline-flex items-center gap-1.5 ${chip(proof)}`}><Printer className="h-3.5 w-3.5" /> Aperçu impression (approximatif)</button>
      <div className="flex gap-1.5">
        {(["Auto", "Portrait", "Paysage"] as Orientation[]).map((o) => <button key={o} type="button" onClick={() => onOrientation(o)} className={chip(orientation === o)}>{o}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-3">
        {SIZES.map((z) => (
          <button key={z.name} type="button" aria-pressed={size.name === z.name} onClick={() => onSize(z)} className={`rounded-xl border bg-[#111827] p-3 text-left ${size.name === z.name ? "border-pink-400" : "border-[#334155]"}`}>
            <span className="block text-sm font-semibold">{z.name}</span>
            <small className="text-xs text-slate-400">{sizeLabel(z)}</small>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input type="number" min={0} aria-label="Largeur" placeholder="Largeur" value={custom.w} onChange={(e) => setCustom({ ...custom, w: e.target.value })} className={field} />
        <input type="number" min={0} aria-label="Hauteur" placeholder="Hauteur" value={custom.h} onChange={(e) => setCustom({ ...custom, h: e.target.value })} className={field} />
        <select aria-label="Unité" value={custom.unit} onChange={(e) => setCustom({ ...custom, unit: e.target.value as Unit })} className={field}>
          {["cm", "mm", "m", "px"].map((u) => <option key={u}>{u}</option>)}
        </select>
        <button type="button" disabled={!valid} onClick={() => onSize({ name: "Taille libre", w: Number(custom.w), h: Number(custom.h), unit: custom.unit })} className={`${chip(valid)} disabled:opacity-50`}>Utiliser cette taille</button>
      </div>
    </div>
  );
}
