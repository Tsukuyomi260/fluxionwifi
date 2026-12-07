"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, ArrowLeftRight, Ban, Check, CircleAlert, Contact, FileDown, Globe, Hourglass, PieChart, Play, Plug, Search, Smartphone, Terminal, Undo2, UserCog, Users, Wrench, Zap } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { Btn, Card, PageTitle, Tabs, downloadCsv, inputSm } from "@/components/console/lte";
import { DEMO_CONSOLE_ROUTERS, hm, size } from "@/lib/console-demo";
import { CATEGORY_COLOR, CONNECTIONS, PER_DAY, PER_HOUR, REFUSALS, SITES, dayLabel } from "@/lib/journal-demo";

type Tab = "overview" | "connections" | "browsing" | "refusals" | "clients" | "archives" | "upgrade";
type Range = "today" | "yesterday" | "7" | "30" | "90" | "dates";

const TABS = [
  { key: "overview" as Tab, label: "Vue d'ensemble", icon: PieChart },
  { key: "connections" as Tab, label: "Connexions", icon: Plug },
  { key: "browsing" as Tab, label: "Navigation", icon: Globe },
  { key: "refusals" as Tab, label: "Refus", icon: Ban },
  { key: "clients" as Tab, label: "Clients identifiés", icon: Contact },
  { key: "archives" as Tab, label: "Archives", icon: Archive },
  { key: "upgrade" as Tab, label: "Mise à niveau", icon: Wrench },
];

const RANGES: [Range, string][] = [["today", "Aujourd'hui"], ["yesterday", "Hier"], ["7", "7 jours"], ["30", "30 jours"], ["90", "90 jours"], ["dates", "Dates…"]];
const WEEK = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const head = "border-b border-[#dee2e6] px-3 py-1.5 text-left text-[10px] font-bold uppercase text-[#6c757d]";
const cell = "border-b border-[#f1f3f5] px-3 py-1.5 align-top text-xs";

const iso = (ago: number) => `2026-${dayLabel(ago).slice(3)}-${dayLabel(ago).slice(0, 2)}`;
const num = (n: number) => n.toLocaleString("fr-FR");

function Stat({ icon: Icon, value, label, children }: { icon: React.ComponentType<{ className?: string }>; value: string; label: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded bg-white p-3 shadow-sm">
      <Icon className="mt-1 h-4 w-4 shrink-0 text-[#6c757d]" />
      <div>
        <p className="text-xl font-bold leading-tight">{value}</p>
        <p className="text-[11px] text-[#6c757d]">{label}</p>
        {children}
      </div>
    </div>
  );
}

function Bars({ rows }: { rows: { label: string; sub?: string; value: number; color: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_48px] items-center gap-2 text-[11px]">
          <span className="flex items-center gap-1.5 truncate" title={r.label}>
            <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: r.color }} />
            <span className="truncate">{r.label} {r.sub && <span className="text-[#898781]">{r.sub}</span>}</span>
          </span>
          <span className="h-1.5 rounded bg-[#f1f3f5]"><span className="block h-full rounded" style={{ width: `${(r.value / max) * 100}%`, background: r.color }} /></span>
          <span className="text-right">{num(r.value)}</span>
        </li>
      ))}
    </ul>
  );
}

