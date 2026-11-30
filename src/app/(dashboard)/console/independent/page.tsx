"use client";

import { Star } from "lucide-react";
import { Card, Title, btn, useStored } from "@/components/console/ui";
import { DEMO_ROUTERS } from "@/lib/vpn-data";

type Stage = "main" | "observation" | "strict";
const LABEL: Record<Stage, string> = { main: "réseau principal", observation: "indépendant (observation)", strict: "indépendant (strict)" };

export default function IndependentRoutersPage() {
  const [stages, setStages] = useStored<Record<string, Stage>>("fluxion-independent-routers", {});
  const set = (id: string, s: Stage) => setStages({ ...stages, [id]: s });
  return (
    <div className="space-y-5">
      <Title>Routeurs indépendants</Title>
      <Card>
        <p className="text-sm leading-relaxed text-[#374151]"><b>Un routeur indépendant</b> a ses propres profils, ses tickets, son portail et ses revendeurs. Ses tickets ne fonctionnent que chez lui, et les tickets de vos autres routeurs n&apos;y fonctionnent plus (après la période d&apos;observation). Votre solde, vos ventes et votre abonnement restent communs.</p>
        <p className="mt-2 text-xs text-[#6B7280]">Étapes : préparation (profils, revendeurs, portail) → indépendant en observation (les tickets d&apos;ailleurs passent encore, comptés) → strict. Vous pouvez à tout moment le rattacher au réseau principal.</p>
      </Card>
      <Card title="Vos routeurs">
        <ul className="divide-y divide-[#F1F3F7]">
          {DEMO_ROUTERS.map((r) => {
            const s = stages[r.id] ?? "main";
            return (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div><p className="text-sm font-bold text-[#1A1D26]">{r.name}</p><p className="text-xs text-[#6B7280]">{LABEL[s]}</p></div>
                <div className="flex flex-wrap gap-2">
                  {s === "main" && <button onClick={() => set(r.id, "observation")} className={`${btn} border border-[#2B7FFF] text-[#2B7FFF]`}><Star className="h-4 w-4" /> Rendre indépendant</button>}
                  {s === "observation" && <button onClick={() => set(r.id, "strict")} className={`${btn} bg-amber-400 text-black`}>Passer en strict</button>}
                  {s !== "main" && <button onClick={() => set(r.id, "main")} className={`${btn} border border-[#D1D5DB] text-[#374151]`}>Rattacher au réseau principal</button>}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
