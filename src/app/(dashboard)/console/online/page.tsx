"use client";

import { useState } from "react";
import { Copy, Download, LogOut, Share2, X } from "lucide-react";
import { Card, Title, btn, field } from "@/components/console/ui";

interface Session {
  code: string; password: string; profile: string; router: string; ip: string; mac: string;
  minutes: number; leftMinutes: number; usedMb: number; sale: string; seller: string;
}

// Sessions d'exemple, remplacées par la comptabilité RADIUS au back-end.
const DEMO: Session[] = [
  { code: "VKNE", password: "6002", profile: "Illimité-Promotion-1D", router: "Site Gombe", ip: "10.0.0.8", mac: "3E:F6:CD:90:7D:FC", minutes: 276, leftMinutes: 1164, usedMb: 667, sale: "24/11 19:11", seller: "Vendeur 1" },
  { code: "RNELK", password: "4471", profile: "20GB-30D", router: "Site Limete", ip: "10.0.0.66", mac: "E2:C6:6D:14:1A:02", minutes: 6180, leftMinutes: 37080, usedMb: 11200, sale: "20/11 09:02", seller: "Vendeur 2" },
  { code: "CBUF", password: "1930", profile: "Illimité-Promotion-1D", router: "Site Gombe", ip: "10.0.0.5", mac: "E6:27:36:22:4B:11", minutes: 468, leftMinutes: 45, usedMb: 2800, sale: "24/11 15:30", seller: "Vendeur 1" },
  { code: "ZMPTW", password: "8812", profile: "20GB-30D", router: "Site Limete", ip: "10.0.0.53", mac: "C6:3D:12:4E:19:7A", minutes: 4820, leftMinutes: 38400, usedMb: 1800, sale: "21/11 18:44", seller: "En ligne" },
];

const hm = (m: number) => (m >= 1440 ? `${Math.floor(m / 1440)}j ${Math.floor((m % 1440) / 60)}h` : `${Math.floor(m / 60)}h ${m % 60}m`);
const size = (mb: number) => (mb >= 1000 ? `${(mb / 1000).toFixed(1)} Go` : `${mb} Mo`);

