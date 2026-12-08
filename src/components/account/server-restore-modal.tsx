"use client";

// Restauration depuis les sauvegardes du serveur (page Gestion des données).

import { useState } from "react";
import { TriangleAlert, X } from "lucide-react";
import { Btn, input, labelClass } from "@/components/console/lte";

const PROTECTED = ["Compte et mot de passe", "Solde et paiements", "Abonnement"];
const OPERATIONS = ["Tickets", "Profils tarifaires", "Routeurs", "Configuration du portail"];

export function ServerRestoreModal({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<string[]>(OPERATIONS);
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Restauration de données">
      <form
        onSubmit={(e) => { e.preventDefault(); setNote("La restauration depuis le serveur sera active avec le backend."); }}
        className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded bg-white p-4 text-[#212529]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Restauration de Données</h2>
          <button type="button" aria-label="Fermer" onClick={onClose} className="text-[#6c757d]"><X className="h-5 w-5" /></button>
        </div>
        <p className="flex gap-2 rounded bg-amber-50 px-3 py-2 text-sm text-amber-900"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> Opération importante : les données actuelles seront remplacées.</p>
        <p className="text-sm"><b>Données protégées (non modifiées) :</b> {PROTECTED.join(", ")}.</p>
        <label className={labelClass}>Sélectionnez une date de sauvegarde
          <select className={`${input} mt-1 font-normal`}><option>Aucune sauvegarde sur le serveur</option></select>
        </label>
        <p className="text-sm font-bold">Confirmez votre identité</p>
        <label className={labelClass}>Identifiant utilisateur<input autoComplete="username" className={`${input} mt-1 font-normal`} /></label>
        <label className={labelClass}>Mot de passe<input type="password" autoComplete="current-password" className={`${input} mt-1 font-normal`} /></label>
        <fieldset>
          <legend className="mb-1 text-sm font-bold">Opérations à effectuer</legend>
          {OPERATIONS.map((o) => (
            <label key={o} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selected.includes(o)} onChange={(e) => setSelected(e.target.checked ? [...selected, o] : selected.filter((x) => x !== o))} /> {o}
            </label>
          ))}
        </fieldset>
        {note && <p role="status" className="text-sm text-[#6c757d]">{note}</p>}
        <div className="flex justify-end gap-2">
          <Btn onClick={onClose}>Annuler</Btn>
          <Btn type="submit" variant="danger" disabled={selected.length === 0}>Restaurer les données</Btn>
        </div>
      </form>
    </div>
  );
}
