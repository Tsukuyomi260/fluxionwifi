"use client";

import { AGGREGATORS, DEFAULT_AGGREGATOR } from "@/lib/payments";
import { useState } from "react";
import { Search, Ticket, X } from "lucide-react";
import { SUPPORT_WHATSAPP } from "@/lib/support";

export interface ServiceRequest {
  id: string;
  title: string;
  category: string;
  email: string;
  at: string;
  priority: string;
}

export const REQUESTS_KEY = "fluxion-service-requests";

function read(): ServiceRequest[] {
  try {
    return JSON.parse(localStorage.getItem(REQUESTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addRequest(r: Omit<ServiceRequest, "id" | "at">): ServiceRequest {
  const full = { ...r, id: `TK${Date.now().toString(36).toUpperCase()}`, at: new Date().toLocaleDateString("fr-FR") };
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify([full, ...read()]));
  } catch {
    /* stockage indisponible */
  }
  return full;
}

export function MyRequestsButton({ label = "Mes tickets" }: { label?: string } = {}) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<ServiceRequest[]>([]);
  const [num, setNum] = useState("");
  const [mail, setMail] = useState("");
  const [found, setFound] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);
  const [provider, setProvider] = useState(DEFAULT_AGGREGATOR);
  const [reference, setReference] = useState("");

  function search(e: React.FormEvent) {
    e.preventDefault();
    const r = read().find((x) => x.id === num.trim().toUpperCase() && x.email.toLowerCase() === mail.trim().toLowerCase());
    setFound(r ? `${r.id} : ${r.title} — en attente de prise en charge.` : "Aucune demande ne correspond à ce numéro et cet e-mail.");
  }

  const field = "w-full rounded-xl border border-[#334155] bg-[#0F172A] px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none";

  return (
    <>
      <button type="button" onClick={() => { setList(read()); setOpen(true); }} className="inline-flex items-center gap-2 rounded-lg border border-[#334155] bg-[#1E293B] px-4 py-2 text-sm font-medium text-white hover:bg-[#334155]">
        <Ticket className="h-4 w-4" /> {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[86vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#334155] bg-[#111827] p-5 text-white" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-amber-400">Mes tickets</h3>
              <button type="button" aria-label="Fermer" onClick={() => setOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            {list.length === 0 && <p className="text-sm text-slate-500">Aucune demande envoyée depuis cet appareil.</p>}
            <ul className="space-y-2">
              {list.map((r) => (
                <li key={r.id} className="rounded-xl border-l-4 border-amber-400 bg-[#1E293B] p-3">
                  <p className="font-mono text-xs text-amber-300">{r.id}</p>
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="text-xs text-slate-400">{r.category} · {r.priority} · {r.at}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={search} className="mt-4 space-y-2 border-t border-[#334155] pt-4">
              <p className="flex items-center gap-2 text-sm font-bold"><Search className="h-4 w-4 text-amber-400" /> Retrouver un ticket</p>
              <input value={num} onChange={(e) => setNum(e.target.value)} placeholder="Numéro : TK…" className={field} />
              <input type="email" value={mail} onChange={(e) => setMail(e.target.value)} placeholder="E-mail utilisé" className={field} />
              <button className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold">Retrouver</button>
              {found && <p className="text-xs text-slate-300">{found}</p>}
            </form>
            <button type="button" onClick={() => setPaid(!paid)} className="mt-3 text-xs text-amber-300 underline">J&apos;ai payé mais ma demande ne s&apos;est pas ouverte</button>
            {paid && (
              <div className="mt-2 space-y-2">
                <select aria-label="Agrégateur utilisé" value={provider} onChange={(e) => setProvider(e.target.value)} className={field}>
                  {AGGREGATORS.map((a) => <option key={a.name}>{a.name}</option>)}
                </select>
                <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Référence du paiement" className={field} />
                <a
                  href={`${SUPPORT_WHATSAPP}?text=${encodeURIComponent(`Paiement ${provider} sans demande ouverte. Référence : ${reference}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-xl border border-amber-500 py-2.5 text-center text-sm font-bold text-amber-300"
                >
                  Envoyer au support
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
