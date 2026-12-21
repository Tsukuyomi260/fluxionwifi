"use client";

// Recharges des dernières 24 h, avec le retrait possible pendant ce délai.

import { useState } from "react";
import { Undo2 } from "lucide-react";
import { withdrawLeft, withdrawable, type Recharge } from "@/lib/captive-data";

export function RechargeList({ recharges, now, onWithdraw, accent = "bg-slate-800" }: {
  recharges: Recharge[];
  now: number;
  onWithdraw: (id: string) => void;
  accent?: string;
}) {
  const [asking, setAsking] = useState<string | null>(null);
  const list = now ? recharges.filter((r) => withdrawable(r, now)) : [];
  if (list.length === 0) return <p className="text-sm text-slate-500">Aucune recharge à retirer : le retrait est possible pendant 24 h.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {list.map((r) => (
        <li key={r.id} className="flex flex-wrap items-center gap-2 py-2.5">
          <div className="mr-auto min-w-0">
            <p className="truncate text-sm font-bold">{r.clientName} · {r.planName}</p>
            <p className="text-xs text-slate-500">{r.price.toLocaleString("fr-FR")} FC · {r.by === "reseller" ? "par un revendeur" : "par le propriétaire"} · retrait possible encore {withdrawLeft(r, now)}</p>
          </div>
          {asking === r.id ? (
            <>
              <button type="button" onClick={() => { setAsking(null); onWithdraw(r.id); }} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white">Confirmer le retrait</button>
              <button type="button" onClick={() => setAsking(null)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600">Garder</button>
            </>
          ) : (
            <button type="button" onClick={() => setAsking(r.id)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white ${accent}`}><Undo2 className="h-3.5 w-3.5" /> Retirer</button>
          )}
        </li>
      ))}
    </ul>
  );
}
