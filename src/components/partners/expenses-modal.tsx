"use client";

import { useState } from "react";
import { Plus, Receipt, X } from "lucide-react";
import { useStored } from "@/components/console/ui";
import { formatCdf } from "@/lib/reseller-data";
import type { Partner } from "@/lib/partners-data";

interface Expense { id: string; label: string; amount: number; partnerId: string; share: number; date: string }
type View = "list" | "collect" | "meters";

const field = "h-10 w-full rounded-lg border border-[#374151] bg-[#1F2937] px-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none";

/** Dépenses communes : la part d'un revendeur s'ajoute à ce qu'il doit. */
export function ExpensesModal({ partners, onClose }: { partners: Partner[]; onClose: () => void }) {
  const [expenses, setExpenses] = useStored<Expense[]>("fluxion-expenses", []);
  const [view, setView] = useState<View>("list");
  const [filter, setFilter] = useState("");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ label: "", amount: "", partnerId: "", share: "50" });

  const shown = expenses.filter((e) => !filter || e.partnerId === filter);
  const total = shown.reduce((s, e) => s + e.amount, 0);
  const theirs = shown.reduce((s, e) => s + e.share, 0);
  const nameOf = (id: string) => partners.find((p) => p.id === id)?.name ?? "Moi seul";

  function save(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(draft.amount);
    if (!draft.label.trim() || !(amount > 0)) return;
    const share = draft.partnerId ? Math.round((amount * Math.min(100, Math.max(0, Number(draft.share) || 0))) / 100) : 0;
    setExpenses([{ id: `d${Date.now()}`, label: draft.label.trim(), amount, partnerId: draft.partnerId, share, date: new Date().toLocaleDateString("fr-FR") }, ...expenses]);
    setDraft({ label: "", amount: "", partnerId: "", share: "50" });
    setAdding(false);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-3" role="dialog" aria-modal="true">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#374151] bg-[#111827] text-white">
        <div className="flex items-start gap-3 border-b border-[#374151] p-4">
          <Receipt className="mt-0.5 h-5 w-5 text-amber-400" />
          <div className="flex-1">
            <h3 className="font-bold">Dépenses communes</h3>
            <p className="text-xs text-slate-400">Électricité, loyer, réparations… partagés avec vos revendeurs</p>
          </div>
          <button type="button" onClick={() => setAdding(true)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-amber-400 px-3 text-xs font-bold text-[#1F2937]"><Plus className="h-3.5 w-3.5" /> Dépense</button>
          <button type="button" onClick={onClose} aria-label="Fermer" className="rounded-lg p-1 text-slate-300 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>

        <div className="space-y-3 overflow-y-auto p-4">
          <div className="grid grid-cols-3 gap-2">
            {[["Dépenses du mois", total], ["Part des revendeurs", theirs], ["Votre part", total - theirs]].map(([l, v]) => (
              <div key={l} className="rounded-lg bg-[#1B2440] p-2.5"><p className="text-[11px] text-slate-400">{l}</p><p className="text-sm font-bold">{formatCdf(Number(v))}</p></div>
            ))}
          </div>

          <div className="flex gap-1 rounded-lg bg-[#1B2440] p-1">
            {([["list", "Dépenses"], ["collect", "À la collecte"], ["meters", "Compteurs & charges"]] as [View, string][]).map(([k, l]) => (
              <button key={k} type="button" onClick={() => setView(k)} className={`h-8 flex-1 rounded-md text-xs font-medium ${view === k ? "bg-amber-400 text-[#1F2937]" : "text-slate-300"}`}>{l}</button>
            ))}
          </div>

          <select aria-label="Revendeur" value={filter} onChange={(e) => setFilter(e.target.value)} className={field}>
            <option value="">Tous les revendeurs</option>
            {partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          {adding && (
            <form onSubmit={save} className="space-y-2 rounded-lg border border-amber-400/40 p-3">
              <input className={field} placeholder="Électricité, loyer, réparation…" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} aria-label="Libellé" />
              <input type="number" min={0} className={field} placeholder="Montant" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} aria-label="Montant" />
              <div className="grid grid-cols-[2fr_1fr] gap-2">
                <select className={field} value={draft.partnerId} onChange={(e) => setDraft({ ...draft, partnerId: e.target.value })} aria-label="Qui la supporte">
                  <option value="">Moi seul</option>
                  {partners.map((p) => <option key={p.id} value={p.id}>Partagée avec {p.name}</option>)}
                </select>
                <input type="number" min={0} max={100} className={field} disabled={!draft.partnerId} value={draft.share} onChange={(e) => setDraft({ ...draft, share: e.target.value })} aria-label="Part du revendeur en %" title="Part du revendeur (%)" />
              </div>
              <div className="flex gap-2">
                <button className="h-9 flex-1 rounded-lg bg-amber-400 text-sm font-bold text-[#1F2937]">Enregistrer</button>
                <button type="button" onClick={() => setAdding(false)} className="h-9 rounded-lg border border-[#374151] px-4 text-sm">Annuler</button>
              </div>
            </form>
          )}

          {view === "list" && (shown.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm font-semibold">Aucune dépense pour l&apos;instant</p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-slate-400">Électricité de l&apos;emplacement, loyer, réparation… Enregistrez-la, choisissez qui la supporte : la part du revendeur s&apos;ajoute à son crédit.</p>
              <button type="button" onClick={() => setAdding(true)} className="mt-3 h-9 rounded-lg bg-amber-400 px-4 text-sm font-bold text-[#1F2937]">Enregistrer une dépense</button>
            </div>
          ) : (
            <ul className="divide-y divide-[#374151] text-sm">
              {shown.map((e) => (
                <li key={e.id} className="flex items-center gap-2 py-2">
                  <div className="min-w-0 flex-1"><p className="font-medium">{e.label}</p><p className="text-xs text-slate-400">{e.date} · {nameOf(e.partnerId)}</p></div>
                  <span className="font-bold">{formatCdf(e.amount)}</span>
                  <button type="button" aria-label={`Retirer ${e.label}`} title="Retirer" onClick={() => setExpenses(expenses.filter((x) => x.id !== e.id))} className="text-slate-400"><X className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          ))}

          {view === "collect" && (
            <ul className="divide-y divide-[#374151] text-sm">
              {partners.filter((p) => !filter || p.id === filter).map((p) => (
                <li key={p.id} className="flex justify-between py-2"><span>{p.name}</span><b>{formatCdf(expenses.filter((e) => e.partnerId === p.id).reduce((s, e) => s + e.share, 0))}</b></li>
              ))}
            </ul>
          )}

          {view === "meters" && <p className="py-6 text-center text-xs text-slate-400">Aucun compteur ni charge fixe enregistré.</p>}
        </div>
      </div>
    </div>
  );
}
