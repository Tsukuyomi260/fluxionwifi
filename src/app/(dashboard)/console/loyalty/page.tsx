"use client";

import { useState } from "react";
import { Check, Gift, Info, Plus, Save, Trash2 } from "lucide-react";
import { Btn, Card, PageTitle, Switch, hint, inputSm } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";
import { useCurrency } from "@/hooks/use-currency";

interface Tier { spend: number; max: number }

export default function ConsoleLoyaltyPage() {
  const { currency } = useCurrency();
  const [on, setOn] = useStored("fluxion-loyalty-on", false);
  const [stored, store] = useStored<Tier[]>("fluxion-loyalty-tiers-v2", [{ spend: 35000, max: 3000 }, { spend: 45000, max: 3500 }]);
  const [edited, setEdited] = useState<Tier[] | null>(null);
  const [saved, setSaved] = useState(false);
  const tiers = edited ?? stored;
  const edit = (i: number, patch: Partial<Tier>) => setEdited(tiers.map((t, j) => (j === i ? { ...t, ...patch } : t)));

  function save() {
    store(tiers);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div>
      <PageTitle>Programme de fidélité</PageTitle>
      <Card outline="#007bff" title={<><Gift className="h-4 w-4" /> Programme de fidélité</>}>
        <Switch checked={on} onChange={setOn} label={<span className="text-xs">Activer le Bonus fidélité client</span>} />
        <p className={`${hint} mb-2`}>Chaque palier : le <b>montant cumulé</b> d&apos;achats (en {currency}) à atteindre, et la <b>valeur maximale</b> du ticket offert.</p>
        <div className="space-y-1.5">
          {tiers.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input type="number" min={0} aria-label="Montant cumulé" className={inputSm} value={t.spend} onChange={(e) => edit(i, { spend: Number(e.target.value) })} />
              <input type="number" min={0} aria-label="Valeur maximale" className={inputSm} value={t.max} onChange={(e) => edit(i, { max: Number(e.target.value) })} />
              <Btn variant="o-danger" title="Retirer ce palier" aria-label="Retirer ce palier" onClick={() => setEdited(tiers.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5" /></Btn>
            </div>
          ))}
        </div>
        <Btn variant="o-primary" className="mt-2" onClick={() => setEdited([...tiers, { spend: 0, max: 0 }])}><Plus className="h-3.5 w-3.5" /> Ajouter un palier</Btn>
        <div className="mt-3"><Btn variant="primary" onClick={save}>{saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />} Enregistrer</Btn></div>
        <p className={`${hint} mt-3 flex gap-1.5`}><Info className="h-3.5 w-3.5 shrink-0" /> <span>La section fidélité s&apos;affiche sur le portail si elle est aussi active dans <b>Intégration</b> (tableau de bord). Le portail du routeur doit être <b>republié</b> pour en tenir compte : la console vous le rappelle.</span></p>
      </Card>
    </div>
  );
}
