"use client";

import { useState } from "react";
import { LogOut, RefreshCw, Ticket, Trash2, Wifi, X } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { DEMO_SESSIONS, hm, size } from "@/lib/console-demo";

interface Row {
  id: string; user: string; password: string; profile: string; state: "en ligne" | "neuf" | "épuisé"; time: string; data: string;
  leftTime: string; leftValidity: string; seen: string; ticketId?: string;
}

const badge: Record<Row["state"], string> = {
  "en ligne": "bg-emerald-500 text-white",
  neuf: "bg-[#EEF0F3] text-[#374151]",
  "épuisé": "bg-red-500 text-white",
};

export default function SessionsPage() {
  const { tickets, profiles, deleteTickets } = useConsoleStore();
  const [online, setOnline] = useState(DEMO_SESSIONS.map((s) => s.code));
  const [removed, setRemoved] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [spin, setSpin] = useState(false);
  const [show, setShow] = useState<Row | null>(null);

  const rows: Row[] = [
    ...DEMO_SESSIONS.filter((s) => !removed.includes(s.code)).map<Row>((s) => {
      const live = online.includes(s.code);
      return {
        id: s.code, user: s.code, password: s.password, profile: s.profile, state: live ? "en ligne" : "neuf",
        time: `${hm(s.usedMin)} / ${s.durationLabel}`, data: s.quotaMb ? `${size(s.usedMb)} / ${size(s.quotaMb)}` : size(s.usedMb),
        leftTime: hm(s.leftMin), leftValidity: hm(s.validityLeftMin), seen: s.seen,
      };
    }),
    ...tickets.filter((t) => t.state !== "actif").map<Row>((t) => {
      const p = profiles.find((x) => x.id === t.profileId);
      const d = (p?.sessionDuration || "—").replace("d", "j");
      const quota = p?.quotaValue ? `${p.quotaValue.toFixed(1)} ${p.quotaUnit}` : "";
      const fresh = t.state === "neuf";
      return {
        id: t.id, ticketId: t.id, user: t.user, password: t.password, profile: p?.name ?? "—", state: fresh ? "neuf" : "épuisé",
        time: `${fresh ? "0" : d} / ${d}`, data: quota ? `${fresh ? "0" : quota} / ${quota}` : "0",
        leftTime: fresh ? d : "0", leftValidity: "—", seen: "—",
      };
    }).sort((a, b) => (a.state === b.state ? a.user.localeCompare(b.user) : a.state === "neuf" ? -1 : 1)),
  ].filter((r) => r.user.toLowerCase().includes(filter.trim().toLowerCase()));

  function remove(r: Row) {
    if (!confirm(`Supprimer le ticket ${r.user} ?`)) return;
    if (r.ticketId) deleteTickets([r.ticketId]);
    else setRemoved((l) => [...l, r.id]);
  }

  const act = "flex h-5 w-6 items-center justify-center rounded text-white";

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold text-[#1A1D26]">Sessions &amp; consommation</h1>
      <div className="rounded-md border border-[#E5E7EB] bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E7EB] px-3 py-2.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[#1A1D26]"><Wifi className="h-4 w-4" /> Sessions &amp; consommation (FreeRADIUS)</h2>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrer un code…" className="ml-auto h-8 w-40 rounded-md border border-[#D1D5DB] px-2.5 text-xs focus:border-[#2B7FFF] focus:outline-none" />
          <button aria-label="Actualiser" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700); }} className="rounded p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]"><RefreshCw className={`h-4 w-4 ${spin ? "animate-spin" : ""}`} /></button>
        </div>
        <FitWidth width={880}>
          <table className="w-full text-left text-xs text-[#374151]">
            <thead>
              <tr className="border-b-2 border-[#E5E7EB] text-[#1A1D26]">
                {["Utilisateur", "Profil", "État", "Temps", "Data", "Reste temps", "Reste validité", "Vu", "Actions"].map((h) => <th key={h} className="whitespace-nowrap px-2 py-1.5">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="whitespace-nowrap border-b border-[#EEF0F3] hover:bg-[#FAFBFC]">
                  <td className="px-2 py-1 font-mono font-bold text-[#1A1D26]">{r.user}</td>
                  <td className="px-2 py-1">{r.profile}</td>
                  <td className="px-2 py-1"><span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${badge[r.state]}`}>{r.state}</span></td>
                  <td className="px-2 py-1">{r.time}</td>
                  <td className="px-2 py-1">{r.data}</td>
                  <td className="px-2 py-1">{r.leftTime}</td>
                  <td className="px-2 py-1">{r.leftValidity}</td>
                  <td className="px-2 py-1">{r.seen}</td>
                  <td className="px-2 py-1">
                    <div className="flex gap-1">
                      <button aria-label="Voir le ticket" title="Voir le ticket" onClick={() => setShow(r)} className={`${act} bg-cyan-600`}><Ticket className="h-3 w-3" /></button>
                      {r.state === "en ligne" && <button aria-label="Déconnecter" title="Déconnecter" onClick={() => { if (confirm(`Déconnecter ${r.user} ?`)) setOnline((l) => l.filter((c) => c !== r.id)); }} className={`${act} bg-amber-400 !text-black`}><LogOut className="h-3 w-3" /></button>}
                      <button aria-label="Supprimer" title="Supprimer" onClick={() => remove(r)} className={`${act} bg-red-600`}><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-[#9CA3AF]">Aucun code ne correspond.</td></tr>}
            </tbody>
          </table>
        </FitWidth>
      </div>

      {show && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setShow(null)}>
          <div className="w-full max-w-xs overflow-hidden rounded-xl bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between bg-emerald-600 px-4 py-2.5 text-white"><b>Ticket</b><button aria-label="Fermer" onClick={() => setShow(null)}><X className="h-4 w-4" /></button></div>
            <div className="grid grid-cols-2 p-4 text-center">
              <div><p className="text-[10px] uppercase text-[#6B7280]">Utilisateur</p><p className="font-mono text-xl font-bold">{show.user}</p></div>
              <div><p className="text-[10px] uppercase text-[#6B7280]">Mot de passe</p><p className="font-mono text-xl font-bold">{show.password}</p></div>
              <p className="col-span-2 mt-2 text-xs text-[#6B7280]">{show.profile}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
