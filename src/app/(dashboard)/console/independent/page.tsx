"use client";

import { Router, Star } from "lucide-react";
import { Btn, Card, PageTitle } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";
import { DEMO_CONSOLE_ROUTERS } from "@/lib/console-demo";

type Stage = "main" | "observation" | "strict";
const LABEL: Record<Stage, string> = { main: "réseau principal", observation: "indépendant (observation)", strict: "indépendant (strict)" };

export default function IndependentRoutersPage() {
  const [stages, setStages] = useStored<Record<string, Stage>>("fluxion-independent-routers", {});
  const set = (id: string, s: Stage) => setStages({ ...stages, [id]: s });
  const attached = DEMO_CONSOLE_ROUTERS.filter((r) => (stages[r.id] ?? "main") === "main").length;

  return (
    <div className="space-y-3">
      <PageTitle>Routeurs indépendants</PageTitle>
      <Card>
        <p className="text-[13px] leading-relaxed"><b>Un routeur indépendant</b> a ses propres profils, ses tickets, son portail et ses revendeurs. Ses tickets ne fonctionnent que chez lui, et les tickets de vos autres routeurs n&apos;y fonctionnent plus (après la période d&apos;observation). Votre solde, vos ventes et votre abonnement restent communs.</p>
        <p className="mt-1 text-xs text-[#6c757d]">Étapes : <b>préparation</b> (créez ses profils, attribuez ses revendeurs, publiez son portail) → <b>indépendant</b> en <b>observation</b> (les tickets d&apos;ailleurs passent encore, comptés) → <b>strict</b>. Vous pouvez à tout moment le <b>rattacher au réseau principal</b>.</p>
      </Card>
      <Card title={<><Router className="h-4 w-4" /> Vos routeurs</>} bodyClass="px-4">
        <ul className="divide-y divide-[#dee2e6]">
          {DEMO_CONSOLE_ROUTERS.map((r) => {
            const s = stages[r.id] ?? "main";
            return (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <p className="text-[13px] font-bold sm:w-72">{r.name}</p>
                <p className="flex-1 text-xs text-[#6c757d]">{LABEL[s]}</p>
                <div className="flex flex-wrap gap-2">
                  {s === "main" && <Btn variant="o-primary" onClick={() => set(r.id, "observation")}><Star className="h-3.5 w-3.5" /> Rendre indépendant</Btn>}
                  {s === "observation" && <Btn variant="warning" onClick={() => set(r.id, "strict")}>Passer en strict</Btn>}
                  {s !== "main" && <Btn variant="o-secondary" onClick={() => set(r.id, "main")}>Rattacher au réseau principal</Btn>}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
      <details className="text-xs text-[#6c757d]">
        <summary className="cursor-pointer">Historique : {attached} routeur(s) rattaché(s) au réseau principal</summary>
        <ul className="mt-2 list-disc pl-5">{DEMO_CONSOLE_ROUTERS.filter((r) => (stages[r.id] ?? "main") === "main").map((r) => <li key={r.id}>{r.name} : réseau principal</li>)}</ul>
      </details>
    </div>
  );
}
