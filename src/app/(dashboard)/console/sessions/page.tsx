"use client";

import { useState } from "react";
import { LogOut, RefreshCw, Ticket, Trash2, Wifi, X } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, inputSm, tableClass, td, th } from "@/components/console/lte";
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

  return (
    <div>
      <PageTitle>Sessions &amp; consommation</PageTitle>
      <Card
        title={<><Wifi className="h-4 w-4" /> Sessions &amp; consommation (FreeRADIUS)</>}
        tools={<>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrer un code…" className={`${inputSm} w-40`} />
          <Btn size="xs" aria-label="Actualiser" title="Actualiser" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700); }}><RefreshCw className={`h-3.5 w-3.5 ${spin ? "animate-spin" : ""}`} /></Btn>
        </>}
        bodyClass="p-0"
      >
        <FitWidth width={880}>
          <table className={tableClass}>
            <thead>
              <tr>
                {["Utilisateur", "Profil", "État", "Temps", "Data", "Reste temps", "Reste validité", "Vu", "Actions"].map((h) => <th key={h} className={`${th} whitespace-nowrap`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="whitespace-nowrap odd:bg-black/[.03] hover:bg-black/[.06]">
                  <td className={`${td} font-mono font-bold`}>{r.user}</td>
                  <td className={td}>{r.profile}</td>
                  <td className={td}><span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${badge[r.state]}`}>{r.state}</span></td>
                  <td className={td}>{r.time}</td>
                  <td className={td}>{r.data}</td>
                  <td className={td}>{r.leftTime}</td>
                  <td className={td}>{r.leftValidity}</td>
                  <td className={td}>{r.seen}</td>
                  <td className={td}>
                    <div className="flex gap-1">
                      <Btn variant="info" size="xs" aria-label="Voir le ticket" title="Voir le ticket" onClick={() => setShow(r)} ><Ticket className="h-3 w-3" /></Btn>
                      {r.state === "en ligne" && <Btn variant="warning" size="xs" aria-label="Déconnecter" title="Déconnecter" onClick={() => { if (confirm(`Déconnecter ${r.user} ?`)) setOnline((l) => l.filter((c) => c !== r.id)); }} ><LogOut className="h-3 w-3" /></Btn>}
                      <Btn variant="danger" size="xs" aria-label="Supprimer" title="Supprimer" onClick={() => remove(r)} ><Trash2 className="h-3 w-3" /></Btn>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={9} className="py-8 text-center text-[#9CA3AF]">Aucun code ne correspond.</td></tr>}
            </tbody>
          </table>
        </FitWidth>
      </Card>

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
