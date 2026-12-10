"use client";

// Fenêtre « Exporter » de l'atelier : images, impression, vectoriel, pack et partage.

import { useState } from "react";
import { FileImage, FileText, Image as ImageIcon, Package, PenTool, Printer, Share2, X } from "lucide-react";
import { SIZES, type Size } from "@/lib/studio-content";
import { zip } from "@/lib/zip";

const MM = { mm: 1, cm: 10, m: 1000, px: 25.4 / 96 };
const SOCIAL = ["Statut WhatsApp / Story", "Publication carrée", "Publication portrait 4:5", "Couverture Facebook", "Écran TV / vidéo 16:9", "Photo de profil"];
const BLEED = 3; // fond perdu, en millimètres

/** Dimensions en pixels : 300 points par pouce pour les formats papier, 5000 px au plus. */
function pixels(z: Size): [number, number] {
  const [w, h] = z.unit === "px" ? [z.w, z.h] : [z.w, z.h].map((v) => (v * MM[z.unit] * 300) / 25.4);
  const k = Math.min(1, 5000 / Math.max(w, h));
  return [Math.round(w * k), Math.round(h * k)];
}

/** Copie de l'affiche recadrée au format voulu (même calcul que le composant Poster). */
function markup(source: SVGSVGElement, size: Size, width: string, height: string): string {
  const svg = source.cloneNode(true) as SVGSVGElement;
  const ratio = size.w / size.h;
  const vw = Math.max(270, 480 * ratio);
  const vh = Math.max(480, 270 / ratio);
  const x = (270 - vw) / 2;
  const y = (480 - vh) / 2;
  svg.setAttribute("viewBox", `${x} ${y} ${vw} ${vh}`);
  svg.querySelectorAll("[data-frame]").forEach((el) => {
    Object.entries({ x, y, width: vw, height: vh }).forEach(([k, v]) => el.setAttribute(k, String(v)));
  });
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.removeAttribute("class");
  return new XMLSerializer().serializeToString(svg);
}

async function raster(source: SVGSVGElement, size: Size, type: "image/png" | "image/jpeg"): Promise<Blob> {
  const [w, h] = pixels(size);
  const img = new window.Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup(source, size, String(w), String(h)))}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("rendu impossible"))), type, 0.92));
}

function save(name: string, blob: Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Imprime l'affiche seule, à sa taille réelle, avec ou sans fond perdu. */
function print(source: SVGSVGElement, size: Size, bleed: number) {
  const w = size.w * MM[size.unit];
  const h = size.h * MM[size.unit];
  const color = source.querySelector("[data-frame]")?.getAttribute("fill") ?? "#fff";
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 60000);
  };
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><style>@page{size:${w + 2 * bleed}mm ${h + 2 * bleed}mm;margin:0}html,body{margin:0;background:${color};-webkit-print-color-adjust:exact;print-color-adjust:exact}svg{display:block;margin:${bleed}mm}</style>${markup(source, size, `${w}mm`, `${h}mm`)}`;
  document.body.appendChild(frame);
}

export function ExportMenu({ size, name, onClose, onMessage }: { size: Size; name: string; onClose: () => void; onMessage: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  const file = `affiche-${name}`;

  async function run(task: (svg: SVGSVGElement) => void | Promise<void>) {
    const svg = document.getElementById("poster-main") as SVGSVGElement | null;
    if (!svg) return;
    setBusy(true);
    try {
      await task(svg);
      onClose();
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) onMessage("Export impossible sur ce navigateur.");
    } finally {
      setBusy(false);
    }
  }

  const options: [string, string, typeof Printer, (svg: SVGSVGElement) => void | Promise<void>][] = [
    ["PNG", "Image nette", ImageIcon, async (s) => save(`${file}.png`, await raster(s, size, "image/png"))],
    ["JPG", "Léger, pour WhatsApp et imprimeurs", FileImage, async (s) => save(`${file}.jpg`, await raster(s, size, "image/jpeg"))],
    ["PDF imprimeur", "Taille réelle avec fond perdu : choisissez « Enregistrer au format PDF »", FileText, (s) => print(s, size, BLEED)],
    ["SVG vectoriel", "Agrandissable sans perte", PenTool, (s) => save(`${file}.svg`, new Blob([markup(s, size, `${size.w * MM[size.unit]}mm`, `${size.h * MM[size.unit]}mm`)], { type: "image/svg+xml" }))],
    ["Pack réseaux", "6 formats d'un coup (ZIP)", Package, async (s) => {
      const files = [];
      for (const [i, label] of SOCIAL.entries()) {
        const blob = await raster(s, SIZES.find((z) => z.name === label)!, "image/png");
        const z = SIZES.find((x) => x.name === label)!;
        files.push({ name: `${i + 1}-${z.w}x${z.h}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      save(`${file}-reseaux.zip`, new Blob(zip(files), { type: "application/zip" }));
    }],
    ["Imprimer", "Directement depuis le navigateur", Printer, (s) => print(s, size, 0)],
    ["Partager (téléphone)", "Envoyer l'image vers une application", Share2, async (s) => {
      const data = { files: [new File([await raster(s, size, "image/png")], `${file}.png`, { type: "image/png" })] };
      if (!navigator.canShare?.(data)) return onMessage("Partage indisponible ici : utilisez PNG ou JPG.");
      await navigator.share(data);
    }],
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Exporter">
      <div className="max-h-[90vh] w-full max-w-md space-y-2 overflow-y-auto rounded-2xl border border-white/10 bg-[#161B33] p-4 text-white">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Exporter</h3>
          <button type="button" aria-label="Fermer" onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>
        {options.map(([label, help, Icon, task]) => (
          <button key={label} type="button" disabled={busy} onClick={() => run(task)} className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#0F1428] p-3 text-left hover:border-pink-400 disabled:opacity-50">
            <Icon className="h-5 w-5 shrink-0 text-pink-300" />
            <span><span className="block text-sm font-bold">{label}</span><span className="block text-xs text-slate-400">{help}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}
