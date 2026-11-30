"use client";

import { Plus, Trash2 } from "lucide-react";
import { Card, Check, Title, btn, field, useStored } from "@/components/console/ui";

export default function ConsoleLoyaltyPage() {
  const [on, setOn] = useStored("fluxion-loyalty-on", false);
  const [tiers, setTiers] = useStored("fluxion-loyalty-tiers", [{ spend: 10000, reward: "1GB-24H" }]);
  const edit = (i: number, patch: Partial<{ spend: number; reward: string }>) => setTiers(tiers.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  return (
    <div className="space-y-5">
      <Title>Fidélité</Title>
      <Card title="Bonus fidélité client">
        <Check checked={on} onChange={setOn}>Activer le bonus fidélité et sa section sur le portail</Check>
        <div className="mt-4 space-y-2">
          {tiers.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_1.5fr_auto] items-center gap-2">
              <input type="number" min={0} aria-label="Montant cumulé" value={t.spend} onChange={(e) => edit(i, { spend: Number(e.target.value) })} className={field} />
              <input aria-label="Ticket offert" value={t.reward} onChange={(e) => edit(i, { reward: e.target.value })} placeholder="Ticket offert" className={field} />
              <button aria-label="Supprimer le palier" onClick={() => setTiers(tiers.filter((_, j) => j !== i))} className="rounded-lg border border-[#E5E7EB] p-2.5 text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <button onClick={() => setTiers([...tiers, { spend: 25000, reward: "" }])} className={`${btn} mt-3 border border-[#D1D5DB] text-[#374151]`}><Plus className="h-4 w-4" /> Ajouter un palier</button>
      </Card>
    </div>
  );
}
