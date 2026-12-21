"use client";

// Recharger le compte Wi-Fi d'un client à partir de son numéro.

import { useState } from "react";
import { BatteryCharging } from "lucide-react";
import { useStored } from "@/components/console/ui";
import { RechargeList } from "@/components/captive/recharge-list";
import { useCaptive } from "@/hooks/use-captive";
import { useReseller } from "@/components/reseller/reseller-context";
import { DEMO_PLANS, PLANS_KEY, balanceText, gbText, planDetail, type Plan } from "@/lib/captive-data";
import { RESELLER, formatCdf, netCost } from "@/lib/reseller-data";

export default function RechargerPage() {
  const { sell, available, refund } = useReseller();
  const { clients, recharges, now, recharge: addRecharge, withdraw } = useCaptive();
  const [plans] = useStored<Plan[]>(PLANS_KEY, DEMO_PLANS);
  const [recent, setRecent] = useStored<string[]>("fluxion-reseller-recent", ["0990000001"]);
  const [phone, setPhone] = useState("");
  const [planId, setPlanId] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const digits = phone.replace(/\D/g, "");
  const client = clients.find((c) => c.phone === digits);
  const plan = plans.find((p) => p.id === planId);

  function recharge(e: React.FormEvent) {
    e.preventDefault();
    if (!client) return setNote({ ok: false, text: "Aucun compte à ce numéro : le client doit d'abord créer son compte sur la page du Wi-Fi." });
    if (!plan) return setNote({ ok: false, text: "Choisissez un forfait." });
    const res = sell({ id: plan.id, name: plan.name, price: plan.price, validity: planDetail(plan), quota: plan.gb ? gbText(plan.gb) : "Illimité" });
    if (!res.ok) return setNote({ ok: false, text: res.error });
    addRecharge(client, plan, "reseller", netCost(plan.price, RESELLER.commissionRate));
    setRecent([client.phone, ...recent.filter((p) => p !== client.phone)].slice(0, 4));
    setNote({ ok: true, text: `${client.name} rechargé : ${plan.name}. Il peut se connecter aussitôt.` });
    setPlanId("");
  }

  function takeBack(id: string) {
    const res = withdraw(id);
    if (!res.ok) return setNote({ ok: false, text: res.error });
    refund(res.recharge.cost, `Recharge retirée : ${res.recharge.clientName}`);
    setNote({ ok: true, text: `Recharge retirée : ${res.recharge.planName} de ${res.recharge.clientName}. ${formatCdf(res.recharge.cost)} sont déduits de votre dette.` });
  }

  return (
    <div className="space-y-6">
    <form onSubmit={recharge} className="space-y-4">
      <div>
        <h2 className="flex items-start gap-2 text-xl font-bold leading-tight text-[#0B1E4D]"><BatteryCharging className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> Recharger le compte d&apos;un client</h2>
        <label className="mt-3 block text-sm font-semibold">
          Numéro de téléphone du client (celui de son compte Wi-Fi)
          <input type="tel" inputMode="numeric" value={phone} onChange={(e) => { setPhone(e.target.value); setNote(null); }} placeholder="0990000001" className="mt-1 h-12 w-full rounded-xl border border-[#D1D5DB] bg-white px-4 text-base font-bold focus:border-[#2B7FFF] focus:outline-none" />
        </label>
        {client && <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><b>{client.name}</b> · il reste {balanceText(client)}</p>}
        {recent.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#6B7280]">
            Clients récents :
            {recent.map((p) => <button key={p} type="button" onClick={() => { setPhone(p); setNote(null); }} className="rounded-full bg-slate-200 px-3 py-1 font-mono text-xs font-bold text-slate-700">{p}</button>)}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {plans.filter((p) => p.shown).map((p) => (
          <button key={p.id} type="button" aria-pressed={planId === p.id} onClick={() => setPlanId(p.id)} className={`rounded-2xl border-2 bg-white p-3 text-center ${planId === p.id ? "border-[#F4C430] bg-amber-50" : "border-[#E5E7EB]"}`}>
            <span className="block text-sm font-bold text-[#23408E]">{p.name}</span>
            <span className="block text-base font-extrabold text-emerald-600">{formatCdf(p.price)}</span>
            <span className="block text-[11px] text-[#6B7280]">{planDetail(p)}</span>
          </button>
        ))}
      </div>

      {plan && <p className="text-xs text-[#6B7280]">À reverser au fournisseur : {formatCdf(netCost(plan.price, RESELLER.commissionRate))} · disponible : {formatCdf(available)}</p>}
      <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F4C430] text-sm font-extrabold text-[#1B1B45] hover:bg-[#E5B420]">
        <BatteryCharging className="h-4 w-4" /> Recharger le client
      </button>
      {note && <p role="status" className={`rounded-xl px-4 py-3 text-sm ${note.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{note.text}</p>}
    </form>

    <section className="space-y-2 rounded-2xl border border-[#E5E7EB] bg-white p-4">
      <h3 className="text-base font-bold text-[#0B1E4D]">Recharges des dernières 24 h</h3>
      <RechargeList recharges={recharges.filter((r) => r.by === "reseller")} now={now} onWithdraw={takeBack} accent="bg-[#23408E]" />
    </section>
    </div>
  );
}
