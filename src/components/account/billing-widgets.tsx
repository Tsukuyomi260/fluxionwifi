"use client";

import { ReceiptPopup, RecoverPayment } from "@/components/billing/payment-popups";
import { useState } from "react";
import { ArrowLeftRight, CalendarPlus, Download, Printer } from "lucide-react";
import { downloadCsv } from "@/components/console/lte";

// Chiffres d'exemple, remplacés par les droits et les paiements réels au back-end.
const RIGHTS = [
  { name: "Espaces interopérabilité", detail: "1 espace inclus + 1 pack acheté", used: 2, total: 3, unit: "routeurs enregistrés" },
  { name: "Espaces VPN", detail: "3 routeurs + 1 poste de travail", used: 3, total: 4, unit: "appareils pilotés" },
  { name: "Espaces antennes", detail: "2 offerts", used: 2, total: 2, unit: "antennes déclarées" },
  { name: "Portails captifs", detail: "3 gratuits toujours disponibles", used: 1, total: 21, unit: "modèles premium acquis" },
];

const PACKS = [
  { service: "Formule Pro", content: "Abonnement mensuel", bought: "15/10/2026", expires: "15/01/2027", paid: 15000, expired: false },
  { service: "Espace VPN", content: "3 routeurs + 1 poste", bought: "15/10/2026", expires: "15/01/2027", paid: 500, expired: false },
  { service: "Portail Premium", content: "Modèle Business", bought: "05/10/2026", expires: "À vie", paid: 1000, expired: false },
  { service: "Espace interopérabilité", content: "1 pack", bought: "01/08/2026", expires: "01/09/2026", paid: 5054, expired: true },
];

const PAYMENTS = [
  { date: "15/10/2026", service: "Abonnement", detail: "Formule Pro, mensuel", amount: 15000, method: "Solde interne", state: "Réglé" },
  { date: "15/10/2026", service: "Espace VPN", detail: "3 routeurs + 1 poste", amount: 500, method: "Solde interne", state: "Réglé" },
  { date: "05/10/2026", service: "Abonnement", detail: "Portail Premium", amount: 1000, method: "Mobile Money", state: "Réglé" },
  { date: "15/09/2026", service: "Abonnement", detail: "Formule Pro, mensuel", amount: 15000, method: "Mobile Money", state: "Réglé" },
  { date: "01/08/2026", service: "Espace interopérabilité", detail: "1 pack", amount: 5054, method: "Mobile Money", state: "Réglé" },
];

const light = "inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-semibold text-[#374151] hover:bg-[#F5F7FA]";
const th = "px-3 py-2 text-left text-xs font-semibold text-[#6B7280]";
const td = "px-3 py-2.5 text-[13px] text-[#1A1D26]";

