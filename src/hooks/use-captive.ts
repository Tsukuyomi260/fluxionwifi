"use client";

// Comptes clients du portail et leurs recharges (démonstration, conservés dans le navigateur).

import { useEffect, useState } from "react";
import { useStored } from "@/components/console/ui";
import {
  CLIENTS_KEY, DEMO_CLIENTS, RECHARGES_KEY, addPlan, withdrawBlock, withdrawPlan,
  type CaptiveClient, type Plan, type Recharge,
} from "@/lib/captive-data";

export function useCaptive() {
  const [clients, setClients] = useStored<CaptiveClient[]>(CLIENTS_KEY, DEMO_CLIENTS);
  const [recharges, setRecharges] = useStored<Recharge[]>(RECHARGES_KEY, []);
  const [now, setNow] = useState(0);
  // Horloge posée après l'affichage (le rendu serveur ne connaît pas l'heure), rafraîchie chaque minute.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 60_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);

  function recharge(client: CaptiveClient, plan: Plan, by: Recharge["by"], cost: number) {
    setClients(clients.map((c) => (c.id === client.id ? addPlan(c, plan) : c)));
    const at = new Date().toISOString();
    setRecharges([{ id: `r${Date.parse(at)}-${client.id}`, clientId: client.id, clientName: client.name, planName: plan.name, gb: plan.gb, price: plan.price, cost, by, at }, ...recharges]);
  }

  function withdraw(id: string): { ok: true; recharge: Recharge } | { ok: false; error: string } {
    const r = recharges.find((x) => x.id === id);
    if (!r) return { ok: false, error: "Recharge introuvable." };
    const c = clients.find((x) => x.id === r.clientId);
    const t = Date.now();
    const block = withdrawBlock(c, r, t);
    if (block || !c) return { ok: false, error: block ?? "Compte introuvable." };
    setClients(clients.map((x) => (x.id === c.id ? withdrawPlan(x, r) : x)));
    setRecharges(recharges.map((x) => (x.id === id ? { ...x, withdrawn: true } : x)));
    return { ok: true, recharge: r };
  }

  return { clients, setClients, recharges, now, recharge, withdraw };
}