export default function OnlineTicketsPage() {
  const [sessions, setSessions] = useState(DEMO);
  const [q, setQ] = useState("");
  const [profile, setProfile] = useState("all");
  const [state, setState] = useState("all");
  const [sort, setSort] = useState("long");
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<Session | null>(null);

  const soon = (s: Session) => s.leftMinutes < 60;
  const shown = sessions
    .filter((s) => `${s.code} ${s.ip} ${s.mac}`.toLowerCase().includes(q.toLowerCase()))
    .filter((s) => profile === "all" || s.profile === profile)
    .filter((s) => state === "all" || (state === "soon" ? soon(s) : state === "out" ? s.leftMinutes <= 0 : false))
    .sort((a, b) => (sort === "long" ? b.minutes - a.minutes : a.leftMinutes - b.leftMinutes));

  function disconnect(codes: string[]) {
    if (!confirm(`Déconnecter ${codes.length} session(s) ? Le ticket reste valable.`)) return;
    setSessions((l) => l.filter((s) => !codes.includes(s.code)));
    setSelected([]);
  }

  function exportCsv() {
    const rows = [["Ticket", "Profil", "Routeur", "IP", "MAC", "Connecté", "Reste"], ...shown.map((s) => [s.code, s.profile, s.router, s.ip, s.mac, hm(s.minutes), hm(s.leftMinutes)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.join(";")).join("\n")], { type: "text/csv" }));
    a.download = "tickets-en-ligne.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const stats = [
    ["Sessions en ligne", sessions.length], ["Tickets distincts", new Set(sessions.map((s) => s.code)).size], ["Appareils", new Set(sessions.map((s) => s.mac)).size],
    ["Tickets sur plusieurs appareils", 0], ["Bientôt finis", sessions.filter(soon).length], ["Épuisés encore connectés", sessions.filter((s) => s.leftMinutes <= 0).length],
    ["Consommés pendant ces sessions", size(sessions.reduce((n, s) => n + s.usedMb, 0))],
  ];

  return (
    <div className="space-y-5">
      <Title>Tickets en ligne</Title>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([label, v]) => (
          <div key={label} className="rounded-xl border border-[#E5E7EB] bg-white p-4">
            <p className="text-xl font-bold text-[#1A1D26]">{v}</p>
            <p className="text-xs text-[#6B7280]">{label}</p>
          </div>
        ))}
      </div>
      <Card title="Tickets connectés en ce moment">
        <div className="grid gap-2 md:grid-cols-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Code, IP ou MAC…" className={field} />
          <select value={profile} onChange={(e) => setProfile(e.target.value)} className={field}>
            <option value="all">Tous les profils</option>
            {[...new Set(DEMO.map((s) => s.profile))].map((p) => <option key={p}>{p}</option>)}
          </select>
          <select value={state} onChange={(e) => setState(e.target.value)} className={field}>
            <option value="all">Toutes les sessions</option>
            <option value="multi">Tickets sur plusieurs appareils</option>
            <option value="soon">Bientôt finis (moins d&apos;1 h)</option>
            <option value="out">Épuisés encore connectés</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={field}>
            <option value="long">Connectés depuis le plus longtemps</option>
            <option value="end">Bientôt terminés d&apos;abord</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={exportCsv} className={`${btn} border border-[#D1D5DB] text-[#374151]`}><Download className="h-4 w-4" /> CSV</button>
          <button disabled={!selected.length} onClick={() => disconnect(selected)} className={`${btn} border border-amber-400 text-amber-700`}><LogOut className="h-4 w-4" /> Déconnecter la sélection</button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead><tr className="border-b border-[#E5E7EB] text-[#6B7280]">{["", "Ticket", "Profil", "Routeur", "Appareil", "Connecté depuis", "Reste", ""].map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr></thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.code} className="border-b border-[#F1F3F7]">
                  <td className="p-2"><input type="checkbox" aria-label={`Sélectionner ${s.code}`} checked={selected.includes(s.code)} onChange={(e) => setSelected((l) => (e.target.checked ? [...l, s.code] : l.filter((c) => c !== s.code)))} /></td>
                  <td className="p-2"><button onClick={() => setOpen(s)} className="font-mono font-bold text-emerald-600 underline">{s.code}</button></td>
                  <td className="p-2">{s.profile}</td>
                  <td className="p-2">{s.router}</td>
                  <td className="p-2 text-xs">{s.ip}<span className="block text-[#9CA3AF]">{s.mac}</span></td>
                  <td className="p-2">{hm(s.minutes)}</td>
                  <td className="p-2">{hm(s.leftMinutes)} {soon(s) && <span className="ml-1 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold">bientôt fini</span>}</td>
                  <td className="p-2"><button aria-label="Déconnecter" onClick={() => disconnect([s.code])} className="rounded bg-amber-400 p-1.5"><LogOut className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-[#9CA3AF]">Aucune session.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(null)}>
          <div className="max-h-[86vh] w-full max-w-md overflow-y-auto rounded-xl bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between bg-emerald-600 px-5 py-3 text-white">
              <div><p className="text-[10px] uppercase tracking-wide opacity-80">Journal du ticket</p><p className="font-mono text-lg font-bold">{open.code}</p></div>
              <button aria-label="Fermer" onClick={() => setOpen(null)}><X className="h-5 w-5" /></button>
            </div>
            <dl className="divide-y divide-[#F1F3F7] px-5 text-sm">
              {[["Profil", open.profile], ["Mot de passe", open.password], ["Vente", open.sale], ["Vendeur", open.seller], ["Temps consommé", hm(open.minutes)], ["Données", size(open.usedMb)], ["Adresse IP", open.ip], ["MAC", open.mac]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-[#6B7280]">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
            <div className="flex gap-2 p-4">
              <button onClick={() => navigator.clipboard.writeText(`${open.code} / ${open.password}`)} className={`${btn} border border-[#D1D5DB]`}><Copy className="h-4 w-4" /> Copier</button>
              <a target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Ticket WiFi : ${open.code} / ${open.password}`)}`} className={`${btn} bg-emerald-600 text-white`}><Share2 className="h-4 w-4" /> WhatsApp</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
