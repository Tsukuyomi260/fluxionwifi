"use client";

import { RouterAntennas } from "@/components/vpn/antenna-popups";
import { useState } from "react";
import { Activity, Bot, Copy, FileCode2, Gauge, HeartPulse, List, Monitor, Radio, Stethoscope, Wrench, X } from "lucide-react";
import { SERVER, type VpnRouterRow } from "@/lib/vpn-data";

function Shell({ title, sub, onClose, children }: { title: string; sub: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
      <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-[#EAF7F9] text-slate-800 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between bg-[#17A2B8] px-4 py-3 text-white">
          <div><p className="font-bold">{title}</p><p className="font-mono text-xs opacity-90">{sub}</p></div>
          <button aria-label="Fermer" onClick={onClose} className="rounded-lg bg-white/20 p-1.5"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

export function RouterSheet({ router, onClose, onShowAll }: { router: VpnRouterRow; onClose: () => void; onShowAll: () => void }) {
  const [note, setNote] = useState<string | null>(null);
  const [antennas, setAntennas] = useState(false);
  const later = (what: string) => () => setNote(`${what} : disponible dès que le serveur VPN sera branché.`);
  const copy = (text: string, done: string) => () => { navigator.clipboard.writeText(text).then(() => setNote(done), () => setNote("Copie impossible.")); };
  const info = `${router.name} · ${router.tunnelIp} · WinBox ${SERVER.endpoint}:${router.winboxPort} · ${router.protocol} ${router.ros}`;
  const groups = [
    { title: "Diagnostic et maintenance", items: [
      { label: "Diagnostic global", sub: "pannes et solutions", icon: Stethoscope, run: later("Diagnostic global") },
      { label: "Agent Réseau", sub: "posez votre question", icon: Bot, run: later("Agent Réseau") },
      { label: "Maintenance", sub: "actions d'entretien", icon: Wrench, run: later("Maintenance") },
    ] },
    { title: "Antennes", items: [
      { label: "Antennes", sub: `${router.antennas.length} · voir, ajouter`, icon: Radio, run: () => setAntennas(true) },
      { label: "Surveillance", sub: "alerte si une antenne tombe", icon: HeartPulse, run: later("Surveillance") },
    ] },
    { title: "Accès et outils", items: [
      { label: "MikHmon en ligne", sub: "ce routeur", icon: Gauge, run: later("MikHmon en ligne") },
      { label: "WinBox en ligne", sub: "WebFig · ce routeur", icon: Monitor, run: later("WinBox en ligne") },
      { label: "Copier les infos", sub: "pour l'assistance", icon: Copy, run: copy(info, "Informations copiées.") },
      { label: "Code d'installation", sub: "pour reconnecter le routeur", icon: FileCode2, run: later("Code d'installation") },
      { label: "Toutes les antennes", sub: "tous les routeurs", icon: Radio, run: onShowAll },
      { label: "Tous mes routeurs", sub: "voir la liste", icon: List, run: onClose },
    ] },
  ];
  return (
    <Shell title={router.name} sub={router.tunnelIp} onClose={onClose}>
      {router.state === "suspended" && <p className="mb-3 rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-700">Suspendu — {router.suspendedReason}</p>}
      {antennas && <RouterAntennas router={router} onClose={() => setAntennas(false)} />}
      {note && <p className="mb-3 rounded-lg bg-white px-3 py-2 text-sm text-slate-600">{note}</p>}
      {groups.map((g) => (
        <div key={g.title} className="mb-4">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#0E7C8E]"><Activity className="h-3 w-3" /> {g.title}</p>
          <div className="space-y-2">
            {g.items.map((it) => (
              <button key={it.label} onClick={it.run} className="flex w-full items-center gap-3 rounded-xl border border-[#17A2B8]/20 bg-white px-3 py-2.5 text-left hover:border-[#17A2B8]">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#17A2B8] text-white"><it.icon className="h-4 w-4" /></span>
                <span><span className="block text-sm font-bold">{it.label}</span><span className="text-xs text-slate-500">{it.sub}</span></span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </Shell>
  );
}

export function AntennasModal({ routers, onClose }: { routers: VpnRouterRow[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const list = routers.flatMap((r) => r.antennas.map((a) => ({ a, r }))).filter(({ a, r }) => `${a} ${r.name} ${r.tunnelIp}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Shell title="Toutes les antennes" sub={`${list.length} antenne(s)`} onClose={onClose}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrer par nom / IP…" className="mb-3 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
      {note && <p className="mb-3 rounded-lg bg-white px-3 py-2 text-sm text-slate-600">{note}</p>}
      <div className="space-y-3">
        {list.map(({ a, r }) => (
          <div key={`${r.id}-${a}`} className="rounded-xl bg-white p-3">
            <p className="text-sm font-bold">{a}</p>
            <p className="text-xs text-slate-500">{r.name} · en attente de mesure</p>
            <button onClick={() => setNote("L'ouverture à distance sera active avec le serveur VPN.")} className="mt-2 w-full rounded-lg bg-[#17A2B8] py-2 text-sm font-bold text-white">Ouvrir l&apos;antenne</button>
          </div>
        ))}
        {list.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Aucune antenne.</p>}
      </div>
    </Shell>
  );
}
