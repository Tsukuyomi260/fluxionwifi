"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, CalendarDays, Clock, Copy, Database, Download, History, IdCard, LogOut, MessageSquare, Printer, RefreshCw, Router, Share2, Ticket, X,
} from "lucide-react";
import { FitWidth } from "@/components/console/fit";
import { Switch } from "@/components/console/lte";
import { Card, Title, btn, field } from "@/components/console/ui";
import { DEMO_SESSIONS, hm, size, type DemoSession } from "@/lib/console-demo";

const soon = (s: DemoSession) => s.leftMin < 60 || s.validityLeftMin < 60 || (s.quotaMb > 0 && s.usedMb / s.quotaMb > 0.9);
const kbps = (r: string) => parseFloat(r) * (r.includes("Mb") ? 1000 : 1);
const quotaPct = (s: DemoSession) => (s.quotaMb ? Math.min(100, (s.usedMb / s.quotaMb) * 100) : 0);

function Modal({ onClose, width, children }: { onClose: () => void; width: string; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3" onClick={onClose}>
      <div className={`max-h-[90vh] w-full overflow-auto rounded-xl bg-white ${width}`} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function Head({ over, title, onClose }: { over: string; title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between bg-emerald-600 px-4 py-2.5 text-white">
      <div><p className="text-[10px] font-bold uppercase tracking-wide opacity-80">{over}</p><p className="font-mono text-lg font-bold">{title}</p></div>
      <button aria-label="Fermer" onClick={onClose} className="rounded-full bg-white/20 p-1.5"><X className="h-4 w-4" /></button>
    </div>
  );
}

function Journal({ s, onClose, onShare }: { s: DemoSession; onClose: () => void; onShare: () => void }) {
  const info: [string, React.ReactNode][] = [
    ["Profil", s.profile], ["1re connexion", s.firstLogin],
    ["État", <span key="e" className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">en ligne</span>], ["Validité", `${s.firstLogin} → ${s.validUntil}`],
    ["Vente", `${s.sale} · ${s.price.toLocaleString("fr-FR")} CDF`], ["Temps consommé (Uptime)", hm(s.usedMin)],
    ["Vendeur", s.seller], ["Données (Bytes in + out)", size(s.usedMb)],
  ];
  const sessions = [
    ["04/12/26 09:19", "en cours", hm(s.connectedMin), size(s.upMb), size(s.downMb), ""],
    ["04/12/26 08:07", "04/12/26 09:15", "1h8m", "25 Mo", "451 Mo", "service perdu"],
    ["04/12/26 04:47", "04/12/26 05:40", "52m", "11 Mo", "259 Mo", "redémarrage du routeur"],
    ["03/12/26 20:25", "04/12/26 00:40", "4h15m", "147 Mo", "3.1 Go", "service perdu"],
  ];
  const th = "whitespace-nowrap px-2 py-1.5 text-left font-bold";
  const td = "whitespace-nowrap px-2 py-1.5";
  return (
    <Modal onClose={onClose} width="max-w-4xl">
      <Head over="Journal du ticket · « user log »" title={s.code} onClose={onClose} />
      <div className="p-4 text-xs text-[#374151]">
        <dl className="grid gap-x-6 sm:grid-cols-2">
          {info.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-[#F1F3F7] py-1.5"><dt className="text-[#6B7280]">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
          ))}
        </dl>
        <p className="mb-1 mt-4 text-sm font-bold text-[#1A1D26]">Sessions <span className="font-normal text-[#6B7280]">({sessions.length})</span></p>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-[#E5E7EB]">{["Début", "Fin", "Durée", "Reçu", "Envoyé", "Adresse IP", "MAC", "Routeur", "Fin de session"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {sessions.map((r) => (
                <tr key={r[0]} className="border-b border-[#F1F3F7]">
                  <td className={td}>{r[0]}</td>
                  <td className={td}>{r[1] === "en cours" ? <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">en cours</span> : r[1]}</td>
                  <td className={td}>{r[2]}</td><td className={td}>{r[3]}</td><td className={td}>{r[4]}</td>
                  <td className={td}>{s.ip}</td><td className={`${td} font-mono`}>{s.mac}</td><td className={td}>{s.router}</td><td className={`${td} text-[#6B7280]`}>{r[5]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mb-1 mt-4 text-sm font-bold text-[#1A1D26]">Tentatives de connexion <span className="font-normal text-[#6B7280]">({sessions.length} dernières)</span></p>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-[#E5E7EB]">{["Date", "Résultat", "MAC", "Routeur"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>{sessions.map((r) => <tr key={r[0]} className="border-b border-[#F1F3F7]"><td className={td}>{r[0]}</td><td className={`${td} text-emerald-600`}>acceptée</td><td className={`${td} font-mono`}>{s.mac}</td><td className={td}>{s.router}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="mt-3 flex justify-end"><button onClick={onShare} className={`${btn} bg-emerald-600 text-white`}><Ticket className="h-4 w-4" /> Identifiants et partage</button></div>
      </div>
    </Modal>
  );
}

function ShareTicket({ s, onClose }: { s: DemoSession; onClose: () => void }) {
  const text = `Ticket WiFi : utilisateur ${s.code} / mot de passe ${s.password}`;
  const item = "flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] text-[#374151] hover:bg-[#F3F4F6]";
  return (
    <Modal onClose={onClose} width="max-w-sm">
      <Head over="FLUXIONWIFI" title="Ticket" onClose={onClose} />
      <div className="p-4">
        <div className="grid grid-cols-2 divide-x divide-dashed divide-emerald-400 rounded-lg border-2 border-dashed border-emerald-400 py-3 text-center">
          <div><p className="text-[10px] uppercase text-[#6B7280]">Utilisateur</p><p className="font-mono text-xl font-bold">{s.code}</p></div>
          <div><p className="text-[10px] uppercase text-[#6B7280]">Mot de passe</p><p className="font-mono text-xl font-bold">{s.password}</p></div>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-1">
          <button className={item} onClick={() => navigator.clipboard.writeText(text)}><Copy className="h-5 w-5 text-blue-600" /> Copier</button>
          <button className={item} onClick={() => { if (navigator.share) navigator.share({ text }).catch(() => {}); else navigator.clipboard.writeText(text); }}><Share2 className="h-5 w-5 text-violet-600" /> Partager</button>
          <a className={item} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}><MessageSquare className="h-5 w-5 text-emerald-600" /> WhatsApp</a>
          <a className={item} href={`sms:?body=${encodeURIComponent(text)}`}><MessageSquare className="h-5 w-5 text-amber-500" /> SMS</a>
          <button className={item} onClick={() => window.print()}><Printer className="h-5 w-5 text-slate-700" /> Imprimer</button>
        </div>
      </div>
    </Modal>
  );
}

export default function OnlineTicketsPage() {
  const [sessions, setSessions] = useState(DEMO_SESSIONS);
  const [auto, setAuto] = useState(true);
  const [updated, setUpdated] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [q, setQ] = useState("");
  const [profile, setProfile] = useState("all");
  const [state, setState] = useState("all");
  const [sort, setSort] = useState("long");
  const [router, setRouter] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [journal, setJournal] = useState<DemoSession | null>(null);
  const [share, setShare] = useState<DemoSession | null>(null);

  const stamp = () => setUpdated(new Date().toLocaleTimeString("fr-FR"));

  function refresh() {
    setSpinning(true);
    stamp();
    setTimeout(() => setSpinning(false), 700);
  }

  useEffect(() => {
    const first = setTimeout(stamp, 0);
    if (!auto) return () => clearTimeout(first);
    const id = setInterval(refresh, 30_000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [auto]);

  const shown = sessions
    .filter((s) => `${s.code} ${s.ip} ${s.mac}`.toLowerCase().includes(q.toLowerCase()))
    .filter((s) => profile === "all" || s.profile === profile)
    .filter((s) => router === "all" || s.router === router)
    .filter((s) => state === "all" || (state === "soon" ? soon(s) : state === "watch" ? soon(s) || quotaPct(s) >= 90 : state === "out" ? s.leftMin <= 0 : false))
    .sort((a, b) => {
      if (sort === "recent") return a.connectedMin - b.connectedMin;
      if (sort === "data") return b.usedMb - a.usedMb;
      if (sort === "rate") return kbps(b.rate) - kbps(a.rate);
      if (sort === "end") return a.leftMin - b.leftMin;
      if (sort === "code") return a.code.localeCompare(b.code);
      return b.connectedMin - a.connectedMin;
    });

  function disconnect(codes: string[]) {
    if (!confirm(`Déconnecter ${codes.length} session(s) ? Le ticket reste valable.`)) return;
    setSessions((l) => l.filter((s) => !codes.includes(s.code)));
    setSelected([]);
  }

  function exportCsv() {
    const rows = [["Ticket", "Profil", "Routeur", "IP", "MAC", "Connecté", "Reçu", "Envoyé", "Total", "Reste"], ...shown.map((s) => [s.code, s.profile, s.router, s.ip, s.mac, hm(s.connectedMin), size(s.downMb), size(s.upMb), size(s.usedMb), hm(s.leftMin)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.join(";")).join("\n")], { type: "text/csv" }));
    a.download = "tickets-en-ligne.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const routers = [...new Set(sessions.map((s) => s.router))];
  const stats: [string, string | number][] = [
    ["sessions en ligne", sessions.length], ["tickets distincts", new Set(sessions.map((s) => s.code)).size], ["appareils", new Set(sessions.map((s) => s.mac)).size],
    ["tickets sur plusieurs appareils", 0], ["bientôt finis", sessions.filter(soon).length], ["épuisés encore connectés", sessions.filter((s) => s.leftMin <= 0).length],
    ["consommés pendant ces sessions", size(sessions.reduce((n, s) => n + s.usedMb, 0))],
  ];
  const chip = (on: boolean) => `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-emerald-600 text-white" : "border border-[#D1D5DB] bg-white text-[#374151]"}`;
  const act = "flex h-7 w-7 items-center justify-center rounded";

  return (
    <div className="space-y-4">
      <Title>Tickets en ligne</Title>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-7">
        {stats.map(([label, v]) => (
          <div key={label} className="rounded-lg border border-[#E5E7EB] bg-white p-3">
            <p className="text-lg font-bold text-[#1A1D26]">{v}</p>
            <p className="text-[11px] leading-tight text-[#6B7280]">{label}</p>
          </div>
        ))}
      </div>

      <Card title={
        <div className="flex w-full flex-wrap items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Tickets connectés en ce moment
          <div className="ml-auto flex items-center gap-3 text-xs font-medium text-[#6B7280]">
            <span>Mis à jour à {updated || "—"}</span>
            <Switch checked={auto} onChange={setAuto} label={<span className="text-xs">Auto 30 s</span>} />
            <button onClick={refresh} title="Actualiser" aria-label="Actualiser" className="rounded p-1.5 text-[#6c757d] hover:bg-[#f4f6f9]"><RefreshCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} /></button>
          </div>
        </div>
      }>
        <div className="mb-3 flex flex-wrap gap-2">
          <button onClick={() => setRouter("all")} className={chip(router === "all")}>Tous les routeurs · {sessions.length}</button>
          {routers.map((r) => <button key={r} onClick={() => setRouter(r)} className={chip(router === r)}><Router className="h-3 w-3" /> {r} · {sessions.filter((s) => s.router === r).length}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Code, IP ou MAC…" className={field} />
          <select aria-label="Profil" value={profile} onChange={(e) => setProfile(e.target.value)} className={field}>
            <option value="all">Tous les profils</option>
            {[...new Set(DEMO_SESSIONS.map((s) => s.profile))].map((p) => <option key={p}>{p}</option>)}
          </select>
          <select aria-label="Sessions" value={state} onChange={(e) => setState(e.target.value)} className={field}>
            <option value="all">Toutes les sessions</option>
            <option value="watch">À surveiller seulement</option>
            <option value="multi">Tickets sur plusieurs appareils</option>
            <option value="soon">Bientôt finis (&lt; 1 h ou &lt; 10 %)</option>
            <option value="out">Épuisés encore connectés</option>
          </select>
          <select aria-label="Tri" value={sort} onChange={(e) => setSort(e.target.value)} className={field}>
            <option value="long">Connectés depuis le plus longtemps</option>
            <option value="recent">Connexions les plus récentes</option>
            <option value="data">Plus gros consommateurs</option>
            <option value="rate">Débit actuel</option>
            <option value="end">Reste le plus faible</option>
            <option value="code">Code (A→Z)</option>
          </select>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={exportCsv} className={`${btn} border border-[#D1D5DB] text-[#374151]`}><Download className="h-4 w-4" /> CSV</button>
          <button disabled={!selected.length} onClick={() => disconnect(selected)} className={`${btn} border border-amber-400 text-amber-700`}><LogOut className="h-4 w-4" /> Déconnecter la sélection</button>
        </div>

        <div className="mt-3">
          <FitWidth width={940}>
            <table className="w-full text-left text-xs">
              <thead><tr className="border-b-2 border-[#E5E7EB] text-[#1A1D26]">
                <th className="p-1.5"><input type="checkbox" aria-label="Tout sélectionner" checked={shown.length > 0 && selected.length === shown.length} onChange={(e) => setSelected(e.target.checked ? shown.map((s) => s.code) : [])} /></th>
                {["Ticket", "Profil", "Routeur", "Appareil", "Connecté depuis", "Cette session", "Débit", "Reste", "Alertes", "Actions"].map((h) => <th key={h} className="p-1.5">{h}</th>)}
              </tr></thead>
              <tbody>
                {shown.map((s) => (
                  <tr key={s.code} className="border-b border-[#F1F3F7] align-top">
                    <td className="p-1.5"><input type="checkbox" aria-label={`Sélectionner ${s.code}`} checked={selected.includes(s.code)} onChange={(e) => setSelected((l) => (e.target.checked ? [...l, s.code] : l.filter((c) => c !== s.code)))} /></td>
                    <td className="p-1.5"><button onClick={() => setJournal(s)} className="font-mono font-bold text-emerald-600 underline">{s.code}</button></td>
                    <td className="p-1.5">{s.profile}</td>
                    <td className="p-1.5">{s.router}</td>
                    <td className="p-1.5">{s.ip}<span className="block font-mono text-[10px] text-[#9CA3AF]">{s.mac}</span></td>
                    <td className="p-1.5">{hm(s.connectedMin)}</td>
                    <td className="p-1.5">↓ {size(s.downMb)}<span className="block text-[#9CA3AF]">↑ {size(s.upMb)}</span><span className="block font-bold">{size(s.usedMb)}{s.quotaMb ? ` / ${size(s.quotaMb)}` : ""}</span></td>
                    <td className="p-1.5">{s.rate}</td>
                    <td className="min-w-[110px] p-1.5">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {hm(s.leftMin)}</span>
                      {s.quotaMb > 0 && <span className="flex items-center gap-1"><Database className="h-3 w-3" /> {size(Math.max(0, s.quotaMb - s.usedMb))}</span>}
                      <span className="flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {hm(s.validityLeftMin)}</span>
                      <span className="mt-1 block h-1 overflow-hidden rounded bg-[#E5E7EB]"><span className={`block h-full ${soon(s) || quotaPct(s) >= 90 ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${s.quotaMb ? 100 - quotaPct(s) : Math.min(100, (s.leftMin / (s.leftMin + s.usedMin)) * 100)}%` }} /></span>
                    </td>
                    <td className="p-1.5">
                      {soon(s) && <span className="mb-1 inline-flex items-center gap-1 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold"><Clock className="h-3 w-3" /> bientôt fini</span>}
                      {quotaPct(s) >= 90 && <span className="inline-flex items-center gap-1 rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white"><AlertTriangle className="h-3 w-3" /> conso {Math.round(quotaPct(s))} %</span>}
                    </td>
                    <td className="p-1.5">
                      <div className="flex gap-1">
                        <button aria-label="Identifiants" title="Identifiants et partage" onClick={() => setShare(s)} className={`${act} bg-cyan-600 text-white`}><IdCard className="h-3.5 w-3.5" /></button>
                        <button aria-label="Journal" title="Journal du ticket" onClick={() => setJournal(s)} className={`${act} bg-slate-500 text-white`}><History className="h-3.5 w-3.5" /></button>
                        <button aria-label="Déconnecter" title="Déconnecter" onClick={() => disconnect([s.code])} className={`${act} bg-amber-400`}><LogOut className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={11} className="p-6 text-center text-[#9CA3AF]">Aucune session.</td></tr>}
              </tbody>
            </table>
          </FitWidth>
        </div>
        <p className="mt-3 text-[11px] text-[#6B7280]">Une ligne par appareil connecté. « Déconnecter » coupe la session ; le ticket reste valable. Cliquez sur un code pour son journal.</p>
      </Card>

      {journal && <Journal s={journal} onClose={() => setJournal(null)} onShare={() => { setShare(journal); setJournal(null); }} />}
      {share && <ShareTicket s={share} onClose={() => setShare(null)} />}
    </div>
  );
}
