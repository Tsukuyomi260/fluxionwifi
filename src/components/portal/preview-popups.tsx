"use client";

// Fenêtres ouvertes depuis la prévisualisation du portail : Mikhmon et style des boutons.

import { useState } from "react";
import { HardDrive } from "lucide-react";
import { Popup, popGhost, popPrimary } from "@/components/ui/popup";
import { useStored } from "@/components/console/ui";

export function MikhmonPopup({ onClose }: { onClose: () => void }) {
  const [note, setNote] = useState("");
  return (
    <Popup title="Télécharger Mikhmon" onClose={onClose}>
      <p className="text-sm text-slate-300">Choisissez la version de Mikhmon à télécharger.</p>
      {["Mikhmon Server", "Mikhmon v7.13.5"].map((v) => (
        <button key={v} type="button" onClick={() => setNote(`Le paquet ${v} sera disponible avec le serveur.`)} className={`${popGhost} w-full`}><HardDrive className="h-4 w-4" /> {v}</button>
      ))}
      {note && <p role="status" className="text-xs text-amber-300">{note}</p>}
    </Popup>
  );
}

// [nom, famille, classes du bouton]
const BUTTON_STYLES: [string, string, string][] = [
  ["Par défaut", "Classique", "rounded-lg bg-sky-500 text-white"],
  ["Pilule", "Classique", "rounded-full bg-emerald-500 text-white"],
  ["Contour", "Sobre", "rounded-lg border-2 border-sky-400 text-sky-300"],
  ["Plat", "Sobre", "rounded-none bg-slate-200 text-slate-900"],
  ["Dégradé", "Vif", "rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 text-white"],
  ["Néon", "Vif", "rounded-lg border border-fuchsia-400 text-fuchsia-300 shadow-[0_0_12px_rgba(232,121,249,.6)]"],
  ["Relief", "Vif", "rounded-lg bg-amber-400 text-black shadow-[0_4px_0_#b45309]"],
  ["Nuit", "Sobre", "rounded-xl bg-black text-white ring-1 ring-white/20"],
];

export function PaymentStylePopup({ onClose }: { onClose: () => void }) {
  const [saved, setSaved] = useStored("fluxion-payment-style", { name: "Par défaut", validity: true });
  const [family, setFamily] = useState("Tous");
  const list = BUTTON_STYLES.filter(([, f]) => family === "Tous" || f === family);
  return (
    <Popup title="Style des boutons de paiement" onClose={onClose}>
      <div className="flex flex-wrap gap-1.5">
        {["Tous", "Classique", "Sobre", "Vif"].map((f) => <button key={f} type="button" onClick={() => setFamily(f)} className={family === f ? popPrimary : popGhost}>{f}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {list.map(([name, , cls]) => (
          <button key={name} type="button" aria-pressed={saved.name === name} onClick={() => setSaved({ ...saved, name })} className={`rounded-xl border-2 p-3 ${saved.name === name ? "border-sky-400" : "border-white/10"}`}>
            <span className={`block px-3 py-2 text-xs font-bold ${cls}`}>Payer 500 FC{saved.validity && <small className="block font-normal opacity-80">Validité 24 h</small>}</span>
            <span className="mt-2 block text-xs">{name}{saved.name === name && <b className="ml-1 text-emerald-400">Actif</b>}</span>
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={saved.validity} onChange={(e) => setSaved({ ...saved, validity: e.target.checked })} className="accent-sky-500" /> Afficher la durée de validité sous le prix</label>
      <button type="button" onClick={onClose} className={`${popPrimary} w-full`}>Terminé</button>
    </Popup>
  );
}
