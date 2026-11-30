"use client";

import { Settings } from "lucide-react";
import { CodeSettingsForm } from "@/components/console/code-settings";
import { useCurrency } from "@/hooks/use-currency";
import { Card, Check, Title, field, useStored } from "@/components/console/ui";

const INSTRUCTIONS = [
  "Temps restant : tapez 2.2.2.2 (adresse universelle)", "Temps restant (recommandé)", "Suivre sa connexion", "Question courte",
  "Connexion + déconnexion", "Classique (sans la page de statut)", "Texte personnalisé…",
];

export default function TicketSettingsPage() {
  const { currency, country } = useCurrency();
  const [v, setV] = useStored("fluxion-voucher", { instruction: 1, status: "", custom: "", num: true, plan: true, help: true, seller: true, perLine: "3" });
  const set = (patch: Partial<typeof v>) => setV({ ...v, ...patch });
  const preview = v.instruction === 6 ? v.custom || "Votre texte" : `Connectez-vous au WiFi, saisissez le code. Temps restant : ${v.status || "192.168.88.1"}/status`;

  return (
    <div className="space-y-5">
      <Title>Configuration des tickets</Title>

      <Card title={<><Settings className="h-5 w-5 text-[#6B7280]" /> Voucher (ticket imprimé)</>}>
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-[#374151]">Instruction sur le ticket
            <select value={v.instruction} onChange={(e) => set({ instruction: Number(e.target.value) })} className={`${field} mt-1 font-normal`}>
              {INSTRUCTIONS.map((t, i) => <option key={t} value={i}>{t}</option>)}
            </select>
          </label>
          {v.instruction === 6 && <input value={v.custom} onChange={(e) => set({ custom: e.target.value })} placeholder="Votre texte" className={field} />}
          <label className="block text-sm font-semibold text-[#374151]">Page de statut (adresse du routeur)
            <input value={v.status} onChange={(e) => set({ status: e.target.value })} placeholder="192.168.88.1" className={`${field} mt-1 font-normal`} />
          </label>
          <p className="rounded-lg bg-[#F5F7FA] px-3 py-2 text-xs text-[#374151]"><b>Sur le ticket :</b> {preview}</p>
          <div className="flex flex-wrap gap-4">
            <Check checked={v.num} onChange={(x) => set({ num: x })}>N°</Check>
            <Check checked={v.plan} onChange={(x) => set({ plan: x })}>Forfait / prix</Check>
            <Check checked={v.help} onChange={(x) => set({ help: x })}>Instruction</Check>
            <Check checked={v.seller} onChange={(x) => set({ seller: x })}>Vendu par</Check>
          </div>
          <label className="block text-sm font-semibold text-[#374151]">Tickets par ligne
            <select value={v.perLine} onChange={(e) => set({ perLine: e.target.value })} className={`${field} mt-1 w-32 font-normal`}>{["2", "3", "4"].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
        </div>
      </Card>

      <Card title="Identifiants par défaut (création automatique)">
        <p className="mb-4 text-sm text-[#6B7280]">Définit à quoi ressemblent les identifiants générés : lettres, chiffres, longueur, code unique ou utilisateur + mot de passe. S&apos;applique à tous les prochains lots.</p>
        <CodeSettingsForm />
      </Card>

      <Card title="Devise des prix">
        <p className="text-sm text-[#374151]">Les prix des profils et des ventes sont exprimés en <b>{currency}</b> ({country.name}).</p>
        <p className="mt-1 text-xs text-[#6B7280]">La devise suit le pays choisi à l&apos;inscription. Elle se modifie depuis « Mon compte ».</p>
      </Card>
    </div>
  );
}
