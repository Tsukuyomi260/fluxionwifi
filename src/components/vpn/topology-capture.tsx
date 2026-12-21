"use client";

// « Capturer l'instant » : menu des cadrages, rendu en image puis aperçu.

import { useState } from "react";
import { Copy, Crop, Download, GitBranch, Maximize, Share2, Smartphone, Square, TrendingUp, type LucideIcon } from "lucide-react";
import { Popup, popGhost, popPrimary } from "@/components/ui/popup";

export type CaptureKind = "full" | "current" | "branch" | "square" | "vertical" | "compare";

const CHOICES: { kind: CaptureKind; label: string; help: string; icon: LucideIcon; group: "Capturer l'instant" | "À publier" }[] = [
  { kind: "full", label: "Vue complète", help: "Tout le parc, cadré automatiquement", icon: Maximize, group: "Capturer l'instant" },
  { kind: "current", label: "Vue actuelle", help: "Exactement ce que vous voyez, zoom compris", icon: Crop, group: "Capturer l'instant" },
  { kind: "branch", label: "Une branche", help: "Un site et ses antennes : cliquez ensuite le routeur", icon: GitBranch, group: "Capturer l'instant" },
  { kind: "square", label: "Carte carrée", help: "Publication, statut WhatsApp", icon: Square, group: "À publier" },
  { kind: "vertical", label: "Format vertical", help: "Story, plein écran téléphone", icon: Smartphone, group: "À publier" },
  { kind: "compare", label: "Comparatif d'expansion", help: "Mon réseau, avant → aujourd'hui", icon: TrendingUp, group: "À publier" },
];

export function CaptureMenu({ onPick }: { onPick: (kind: CaptureKind) => void }) {
  return (
    <div className="absolute right-0 top-10 z-30 w-72 rounded-xl border border-slate-200 bg-white p-2 text-left shadow-xl" role="menu">
      {(["Capturer l'instant", "À publier"] as const).map((group) => (
        <div key={group}>
          <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">{group}</p>
          {CHOICES.filter((c) => c.group === group).map((c) => (
            <button key={c.kind} type="button" role="menuitem" onClick={() => onPick(c.kind)} className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100">
              <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--vpn-accent)]" />
              <span className="min-w-0 text-left">
                <span className="block text-[13px] font-bold text-slate-800">{c.label}</span>
                <span className="block text-[11px] leading-snug text-slate-500">{c.help}</span>
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export interface Box { x: number; y: number; w: number; h: number }
export interface Panel { svg: SVGSVGElement; box: Box; caption: string }

async function toImage(svg: SVGSVGElement, box: Box, w: number, h: number): Promise<HTMLImageElement> {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);
  copy.setAttribute("width", String(w));
  copy.setAttribute("height", String(h));
  copy.removeAttribute("class");
  copy.removeAttribute("style");
  const img = new window.Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await img.decode();
  return img;
}

/** Image finale : bandeau, une ou deux cartes, pied avec les chiffres. */
export async function renderCapture(panels: Panel[], width: number, height: number, footer: string, dark: boolean, accent = "#17A2B8"): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = dark ? "#0B1220" : "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  const head = Math.round(width * 0.075);
  const foot = Math.round(width * 0.06);
  ctx.fillStyle = dark ? "#FFFFFF" : "#0B1E4D";
  ctx.font = `900 ${Math.round(width * 0.033)}px Arial`;
  ctx.textBaseline = "middle";
  ctx.fillText("FLUXIONWIFI", Math.round(width * 0.03), head / 2);
  ctx.fillStyle = accent;
  ctx.textAlign = "right";
  ctx.font = `700 ${Math.round(width * 0.022)}px Arial`;
  ctx.fillText(new Date().toLocaleDateString("fr-FR"), width - Math.round(width * 0.03), head / 2);

  const cell = width / panels.length;
  const mapH = height - head - foot;
  for (const [i, p] of panels.entries()) {
    // La carte garde ses proportions, centrée dans sa case.
    const k = Math.min(cell / p.box.w, mapH / p.box.h);
    const w = Math.round(p.box.w * k);
    const h = Math.round(p.box.h * k);
    ctx.drawImage(await toImage(p.svg, p.box, w, h), i * cell + (cell - w) / 2, head + (mapH - h) / 2, w, h);
    if (p.caption) {
      ctx.textAlign = "center";
      ctx.fillStyle = dark ? "#CBD5E1" : "#475569";
      ctx.font = `700 ${Math.round(width * 0.018)}px Arial`;
      ctx.fillText(p.caption, i * cell + cell / 2, head + Math.round(width * 0.015));
    }
  }
  ctx.textAlign = "center";
  ctx.fillStyle = dark ? "#CBD5E1" : "#334155";
  ctx.font = `700 ${Math.round(width * 0.022)}px Arial`;
  ctx.fillText(footer, width / 2, height - foot / 2);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("rendu impossible"))), "image/png"));
}

export function CapturePreview({ url, blob, onClose }: { url: string; blob: Blob; onClose: () => void }) {
  const [note, setNote] = useState("");
  const file = () => new File([blob], "topologie-fluxionwifi.png", { type: "image/png" });

  function save() {
    const a = document.createElement("a");
    a.href = url;
    a.download = "topologie-fluxionwifi.png";
    a.click();
    setNote("Image enregistrée.");
  }
  async function share() {
    const data = { files: [file()] };
    if (!navigator.canShare?.(data)) return setNote("Partage indisponible ici : utilisez Enregistrer.");
    try { await navigator.share(data); } catch { /* partage annulé */ }
  }
  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setNote("Image copiée.");
    } catch {
      setNote("Copie impossible sur ce navigateur.");
    }
  }

  return (
    <Popup title="Aperçu de la capture" onClose={onClose}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Capture de la topologie" className="max-h-[50vh] w-full rounded-lg border border-white/10 object-contain" />
      <button type="button" onClick={save} className={`${popPrimary} w-full`}><Download className="h-4 w-4" /> Enregistrer</button>
      <button type="button" onClick={share} className={`${popGhost} w-full`}><Share2 className="h-4 w-4" /> Partager</button>
      <button type="button" onClick={copy} className={`${popGhost} w-full`}><Copy className="h-4 w-4" /> Copier</button>
      <button type="button" onClick={onClose} className={`${popGhost} w-full`}>Fermer</button>
      {note && <p role="status" className="text-center text-xs text-emerald-300">{note}</p>}
    </Popup>
  );
}
