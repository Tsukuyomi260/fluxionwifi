"use client";

// Intégration de la vérification OTP dans un portail personnalisé.

import { useState } from "react";
import { Download, FileUp } from "lucide-react";
import { Code, CopyButton, Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";

const SITE = "https://www.fluxionwifi.com";
const TABS = ["Automatique", "HTML", "JavaScript", "Code Complet"] as const;
const MARK = "<!-- FLUXION OTP -->";

export function OtpIntegration({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Automatique");
  const [config, setConfig] = useState({ admin: "", pay: "", dns: "" });
  const [result, setResult] = useState<{ name: string; code: string; replaced: boolean } | null>(null);
  const [error, setError] = useState("");

  const html = `<div id="fluxion-otp" data-admin="${config.admin || "VOTRE-ID"}"></div>`;
  const script = `<script src="${SITE}/otp.js" data-pay="${config.pay || `${SITE}/pay`}" data-dns="${config.dns || "wifi.lan"}" defer></script>`;
  const block = `${MARK}\n${html}\n${script}\n${MARK}`;

  async function process(file: File | undefined) {
    if (!file) return;
    if (!/\.html?$/i.test(file.name)) return setError("Fichiers acceptés : .html et .htm.");
    const source = await file.text();
    // Un bloc déjà présent est remplacé, jamais doublé.
    const cleaned = source.replace(new RegExp(`${MARK}[\\s\\S]*?${MARK}\\n?`, "g"), "");
    const code = /<\/body>/i.test(cleaned) ? cleaned.replace(/<\/body>/i, () => `${block}\n</body>`) : `${cleaned}\n${block}\n`;
    setError("");
    setResult({ name: file.name, code, replaced: cleaned !== source });
  }

  function download() {
    if (!result) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([result.code], { type: "text/html" }));
    a.download = result.name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <Popup title="Intégration OTP pour Portail Personnalisé" onClose={onClose} wide>
      <ol className="list-decimal space-y-0.5 pl-5 text-xs text-slate-400">
        <li>Le client saisit son code ticket.</li>
        <li>Il passe par la page de vérification OTP.</li>
        <li>La connexion MikroTik se fait ensuite automatiquement.</li>
      </ol>
      <div className="grid gap-2 sm:grid-cols-3">
        {([["admin", "Admin ID", "Non configuré"], ["pay", "URL de paiement", "Non configuré"], ["dns", "DNS du portail", "Non configuré"]] as const).map(([k, label, ph]) => (
          <label key={k} className={popLabel}>{label}<input value={config[k]} placeholder={ph} onChange={(e) => setConfig({ ...config, [k]: e.target.value.replace(/["<>]/g, "") })} className={`${popField} mt-1 font-normal`} /></label>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">{TABS.map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={tab === t ? popPrimary : popGhost}>{t}</button>)}</div>

      {tab === "Automatique" && !result && (
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-white/20 p-6 text-center text-sm" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); process(e.dataTransfer.files[0]); }}>
          <FileUp className="h-6 w-6 text-sky-300" />
          Glissez votre login.html ici ou cliquez pour parcourir
          <span className="text-xs text-slate-400">Fichiers acceptés : .html, .htm</span>
          <input type="file" accept=".html,.htm" className="sr-only" onChange={(e) => process(e.target.files?.[0])} />
        </label>
      )}
      {tab === "Automatique" && result && (
        <div className="space-y-2">
          <p className="text-sm"><b className="text-emerald-400">Traitement terminé.</b> Fichier : {result.name} · {result.replaced ? "ancien code remplacé" : "code OTP ajouté"}</p>
          <Code>{result.code.slice(-1500)}</Code>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={download} className={popPrimary}><Download className="h-4 w-4" /> Télécharger le fichier modifié</button>
            <button type="button" onClick={() => setResult(null)} className={popGhost}>Traiter un autre fichier</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      {tab === "HTML" && <><Code>{html}</Code><CopyButton text={html} /></>}
      {tab === "JavaScript" && <><Code>{script}</Code><CopyButton text={script} /></>}
      {tab === "Code Complet" && <><Code>{block}</Code><CopyButton text={block} label="Copier Tout" /></>}
    </Popup>
  );
}
