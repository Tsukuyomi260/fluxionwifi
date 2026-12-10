"use client";

// Ajout d'un poste de travail : choix du système puis lien d'installation.

import { useState } from "react";
import { Code, CopyButton, Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";

const SYSTEMS = ["Windows 64 bits (le plus courant)", "Windows 32 bits", "Linux 64 bits", "Linux 32 bits", "macOS (Intel)", "macOS Apple Silicon / ARM"];

export function AddComputer({ onClose }: { onClose: () => void }) {
  const [system, setSystem] = useState(SYSTEMS[0]);
  const [asked, setAsked] = useState(false);
  const link = "https://www.fluxionwifi.com/agent (disponible avec le serveur)";

  return (
    <Popup title="Ajouter un ordinateur" onClose={onClose}>
      <label className={popLabel}>Système de l&apos;ordinateur à ajouter
        <select value={system} onChange={(e) => { setSystem(e.target.value); setAsked(false); }} className={`${popField} mt-1 font-normal`}>{SYSTEMS.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <button type="button" onClick={() => setAsked(true)} className={`${popPrimary} w-full`}>Générer le lien d&apos;installation</button>
      {asked && (
        <>
          <p className="text-xs text-amber-300">L&apos;agent n&apos;est pas encore publié : le lien sera généré avec le serveur VPN.</p>
          <Code>{link}</Code>
          <CopyButton text={link} />
        </>
      )}
      <ol className="list-decimal space-y-1 pl-5 text-xs text-slate-400">
        <li>Ouvrez le lien sur l&apos;ordinateur concerné et téléchargez le fichier.</li>
        <li>Lancez-le en tant qu&apos;administrateur.</li>
        <li>Revenez ici et actualisez : le poste apparaît dans la liste.</li>
      </ol>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className={popGhost}>Fermer</button>
        <button type="button" onClick={onClose} className={popPrimary}>Actualiser la liste</button>
      </div>
    </Popup>
  );
}
