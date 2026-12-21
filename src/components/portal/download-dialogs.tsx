"use client";

// Fenêtres de la page Téléchargements : choix du portail, intégration, page de paiement.

import { AGGREGATORS, DEFAULT_AGGREGATOR } from "@/lib/payments";
import { useState } from "react";
import { Check, Copy, Download, Eye, X } from "lucide-react";
import { Btn, input, labelClass } from "@/components/console/lte";

export type DownloadDialog = "portal" | "widget" | "payment" | "tariffs";

const SITE = "https://www.fluxionwifi.com";
const DESIGNS: [string, string][] = [["Classique", "#f59e0b"], ["Fluxion Blue", "#2b7fff"], ["Lagune", "#0ea5e9"], ["Sunset", "#f43f5e"]];

function save(name: string, content: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: "text/html" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

const page = (title: string, body: string, color = "#2b7fff") =>
  `<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>\n<style>body{font-family:sans-serif;text-align:center;padding:24px}button{background:${color};color:#fff;border:0;border-radius:8px;padding:10px 18px}input{padding:10px;margin:4px}</style></head>\n<body>\n${body}\n</body></html>`;

function Snippet({ label, copyLabel, code }: { label: string; copyLabel: string; code: string }) {
  const [done, setDone] = useState(false);
  return (
    <div>
      <p className="mb-1 text-sm font-bold">{label}</p>
      <pre className="overflow-x-auto rounded bg-[#0f172a] p-2 text-[11px] text-emerald-300">{code}</pre>
      <Btn className="mt-1" onClick={async () => { try { await navigator.clipboard.writeText(code); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* indisponible */ } }}>
        {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {done ? "Copié" : copyLabel}
      </Btn>
    </div>
  );
}

export function DownloadDialogs({ dialog, onClose }: { dialog: DownloadDialog; onClose: () => void }) {
  const [aggregator, setAggregator] = useState(DEFAULT_AGGREGATOR);
  const [design, setDesign] = useState(DESIGNS[0]);
  const [preview, setPreview] = useState(false);
  const titles: Record<DownloadDialog, string> = { portal: "Choisir un Portail", widget: "Intégrer le Widget de Paiement", payment: "Page de Paiement Autonome", tariffs: "Intégrer le Tableau des Tarifs" };
  const login = page("Portail WiFi", `<h1>Portail WiFi</h1>\n<form action="$(link-login-only)" method="post"><input name="username" placeholder="Code ticket"><input type="hidden" name="password" value=""><button>Se connecter</button></form>\n<div data-fluxion="paiement" data-agregateur="${aggregator.toLowerCase()}"></div>\n<script src="${SITE}/widget.js" defer></script>`, design[1]);
  const button = `<a href="${SITE}/pay/VOTRE-IDENTIFIANT">Acheter un ticket par Mobile Money</a>`;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label={titles[dialog]}>
      <div className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded bg-white p-4 text-[#212529]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">{titles[dialog]}</h2>
          <button type="button" aria-label="Fermer" onClick={onClose} className="text-[#6c757d]"><X className="h-5 w-5" /></button>
        </div>

        {dialog === "portal" && (
          <>
            <label className={labelClass}>Agrégateur de paiement
              <select value={aggregator} onChange={(e) => setAggregator(e.target.value)} className={`${input} mt-1 font-normal`}>{AGGREGATORS.map((a) => <option key={a.name}>{a.name}</option>)}</select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DESIGNS.map((d) => (
                <button key={d[0]} type="button" onClick={() => setDesign(d)} aria-pressed={design[0] === d[0]} className={`rounded border-2 p-2 text-sm font-bold ${design[0] === d[0] ? "border-[#007bff]" : "border-[#dee2e6]"}`}>
                  <span className="mb-1 block h-12 rounded" style={{ background: d[1] }} /> {d[0]}
                </button>
              ))}
            </div>
            {preview && <iframe title="Aperçu du portail" sandbox="" srcDoc={login} className="h-56 w-full rounded border border-[#dee2e6]" />}
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setPreview(!preview)}><Eye className="h-3.5 w-3.5" /> Prévisualiser</Btn>
              <Btn variant="primary" onClick={() => save("login.html", login)}><Download className="h-3.5 w-3.5" /> Télécharger</Btn>
            </div>
          </>
        )}

        {dialog === "widget" && (
          <>
            <Snippet label="1. Dans la section head de votre HTML" copyLabel="Copier la section head" code={`<link rel="stylesheet" href="${SITE}/widget.css">`} />
            <Snippet label="2. Dans body, là où le widget doit apparaître" copyLabel="Copier la section body" code={`<div data-fluxion="paiement"></div>`} />
            <Snippet label="3. À la fin de votre body" copyLabel="Copier le script" code={`<script src="${SITE}/widget.js" defer></script>`} />
            <div className="flex justify-end gap-2">
              <Btn variant="primary" onClick={() => save("login-modele.html", login)}><Download className="h-3.5 w-3.5" /> Télécharger le template de base</Btn>
              <Btn onClick={onClose}>Fermer</Btn>
            </div>
          </>
        )}

        {dialog === "payment" && (
          <>
            <Snippet label="1. Intégrer un bouton sur votre portail" copyLabel="Copier" code={button} />
            <p className="text-sm font-bold">2. Télécharger les fichiers</p>
            <Btn variant="primary" onClick={() => save("page-paiement.html", page("Paiement", `<h1>Acheter un ticket par Mobile Money</h1>\n<div data-fluxion="paiement"></div>\n<script src="${SITE}/widget.js" defer></script>`))}><Download className="h-3.5 w-3.5" /> Télécharger la page de paiement</Btn>
          </>
        )}

        {dialog === "tariffs" && (
          <>
            <Snippet label="1. Code HTML du Tableau des Tarifs" copyLabel="Copier" code={`<div data-fluxion="tarifs"></div>`} />
            <Snippet label="2. Styles CSS (optionnel)" copyLabel="Copier" code={`[data-fluxion="tarifs"] { max-width: 420px; margin: auto; }`} />
            <Snippet label="3. Script de connexion automatique" copyLabel="Copier" code={`<script src="${SITE}/widget.js" defer></script>`} />
          </>
        )}
      </div>
    </div>
  );
}