export function RightsPanel({ format, onAdd }: { format: (n: number) => string; onAdd: () => void }) {
  const [showExpired, setShowExpired] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const packs = PACKS.filter((p) => showExpired || !p.expired);
  const soon = (what: string) => setNote(`${what} : disponible avec le back-end de paiement.`);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" aria-pressed={showExpired} onClick={() => setShowExpired(!showExpired)} className={light}>{showExpired ? "Masquer les expirés" : "Voir les expirés"}</button>
        <button type="button" onClick={() => soon("Conversion de pack")} className={light}><ArrowLeftRight className="h-3.5 w-3.5" /> Convertir</button>
      </div>
      {note && <p className="rounded-lg bg-[#EBF2FF] px-4 py-2.5 text-sm text-[#1A6BE6]">{note}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {RIGHTS.map((r) => (
          <div key={r.name} className="rounded-xl border border-[#E8ECF1] bg-white p-4">
            <p className="font-semibold text-[#1A1D26]">{r.name}</p>
            <p className="text-xs text-[#6B7280]">{r.detail}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F1F3F7]">
              <div className={`h-full ${r.used >= r.total ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, (r.used / r.total) * 100)}%` }} />
            </div>
            <p className="mt-1 flex justify-between text-xs text-[#6B7280]"><span>{r.unit}</span><b className="text-[#1A1D26]">{r.used} / {r.total}</b></p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={onAdd} className={light}><CalendarPlus className="h-3.5 w-3.5" /> Prolonger</button>
              <button type="button" onClick={() => soon(`Conversion : ${r.name}`)} className={light} aria-label={`Convertir ${r.name}`} title="Convertir"><ArrowLeftRight className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E8ECF1] bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-[#1A1D26]">Détail des packs et déblocages</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-[#E8ECF1]">{["Service", "Contenu", "Acheté le", "Expire le", "Payé", "État", "Action"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#F1F3F7]">
              {packs.map((p) => (
                <tr key={p.service + p.bought}>
                  <td className={`${td} font-medium`}>{p.service}</td>
                  <td className={td}>{p.content}</td>
                  <td className={td}>{p.bought}</td>
                  <td className={td}>{p.expires}</td>
                  <td className={td}>{format(p.paid)}</td>
                  <td className={td}><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.expired ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"}`}>{p.expired ? "Expiré" : "Actif"}</span></td>
                  <td className={td}><button type="button" onClick={onAdd} className={light}>Prolonger</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function HistoryPanel({ format }: { format: (n: number) => string }) {
  const [service, setService] = useState("");
  const [method, setMethod] = useState("");
  const [recover, setRecover] = useState(false);
  const [receipt, setReceipt] = useState<(typeof PAYMENTS)[number] | null>(null);
  const rows = PAYMENTS.filter((p) => (!service || p.service === service) && (!method || p.method === method));
  const sum = (list: typeof rows) => list.reduce((s, p) => s + p.amount, 0);
  const tiles = [
    ["Total réglé (tous moyens)", format(sum(rows)), "bg-[#17307A]"],
    ["Réglé avec le solde", format(sum(rows.filter((p) => p.method === "Solde interne"))), "bg-emerald-500"],
    ["Réglé par Mobile Money", format(sum(rows.filter((p) => p.method === "Mobile Money"))), "bg-cyan-600"],
    ["Opérations enregistrées", String(rows.length), "bg-amber-500"],
  ];
  const select = "h-9 rounded-lg border border-[#D1D5DB] bg-white px-2 text-[13px] text-[#374151]";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(([label, value, bg]) => (
          <div key={label} className={`rounded-xl p-4 text-center text-white ${bg}`}>
            <p className="text-xl font-bold">{value}</p>
            <p className="text-xs opacity-90">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Service" value={service} onChange={(e) => setService(e.target.value)} className={select}>
          <option value="">Tous les services</option>
          {["Abonnement", "Crédits d'assistance", "Espace VPN", "Espace interopérabilité"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Moyen de paiement" value={method} onChange={(e) => setMethod(e.target.value)} className={select}>
          <option value="">Tous les moyens</option>
          <option>Solde interne</option>
          <option>Mobile Money</option>
        </select>
        <button type="button" onClick={() => downloadCsv("facturation.csv", [["Date", "Service", "Détail", "Montant", "Moyen", "État"], ...rows.map((p) => [p.date, p.service, p.detail, p.amount, p.method, p.state])])} className={`${light} ml-auto`}><Download className="h-3.5 w-3.5" /> Exporter</button>
        <button type="button" onClick={() => window.print()} className={light}><Printer className="h-3.5 w-3.5" /> Reçus</button>
        <button type="button" onClick={() => setRecover(true)} className={light}>Retrouver un paiement</button>
      </div>
      {recover && <RecoverPayment onClose={() => setRecover(false)} />}
      {receipt && <ReceiptPopup onClose={() => setReceipt(null)} lines={[["Date", receipt.date], ["Service", receipt.service], ["Détail", receipt.detail], ["Montant", format(receipt.amount)], ["Moyen", receipt.method], ["État", receipt.state]]} />}

      <div className="overflow-x-auto rounded-xl border border-[#E8ECF1] bg-white">
        <table className="w-full">
          <thead><tr className="border-b border-[#E8ECF1]">{["Date", "Service", "Détail", "Montant", "Moyen", "État"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#F1F3F7]">
            {rows.length === 0 ? (
              <tr><td colSpan={6} className="px-3 py-8 text-center text-sm text-[#9CA3AF]">Aucune opération pour ces filtres.</td></tr>
            ) : rows.map((p) => (
              <tr key={p.date + p.detail} onClick={() => setReceipt(p)} title="Voir le reçu" className="cursor-pointer hover:bg-[#F9FAFB]">
                <td className={td}>{p.date}</td>
                <td className={`${td} font-medium`}>{p.service}</td>
                <td className={td}>{p.detail}</td>
                <td className={td}>{format(p.amount)}</td>
                <td className={td}>{p.method}</td>
                <td className={td}><span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">{p.state}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
