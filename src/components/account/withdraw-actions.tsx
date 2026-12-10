"use client";

// Boutons de retrait de la page Mon Solde (même profil que l'espace Affiliation).

import { useState } from "react";
import { Send, UserCircle, X } from "lucide-react";
import { useStored } from "@/components/console/ui";

const FIELDS = [["first", "Prénom"], ["last", "Nom"], ["address", "Adresse / Ville"], ["phone", "Numéro de retrait (Mobile Money)"]] as const;

export function WithdrawActions({ amount, max, currency }: { amount: string; max: number; currency: string }) {
  const [profile, setProfile] = useStored("fluxion-withdraw-profile", { first: "", last: "", address: "", phone: "" });
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [operator, setOperator] = useStored("fluxion-withdraw-operator", "");

  function request() {
    const n = Number(amount);
    if (!profile.phone) return setMessage("Renseignez d'abord votre profil (numéro Mobile Money).");
    if (!n || n <= 0 || n > max) return setMessage(`Montant invalide : maximum ${max.toLocaleString("fr-FR")} ${currency}.`);
    setMessage("Demande de retrait notée (démonstration : le versement sera traité avec le backend).");
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#374151] px-5 text-sm font-medium text-slate-300 hover:bg-[#4B5563]">
          <UserCircle className="h-4 w-4" /> Modifier Profil
        </button>
        <button type="button" onClick={request} className="inline-flex h-10 items-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-medium text-white hover:bg-orange-600">
          <Send className="h-4 w-4" /> Demander un retrait
        </button>
      </div>
      {message && <p role="status" className="text-center text-sm text-amber-300">{message}</p>}

      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Profil de retrait">
          <form onSubmit={(e) => { e.preventDefault(); setOpen(false); setMessage("Profil de retrait enregistré."); }} className="w-full max-w-sm space-y-3 rounded-2xl border border-[#374151] bg-[#111827] p-5 text-white">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Profil de retrait</h3>
              <button type="button" aria-label="Fermer" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            {FIELDS.map(([key, label]) => (
              <label key={key} className="block text-xs text-slate-300">
                {label}
                <input value={profile[key]} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} className="mt-1 w-full rounded-xl border border-[#4B5563] bg-[#1F2937] px-3 py-2 text-sm focus:border-[#2B7FFF] focus:outline-none" />
              </label>
            ))}
            <label className="block text-xs text-slate-300">
              Opérateur de ce numéro
              <select required value={operator} onChange={(e) => setOperator(e.target.value)} className="mt-1 w-full rounded-xl border border-[#4B5563] bg-[#1F2937] px-3 py-2 text-sm focus:border-[#2B7FFF] focus:outline-none">
                <option value="">Choisir…</option>
                {["M-Pesa (Vodacom)", "Orange Money", "Airtel Money", "Afrimoney (Africell)", "Autre"].map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <label className="flex items-start gap-2 text-xs text-slate-300">
              <input required type="checkbox" className="mt-0.5 accent-orange-500" />
              Je confirme que ce numéro de retrait est bien chez cet opérateur
            </label>
            <button type="submit" className="w-full rounded-xl bg-orange-500 py-2.5 text-sm font-bold">Enregistrer le Profil</button>
          </form>
        </div>
      )}
    </>
  );
}
