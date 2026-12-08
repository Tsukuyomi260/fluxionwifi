"use client";

// Recherche d'un ticket vendu à partir du SMS du client, du code ou d'une référence.

import { useState } from "react";
import { Search, X } from "lucide-react";
import { Btn, input } from "@/components/console/lte";
import { lookupTicket, type TicketInfo } from "@/lib/ticket-lookup";
import { useCurrency } from "@/hooks/use-currency";

export function SoldTicketModal({ onClose }: { onClose: () => void }) {
  const { currency } = useCurrency();
  const [text, setText] = useState("");
  const [result, setResult] = useState<TicketInfo | null | undefined>(undefined);

  function search(e: React.FormEvent) {
    e.preventDefault();
    // On essaie chaque mot du texte collé : le bon identifiant est détecté tout seul.
    const words = text.split(/[^A-Za-z0-9_-]+/).filter((w) => w.length >= 3);
    let found: TicketInfo | null = null;
    for (const w of words) {
      found = lookupTicket(w) ?? null;
      if (found) break;
    }
    setResult(text.trim() ? found : undefined);
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-label="Rechercher un ticket vendu">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#212529]">Rechercher un Ticket Vendu</h2>
          <button type="button" aria-label="Fermer" onClick={onClose} className="text-[#6c757d]"><X className="h-5 w-5" /></button>
        </div>
        <p className="mb-3 text-xs text-[#6c757d]">Collez le SMS de confirmation du client, ou saisissez l&apos;utilisateur ou une référence de transaction.</p>
        <form onSubmit={search} className="space-y-3">
          <textarea aria-label="SMS, utilisateur ou référence" rows={3} value={text} onChange={(e) => { setText(e.target.value); setResult(undefined); }} className={`${input} h-auto py-2`} />
          <Btn type="submit" variant="primary" size="md" className="w-full"><Search className="h-4 w-4" /> Lancer la recherche</Btn>
        </form>
        {result === null && <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-600">Aucun ticket trouvé.</p>}
        {result && (
          <dl className="mt-3 grid grid-cols-2 gap-2 rounded border border-[#dee2e6] p-3 text-sm">
            {([
              ["Ticket", result.code], ["Profil", result.profile], ["Prix", `${result.price.toLocaleString("fr-FR")} ${currency}`],
              ["Consommé", result.consumed], ["Reste", result.remaining], ["Routeur", result.router], ["Vendu par", result.seller],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k}><dt className="text-xs text-[#6c757d]">{k}</dt><dd className="font-bold text-[#212529]">{v}</dd></div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