function Columns({ values, labels }: { values: number[]; labels: string[] }) {
  const max = Math.max(1, ...values);
  return (
    <div className="flex h-32 items-end gap-0.5">
      {values.map((v, i) => (
        <div key={i} className="flex h-full flex-1 flex-col justify-end" title={`${labels[i] || i} : ${v}`}>
          <div className="rounded-t bg-[#2a78d6]" style={{ height: `${(v / max) * 100}%` }} />
          <span className="h-3 whitespace-nowrap text-center text-[8px] text-[#898781]">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function JournalPage() {
  const { scope } = useConsoleStore();
  const [tab, setTab] = useState<Tab>("overview");
  const [range, setRange] = useState<Range>("7");
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2026-12-07");
  const [picked, setPicked] = useState("");
  const [q, setQ] = useState("");
  const [state, setState] = useState("all");
  const [category, setCategory] = useState("");
  const [system, setSystem] = useState(false);
  const [nav, setNav] = useState<Record<string, boolean>>({ c1: true });
  const [applied, setApplied] = useState<Record<string, boolean>>({ c1: true, c2: true, c4: true });
  const [command, setCommand] = useState<string | null>(null);

  const routerName = scope || picked;
  const inRange = (ago: number) => {
    if (range === "today") return ago === 0;
    if (range === "yesterday") return ago === 1;
    if (range === "dates") return iso(ago) >= from && iso(ago) <= to;
    return ago < Number(range);
  };
  const match = (text: string) => text.toLowerCase().includes(q.trim().toLowerCase());

  const connections = CONNECTIONS.filter((c) => inRange(c.ago) && (!routerName || c.router === routerName) && match(`${c.code} ${c.mac} ${c.ip}`));
  const refusals = REFUSALS.filter((r) => inRange(r.ago) && (!routerName || r.router === routerName) && match(`${r.code} ${r.mac}`));
  const shownConnections = connections.filter((c) => state === "all" || (state === "online" ? c.online : !c.online));
  const sites = SITES.filter((s) => match(s.domain) && (system || s.category !== "Système et publicité"));
  const listed = sites.filter((s) => !category || s.category === category);
  const categories = Object.entries(sites.reduce<Record<string, number>>((m, s) => ({ ...m, [s.category]: (m[s.category] ?? 0) + s.hits }), {})).sort((a, b) => b[1] - a[1]);

  const devices = new Set(connections.map((c) => c.mac)).size;
  const tickets = new Set(connections.map((c) => c.code)).size;
  const average = connections.length ? Math.round(connections.reduce((s, c) => s + c.minutes, 0) / connections.length) : 0;
  const volume = connections.reduce((s, c) => s + c.down + c.up, 0);

  const siteBars = (list: typeof SITES) => list.map((s) => ({ label: s.domain, sub: `${s.category} · ${s.clients} client(s)`, value: s.hits, color: CATEGORY_COLOR[s.category] }));
  const categoryBars = categories.map(([label, value]) => ({ label, value, color: CATEGORY_COLOR[label] }));
  const reasons = Object.entries(refusals.reduce<Record<string, number>>((m, r) => ({ ...m, [r.reason]: (m[r.reason] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

  const exportButton = (name: string, rows: () => (string | number)[][]) => (
    <Btn variant="light" onClick={() => downloadCsv(name, rows())}><FileDown className="h-3.5 w-3.5" /> Exporter</Btn>
  );

  return (
    <div className="space-y-3">
      <PageTitle>Journal des clients</PageTitle>

      <div className="flex flex-wrap items-center gap-2">
        <UserCog className="h-5 w-5 text-[#007bff]" />
        <div className="mr-auto">
          <p className="text-sm font-bold">Serveur RADIUS · {DEMO_CONSOLE_ROUTERS.length} routeur(s)</p>
          <p className="text-[11px] text-[#6c757d]">Identification, connexions, navigation et déconnexions de vos clients</p>
        </div>
        <div className="flex flex-wrap rounded border border-[#dee2e6] bg-white p-0.5">
          {RANGES.map(([k, l]) => <button key={k} type="button" onClick={() => setRange(k)} className={`rounded px-2 py-1 text-[11px] ${range === k ? "bg-[#e7f1ff] font-bold text-[#007bff]" : "text-[#495057]"}`}>{l}</button>)}
        </div>
        {range === "dates" && <><input type="date" aria-label="Du" className={inputSm} value={from} onChange={(e) => setFrom(e.target.value)} /><input type="date" aria-label="Au" className={inputSm} value={to} onChange={(e) => setTo(e.target.value)} /></>}
        <select aria-label="Routeur" className={inputSm} value={routerName} disabled={!!scope} onChange={(e) => setPicked(e.target.value)}>
          <option value="">Tous les routeurs</option>
          {DEMO_CONSOLE_ROUTERS.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
        </select>
        <span className="relative">
          <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-[#6c757d]" />
          <input type="search" className={`${inputSm} pl-7`} placeholder="Ticket, MAC, IP ou site…" value={q} onChange={(e) => setQ(e.target.value)} />
        </span>
      </div>

      <p className="flex gap-2 rounded bg-[#fff3cd] px-3 py-2 text-[11px] text-[#856404]">
        <CircleAlert className="h-3.5 w-3.5 shrink-0" />
        <span><b>Connexions et refus</b> : lus sur le serveur RADIUS, historique complet. <b>Navigation</b> : 1 routeur(s) la transmettent. <b>1 routeur(s) silencieux</b> depuis plus de 30 min. <button type="button" className="font-bold underline" onClick={() => setTab("upgrade")}>Mise à niveau des routeurs →</button></span>
      </p>

      <Tabs items={TABS} value={tab} onChange={setTab} />

      {tab === "overview" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
            <Stat icon={Plug} value={num(connections.length)} label="Connexions"><p className="text-[11px] text-[#28a745]">● {connections.filter((c) => c.online).length} en ce moment</p></Stat>
            <Stat icon={Smartphone} value={num(devices)} label="Appareils différents"><p className="text-[11px] text-[#6c757d]">{tickets} ticket(s) utilisé(s)</p></Stat>
            <Stat icon={Hourglass} value={hm(average)} label="Durée moyenne" />
            <Stat icon={ArrowLeftRight} value={size(volume)} label="Données consommées" />
            <Stat icon={Ban} value={num(refusals.length)} label="Connexions refusées"><button type="button" className="text-[11px] text-[#007bff]" onClick={() => setTab("refusals")}>voir pourquoi</button></Stat>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Card bodyClass="p-3"><h6 className="mb-2 text-xs font-bold">Connexions par jour</h6><Columns values={PER_DAY} labels={PER_DAY.map((_, i) => dayLabel(PER_DAY.length - 1 - i))} /></Card>
            <Card bodyClass="p-3"><h6 className="mb-2 text-xs font-bold">Heures d&apos;affluence</h6><Columns values={PER_HOUR} labels={PER_HOUR.map((_, i) => (i % 2 ? "" : `${i}h`))} /></Card>
          </div>
          <Card bodyClass="p-3">
            <div className="mb-2 flex justify-between"><h6 className="text-xs font-bold">Sites les plus visités <span className="font-normal text-[#6c757d]">(hors système et publicité)</span></h6><button type="button" className="text-[11px] underline" onClick={() => setTab("browsing")}>Tout voir →</button></div>
            <div className="grid gap-4 lg:grid-cols-2">
              <Bars rows={siteBars(sites.filter((s) => s.category !== "Système et publicité").slice(0, 8))} />
              <Bars rows={categoryBars.filter((c) => c.label !== "Système et publicité")} />
            </div>
          </Card>
          <div className="grid gap-3 lg:grid-cols-2">
            <Card bodyClass="p-3"><h6 className="mb-2 text-xs font-bold">Causes de déconnexion</h6><Bars rows={[["Appareil injoignable (veille, hors de portée)", 62], ["Déconnexion par le client", 21], ["Temps ou quota épuisé", 11], ["Routeur redémarré", 6]].map(([label, value]) => ({ label: String(label), value: Number(value), color: "#2a78d6" }))} /></Card>
            <Card bodyClass="p-3"><h6 className="mb-2 text-xs font-bold">Appareils</h6><Bars rows={[["Android", 71], ["iPhone / iPad", 14], ["Windows", 9], ["Autres", 6]].map(([label, value]) => ({ label: String(label), value: Number(value), color: "#1baf7a" }))} /></Card>
          </div>
        </div>
      )}

      {tab === "connections" && (
        <Card
          title={<span className="text-xs font-bold">Connexions <span className="font-normal text-[#6c757d]">(serveur RADIUS)</span></span>}
          tools={<>
            <select aria-label="État" className={inputSm} value={state} onChange={(e) => setState(e.target.value)}><option value="all">Toutes</option><option value="online">En ligne</option><option value="ended">Terminées</option></select>
            {exportButton("connexions.csv", () => [["Ticket", "Profil", "Appareil", "IP", "Routeur", "Début", "Durée (min)", "Reçu (Mo)", "Envoyé (Mo)", "Fin"], ...shownConnections.map((c) => [c.code, c.profile, c.mac, c.ip, c.router, `${dayLabel(c.ago)} ${c.start}`, c.minutes, c.down, c.up, c.online ? "En ligne" : "Terminée"])])}
          </>}
          bodyClass="overflow-x-auto"
        >
          <table className="w-full min-w-[820px] border-collapse">
            <thead><tr>{["Ticket", "Appareil", "Routeur", "Début", "Durée", "Données", "Fin"].map((h) => <th key={h} className={head}>{h}</th>)}</tr></thead>
            <tbody>
              {shownConnections.map((c, i) => (
                <tr key={i}>
                  <td className={cell}><b className="text-[#007bff]">{c.code}</b><span className="block text-[10px] text-[#6c757d]">{c.profile}</span></td>
                  <td className={cell}><span className="font-mono text-[#007bff]">{c.mac}</span><span className="block text-[10px] text-[#6c757d]">{c.ip}</span></td>
                  <td className={cell}>{c.router}</td>
                  <td className={cell}>{dayLabel(c.ago)} {c.start}</td>
                  <td className={cell}>{hm(c.minutes)}</td>
                  <td className={cell}>{size(c.down + c.up)}<span className="block text-[10px] text-[#6c757d]">↓ {size(c.down)} · ↑ {size(c.up)}</span></td>
                  <td className={cell}>{c.online ? <span className="text-[#28a745]">● En ligne</span> : "Appareil injoignable (veille, hors de portée)"}</td>
                </tr>
              ))}
              {shownConnections.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-xs text-[#6c757d]">Aucune connexion pour ces critères.</td></tr>}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "browsing" && (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Stat icon={Globe} value={num(sites.length)} label="Sites différents" />
            <Stat icon={Play} value={num(sites.reduce((s, x) => s + x.hits, 0))} label="Visites (requêtes)" />
            <Stat icon={Users} value={num(devices)} label="Clients actifs" />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Card bodyClass="p-3"><h6 className="mb-2 text-xs font-bold">Catégories</h6><Bars rows={categoryBars} /></Card>
            <Card bodyClass="p-3">
              <h6 className="mb-2 text-xs font-bold">Affluence (jour × heure)</h6>
              {WEEK.map((d, row) => (
                <div key={d} className="mb-0.5 flex items-center gap-0.5">
                  <span className="w-7 text-[9px] text-[#898781]">{d}</span>
                  {PER_HOUR.map((v, h) => <span key={h} title={`${d} ${h}h`} className="h-3.5 flex-1 rounded-[2px]" style={{ background: `rgba(42,120,214,${0.08 + ((v * (((row * 3 + h) % 5) + 1)) / 330) * 0.92})` }} />)}
                </div>
              ))}
              <div className="ml-7 flex justify-between text-[9px] text-[#898781]"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>
            </Card>
          </div>
          <Card
            title={<span className="text-xs font-bold">Sites</span>}
            tools={<>
              <select aria-label="Catégorie" className={inputSm} value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Toutes les catégories</option>{Object.keys(CATEGORY_COLOR).map((c) => <option key={c}>{c}</option>)}</select>
              <label className="flex items-center gap-1.5 text-[11px] font-bold"><input type="checkbox" checked={system} onChange={(e) => setSystem(e.target.checked)} /> Inclure système et publicité</label>
              {exportButton("sites.csv", () => [["Site", "Catégorie", "Visites", "Clients"], ...listed.map((s) => [s.domain, s.category, s.hits, s.clients])])}
            </>}
            bodyClass="p-3"
          >
            <Bars rows={siteBars(listed)} />
          </Card>
        </div>
      )}

      {tab === "refusals" && (
        <div className="space-y-3">
          <div className="grid gap-3 lg:grid-cols-2">
            <Card bodyClass="p-3"><h6 className="mb-2 text-xs font-bold">Motifs de refus</h6><Bars rows={reasons.map(([label, value]) => ({ label, value, color: "#2a78d6" }))} /></Card>
            <Card bodyClass="p-3">
              <h6 className="mb-2 text-xs font-bold">Lire les motifs</h6>
              <ul className="list-disc space-y-1 pl-4 text-[11px]">
                <li><b>Forfait épuisé / temps écoulé</b> : le client doit acheter un nouveau ticket.</li>
                <li><b>Code inexistant ou mot de passe faux</b> : faute de frappe (0/O, 1/l/I) ou ticket d&apos;un autre réseau.</li>
                <li><b>Plusieurs appareils</b> : le forfait n&apos;autorise qu&apos;un appareil à la fois.</li>
                <li><b>Serveur RADIUS muet</b> : le routeur n&apos;a pas pu joindre le serveur (Internet coupé).</li>
              </ul>
            </Card>
          </div>
          <Card title={<span className="text-xs font-bold">Derniers refus</span>} tools={exportButton("refus.csv", () => [["Date", "Ticket saisi", "Appareil", "Routeur", "Motif"], ...refusals.map((r) => [`${dayLabel(r.ago)} ${r.time}`, r.code, r.mac, r.router, r.reason])])} bodyClass="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead><tr>{["Date", "Ticket saisi", "Appareil", "Routeur", "Motif"].map((h) => <th key={h} className={head}>{h}</th>)}</tr></thead>
              <tbody>{refusals.map((r, i) => <tr key={i}><td className={cell}>{dayLabel(r.ago)} {r.time}</td><td className={cell}><b className="text-[#007bff]">{r.code}</b></td><td className={`${cell} font-mono`}>{r.mac}</td><td className={cell}>{r.router}</td><td className={cell}>{r.reason}</td></tr>)}</tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === "clients" && (
        <div className="space-y-3">
          <p className="rounded bg-[#fff3cd] px-3 py-2 text-[11px] text-[#856404]">Identification des clients : <b>désactivée</b>. Activez-la pour relier chaque ticket à une personne (nom, téléphone, pièce). <Link href="/console/identification" className="text-[#007bff] underline">Réglages →</Link></p>
          <Card title={<span className="text-xs font-bold">Clients identifiés <span className="font-normal text-[#6c757d]">(1)</span></span>} bodyClass="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead><tr>{["Client", "Téléphone", "Identification", "Tickets", "Connexions (90 j)", "Dernière"].map((h) => <th key={h} className={head}>{h}</th>)}</tr></thead>
              <tbody>
                <tr>
                  <td className={cell}><b className="text-[#007bff]">Client Exemple</b><span className="block text-[10px] text-[#6c757d]">client@exemple.com</span></td>
                  <td className={cell}>+243 800 000 000</td>
                  <td className={cell}>Dossier (CIP)<span className="block text-[10px] text-[#6c757d]">Validé</span></td>
                  <td className={cell}>2</td>
                  <td className={cell}>11<span className="block text-[10px] text-[#6c757d]">3,9 Go · 2 appareil(s)</span></td>
                  <td className={cell}>il y a 14 j</td>
                </tr>
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === "archives" && (
        <div className="space-y-3">
          <p className="flex gap-2 rounded bg-[#e7f1ff] px-3 py-2 text-[11px] text-[#0c5460]"><Archive className="h-3.5 w-3.5 shrink-0" /> Les données de plus de <b>90 jours</b> sont archivées chaque nuit. Les archives restent consultables et téléchargeables ici, à tout moment.</p>
          <Card title={<span className="text-xs font-bold">Archives</span>}><p className="py-4 text-center text-xs text-[#6c757d]">Aucune archive pour l&apos;instant.</p></Card>
        </div>
      )}

      {tab === "upgrade" && (
        <div className="space-y-3">
          <p className="flex gap-2 rounded bg-[#e7f1ff] px-3 py-2 text-[11px] text-[#004085]"><Wrench className="h-3.5 w-3.5 shrink-0" /> <span><b>Une seule mise à niveau par routeur</b> (RouterOS v6 ou v7). Elle fait envoyer au serveur les connexions, déconnexions, refus et, si vous l&apos;activez, la navigation de vos clients. Rien n&apos;est supprimé ni remplacé sur le routeur, et tout se retire en un clic.</span></p>
          {command && (
            <div className="rounded bg-[#212529] p-3">
              <code className="block break-all text-[11px] text-white">{command}</code>
              <Btn size="xs" className="mt-2" onClick={() => navigator.clipboard.writeText(command)}>Copier</Btn>
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {DEMO_CONSOLE_ROUTERS.filter((r) => !routerName || r.name === routerName).map((r) => (
              <Card key={r.id} bodyClass="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold">{r.name}</p>
                    <p className="text-[10px] text-[#6c757d]">{r.vpn ? "Tunnel FLUXIONWIFI VPN" : "RADIUS - aucune voie en ce moment"} · v{r.ros[0]}</p>
                  </div>
                  <span className={`shrink-0 text-[10px] ${!applied[r.id] ? "text-[#6c757d]" : r.online ? "text-[#28a745]" : "text-[#d39e00]"}`}>● {!applied[r.id] ? "Pas encore mis à niveau" : r.online ? "Reçu à l'instant" : "Silencieux"}</span>
                </div>
                {applied[r.id] && (
                  <ul className="mt-2 space-y-0.5 text-[10px] text-[#495057]">
                    <li>{nav[r.id] ? "Navigation transmise" : "Navigation non transmise"}</li>
                    <li>Appareils (MAC) et volumes reçus</li>
                    <li>{CONNECTIONS.filter((c) => c.router === r.name).length} connexion(s)</li>
                  </ul>
                )}
                <label className="mt-2 flex items-center gap-1.5 text-[11px] font-bold"><input type="checkbox" checked={!!nav[r.id]} onChange={(e) => setNav({ ...nav, [r.id]: e.target.checked })} /> Transmettre aussi la navigation (sites visités)</label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {r.vpn && <Btn variant="primary" size="xs" onClick={() => setApplied({ ...applied, [r.id]: true })}>{applied[r.id] ? <Check className="h-3 w-3" /> : <Zap className="h-3 w-3" />} Appliquer</Btn>}
                  <Btn variant={r.vpn ? "light" : "primary"} size="xs" onClick={() => setCommand(`/tool fetch url="https://fluxionwifi.com/api/journal/${encodeURIComponent(r.name)}.rsc${nav[r.id] ? "?navigation=1" : ""}" mode=https dst-path=fluxion-journal.rsc; /import fluxion-journal.rsc`)}><Terminal className="h-3 w-3" /> Commande à copier</Btn>
                  {applied[r.id] && <Btn size="xs" onClick={() => setApplied({ ...applied, [r.id]: false })}><Undo2 className="h-3 w-3" /> Retirer</Btn>}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
