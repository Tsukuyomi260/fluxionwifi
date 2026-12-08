"use client";

// Clients identifiés et connexions (outil « Mon compte »).

import { useState } from "react";
import { Download, RefreshCw, Search, X } from "lucide-react";
import { Btn, downloadCsv, input, tableClass, td, th } from "@/components/console/lte";
import { DEMO_SESSIONS, hm, size } from "@/lib/console-demo";

type Tab = "clients" | "tickets" | "mikhmon" | "journal";

const TABS: [Tab, string][] = [["clients", "Clients Identifiés"], ["tickets", "Tickets & Conso (RADIUS)"], ["mikhmon", "MikHmon VPN"], ["journal", "Journal RADIUS"]];

function rows(tab: Tab): string[][] {
  if (tab === "clients") return [["Nom", "Téléphone", "Email", "Ticket"], ["Client exemple B", "+243 000 000 002", "client.b@exemple.com", DEMO_SESSIONS[0]?.code ?? "—"]];
  if (tab === "tickets") return [["Ticket", "Profil", "Temps consommé", "Données"], ...DEMO_SESSIONS.map((s) => [s.code, s.profile, hm(s.usedMin), size(s.usedMb)])];
  if (tab === "journal") return [["Ticket", "Adresse IP", "MAC", "Routeur"], ...DEMO_SESSIONS.map((s) => [s.code, s.ip, s.mac, s.router])];
  return [["Routeur", "Utilisateur", "Profil", "État"]];
}

export function IdentifiedClientsModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("clients");
  const [q, setQ] = useState("");
  const [spin, setSpin] = useState(false);
  const [head, ...body] = rows(tab);
  const shown = body.filter((r) => r.join(" ").toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-3" role="dialog" aria-modal="true" aria-label="Clients Identifiés et Connexions">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded bg-white">
        <div className="flex items-center justify-between border-b border-[#dee2e6] px-4 py-3">
          <h2 className="text-base font-bold text-[#212529]">Clients Identifiés &amp; Connexions</h2>
          <button type="button" aria-label="Fermer" onClick={onClose} className="text-[#6c757d]"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3 overflow-y-auto p-4">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6c757d]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher par nom, N° d'identité, téléphone, email ou ticket…" className={`${input} pl-9`} />
            </label>
            <Btn size="md" aria-label="Actualiser" title="Actualiser" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700); }}><RefreshCw className={`h-4 w-4 ${spin ? "animate-spin" : ""}`} /></Btn>
          </div>
          <div className="flex flex-wrap gap-2">
            {TABS.map(([key, label]) => <Btn key={key} variant={tab === key ? "primary" : "light"} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</Btn>)}
          </div>
          <div className="overflow-x-auto">
            <table className={tableClass}>
              <thead><tr>{head.map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody>
                {shown.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={td}>{c}</td>)}</tr>)}
                {shown.length === 0 && <tr><td colSpan={head.length} className="py-6 text-center text-[#6c757d]">Aucune donnée.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#dee2e6] px-4 py-3">
          <Btn variant="success" onClick={() => downloadCsv(`clients-${tab}.csv`, [head, ...shown])}><Download className="h-3.5 w-3.5" /> Exporter CSV</Btn>
          <Btn variant="secondary" onClick={onClose}>Fermer</Btn>
        </div>
      </div>
    </div>
  );
}
