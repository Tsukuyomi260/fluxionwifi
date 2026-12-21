"use client";

import { useMemo, useState } from "react";
import { Search, ShoppingCart, Printer } from "lucide-react";
import { useReseller } from "@/components/reseller/reseller-context";
import { TicketModal } from "@/components/reseller/ticket-modal";
import { Popup, popField, popLabel, popPrimary } from "@/components/ui/popup";
import { TICKET_STYLES, printTickets, type TicketStyle } from "@/lib/print-tickets";
import { RESELLER, RESELLER_PROFILES, formatCdf, netCost, type ResellerProfileItem, type Sale } from "@/lib/reseller-data";

export default function VendrePage() {
  const { sell, sellMany, available } = useReseller();
  const [query, setQuery] = useState("");
  const [sale, setSale] = useState<Sale | null>(null);
  const [error, setError] = useState<string | null>(null);

  const list = useMemo(
    () => RESELLER_PROFILES.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  const [printing, setPrinting] = useState<ResellerProfileItem | null>(null);
  const [count, setCount] = useState(8);
  const [style, setStyle] = useState<TicketStyle>("classique");

  function printMany(e: React.FormEvent) {
    e.preventDefault();
    if (!printing) return;
    const res = sellMany(printing, count);
    if (!res.ok) return setError(res.error);
    setError(null);
    printTickets(printing.name, printing.price, res.sales.map((s) => s.code), style);
    setPrinting(null);
  }

  function handleSell(p: ResellerProfileItem) {
    const res = sell(p);
    if (res.ok) {
      setError(null);
      setSale(res.sale);
    } else {
      setError(res.error);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0B1E4D]">Vente de tickets WiFi</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Choisissez un forfait. Votre commission de {RESELLER.commissionRate} % est déjà déduite de la dette ajoutée à votre crédit.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un forfait…"
          className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white pl-10 pr-4 text-sm focus:border-[#2B7FFF] focus:outline-none focus:ring-2 focus:ring-[#2B7FFF]/20"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <div className="divide-y divide-[#E5E7EB] rounded-2xl bg-white px-4">
        {list.map((p) => {
          const cost = netCost(p.price, RESELLER.commissionRate);
          return (
            <div key={p.id} className="py-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold">{p.name}</p>
                  <p className="text-xs text-[#6B7280]">{p.validity} · à reverser {formatCdf(cost)}</p>
                </div>
                <p className="shrink-0 text-base font-extrabold text-emerald-600">{formatCdf(p.price)}</p>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => handleSell(p)} disabled={available < cost} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-[#D1D5DB]">
                  <ShoppingCart className="h-4 w-4" /> Vendre
                </button>
                <button type="button" onClick={() => { setCount(8); setPrinting(p); }} disabled={available < cost} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#D1D5DB]">
                  <Printer className="h-4 w-4" /> Imprimer
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-[#6B7280]">« Vendre » : un ticket dont le code s&apos;affiche. « Imprimer » : plusieurs tickets d&apos;un coup, 4 par ligne.</p>

      {printing && (
        <Popup title={`Imprimer : ${printing.name}`} onClose={() => setPrinting(null)}>
          <form onSubmit={printMany} className="space-y-3">
            <label className={popLabel}>Nombre de tickets
              <input required type="number" min={1} max={40} value={count} onChange={(e) => setCount(Number(e.target.value))} className={`${popField} mt-1 font-normal`} />
            </label>
            <fieldset>
              <legend className={popLabel}>Style des tickets</legend>
              <div className="mt-1 grid grid-cols-3 gap-2">
                {TICKET_STYLES.map((t) => (
                  <button key={t.id} type="button" onClick={() => setStyle(t.id)} aria-pressed={style === t.id} title={t.desc} className={`rounded-lg border-2 px-2 py-2 text-xs font-bold ${style === t.id ? "border-[#2B7FFF] text-white" : "border-white/10 text-slate-300"}`}>{t.name}</button>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-400">{TICKET_STYLES.find((t) => t.id === style)?.desc}</p>
            </fieldset>
            <p className="text-xs text-slate-400">À reverser : {formatCdf(netCost(printing.price, RESELLER.commissionRate) * count)}</p>
            <button type="submit" className={`${popPrimary} w-full`}>Vendre et imprimer</button>
          </form>
        </Popup>
      )}

      {list.length === 0 && <p className="py-10 text-center text-sm text-[#6B7280]">Aucun forfait ne correspond.</p>}

      {sale && <TicketModal sale={sale} onClose={() => setSale(null)} />}
    </div>
  );
}
