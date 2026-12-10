"use client";

// Ajout d'un routeur en 4 étapes : nommer, copier la commande, attendre, confirmer.

import { useState } from "react";
import { Code, CopyButton, Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";

const SCRIPTS = ["RADIUS", "Walled Garden", "Nettoyage"] as const;

function script(kind: (typeof SCRIPTS)[number], name: string) {
  if (kind === "RADIUS") return `/system identity set name="${name}"\n/radius add service=hotspot address=VOTRE-SERVEUR secret=VOTRE-SECRET comment="FLUXION"\n/ip hotspot profile set [find] use-radius=yes`;
  if (kind === "Walled Garden") return `/ip hotspot walled-garden add dst-host=*.fluxionwifi.com comment="FLUXION"\n/ip hotspot walled-garden add dst-host=*.flexpay.cd comment="FLUXION"\n/ip hotspot walled-garden add dst-host=*.moneroo.io comment="FLUXION"`;
  return `/radius remove [find comment="FLUXION"]\n/ip hotspot walled-garden remove [find comment="FLUXION"]`;
}

export function AddRouterSteps({ onClose, onSave }: { onClose: () => void; onSave: (name: string) => Promise<string | null> }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [version, setVersion] = useState("v7");
  const [ready, setReady] = useState(false);
  const [kind, setKind] = useState<(typeof SCRIPTS)[number]>("RADIUS");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const code = script(kind, name);

  async function save() {
    setBusy(true);
    const problem = await onSave(name);
    setBusy(false);
    if (problem) return setError(problem);
    setError("");
    setStep(4);
  }

  return (
    <Popup title="Ajouter un routeur" onClose={onClose}>
      <p className="text-xs font-bold text-sky-300">Étape {step} / 4 — {["Nommer", "Commande", "Connexion", "Confirmation"][step - 1]}</p>

      {step === 1 && (
        <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-3">
          <label className={popLabel}>Nom unique du routeur
            <div className="mt-1 flex gap-2">
              <input required pattern="[A-Za-z0-9_\-]+" title="Lettres, chiffres, tiret et souligné" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: router_goma_1" className={`${popField} font-normal`} />
              <button type="button" onClick={() => setName(`router_${Math.random().toString(36).slice(2, 7)}`)} className={popGhost}>Auto</button>
            </div>
          </label>
          <button type="submit" className={`${popPrimary} w-full`}>Continuer →</button>
        </form>
      )}

      {step === 2 && (
        <>
          <label className={popLabel}>Version RouterOS
            <select value={version} onChange={(e) => { setVersion(e.target.value); setReady(false); }} className={`${popField} mt-1 font-normal`}><option value="v7">v7 (recommandé)</option><option value="v6">v6 (ancienne)</option></select>
          </label>
          {!ready && <button type="button" onClick={() => setReady(true)} className={`${popPrimary} w-full`}>Générer les Scripts</button>}
          {ready && (
            <>
              <div className="flex gap-1.5">{SCRIPTS.map((s) => <button key={s} type="button" onClick={() => setKind(s)} className={kind === s ? popPrimary : popGhost}>{s}</button>)}</div>
              <p className="text-xs text-slate-400">RouterOS {version}. Winbox → New Terminal → collez → Entrée. L&apos;adresse et le secret seront remplis avec le serveur.</p>
              <Code>{code}</Code>
              <CopyButton text={code} />
            </>
          )}
          <div className="flex justify-between gap-2">
            <button type="button" onClick={() => setStep(1)} className={popGhost}>← Retour</button>
            <button type="button" disabled={!ready} onClick={() => setStep(3)} className={popPrimary}>J&apos;ai collé la commande →</button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <p className="text-sm">La détection automatique de la connexion arrivera avec le serveur. Confirmez pour enregistrer le routeur.</p>
          {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
          <div className="flex flex-wrap justify-between gap-2">
            <button type="button" onClick={() => setStep(2)} className={popGhost}>← Re-copier la commande</button>
            <button type="button" disabled={busy} onClick={save} className={popPrimary}>Continuer → Confirmation</button>
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <p className="text-sm"><b className="text-emerald-400">Routeur « {name} » enregistré.</b> Il passera « en ligne » dès qu&apos;il contactera le serveur.</p>
          <button type="button" onClick={onClose} className={`${popPrimary} w-full`}>Fermer et voir mes routeurs</button>
        </>
      )}
    </Popup>
  );
}
