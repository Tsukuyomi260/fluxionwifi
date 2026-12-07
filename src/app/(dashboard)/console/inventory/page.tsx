"use client";

import { useMemo, useState } from "react";
import { BarChart3, ChevronLeft, ChevronRight, Compass, FileDown, FileSpreadsheet, FileText, Hourglass, Layers, List, Package, RefreshCw, TriangleAlert, Users, X } from "lucide-react";
import { useConsoleStore, type ConsoleTicket } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, Tabs, downloadCsv, inputSm, tableClass, td, th } from "@/components/console/lte";
import { useCurrency } from "@/hooks/use-currency";
import { DEMO_CONSOLE_ROUTERS, DEMO_SESSIONS, hm, size } from "@/lib/console-demo";
import { INITIAL_PARTNERS } from "@/lib/partners-data";

type Tab = "stock" | "report" | "sales" | "lots" | "expiry" | "sellers" | "gaps";
type Range = "day" | "month" | "year" | "period";
type Which = "all" | "used" | "unused";

const TABS = [
  { key: "stock" as Tab, label: "Stock & cycle de vie", icon: Package },
  { key: "report" as Tab, label: "Rapport de ventes", icon: FileText },
  { key: "sales" as Tab, label: "Ventes", icon: BarChart3 },
  { key: "lots" as Tab, label: "Lots", icon: Layers },
  { key: "expiry" as Tab, label: "Expirations", icon: Hourglass },
  { key: "sellers" as Tab, label: "Vendeurs", icon: Users },
  { key: "gaps" as Tab, label: "Écarts", icon: TriangleAlert },
];

const HELP = [
  ["Report › Selling Report", "Rapport de ventes", "jour, mois, année ; IP, MAC, validité"],
  ["Dashboard › Income", "Rapport de ventes", "total du jour ou du mois"],
  ["Users › Comment (vc-… / up-…)", "Lots", "un lot = une génération"],
  ["Users › Print by comment", "Lots", "ouvrir dans Stock puis imprimer"],
  ["Log › User log", "clic sur un code", "sessions, MAC, IP, refus"],
  ["Hotspot › Expire monitor", "Expirations", "expire dans 24 h / 7 jours"],
  ["Users (par profil)", "Stock & cycle de vie", "tickets RADIUS et MikHmon"],
  ["Uptime · Bytes in/out · Validity", "Consommé · Reçu/Envoyé · Validité", ""],
];

const fr = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const day0 = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);

function Box({ value, label, color }: { value: React.ReactNode; label: string; color: string }) {
  return (
    <div className="rounded bg-white p-3 shadow-sm" style={{ borderTop: `2px solid ${color}` }}>
      <p className="text-[20px] font-bold leading-tight">{value}</p>
      <p className="text-[11px] text-[#6c757d]">{label}</p>
    </div>
  );
}

export default function InventoryPage() {
  const { profiles, tickets, lots, sales } = useConsoleStore();
  const { currency } = useCurrency();
  const [tab, setTab] = useState<Tab>("stock");
  const [period, setPeriod] = useState("30");
  const [from, setFrom] = useState("2026-11-01");
  const [to, setTo] = useState("2026-11-30");
  const [which, setWhich] = useState<Which>("all");
  const [help, setHelp] = useState(true);
  const [spin, setSpin] = useState(false);
  // rapport
  const [range, setRange] = useState<Range>("day");
  const [day, setDay] = useState("2026-11-18");
  const [pf, setPf] = useState("");
  const [q, setQ] = useState("");
  // lots et expirations
  const [origin, setOrigin] = useState("all");
  const [lotQ, setLotQ] = useState("");
  const [freshOnly, setFreshOnly] = useState(false);
  const [window_, setWindow] = useState("168");
  const [codes, setCodes] = useState<string | null>(null);

  const nameOf = (id: string) => profiles.find((p) => p.id === id)?.name ?? "—";
  const money = (n: number) => `${n.toLocaleString("fr-FR")} ${currency}`;
  const keep = (t: ConsoleTicket) => which === "all" || (which === "used" ? t.state !== "neuf" : t.state === "neuf");
  const shownTickets = tickets.filter(keep);
  const routerOf = (i: number) => DEMO_CONSOLE_ROUTERS[i % DEMO_CONSOLE_ROUTERS.length].name;

  // La date de référence des données d'exemple est celle de la vente la plus récente.
  const periodSales = useMemo(() => {
    if (period === "all") return sales;
    if (period === "dates") return sales.filter((r) => r.at.slice(0, 10) >= from && r.at.slice(0, 10) <= to);
    const last = sales.reduce((m, r) => (r.at > m ? r.at : m), "");
    return sales.filter((r) => day0(r.at) > day0(last) - Number(period) * 86_400_000);
  }, [sales, period, from, to]);
  const total = periodSales.reduce((s, r) => s + r.price, 0);

  const report = sales.filter((r) => {
    const d = r.at.slice(0, 10);
    if (range === "day" && d !== day) return false;
    if (range === "month" && d.slice(0, 7) !== day.slice(0, 7)) return false;
    if (range === "year" && d.slice(0, 4) !== day.slice(0, 4)) return false;
    if (range === "period" && (d < from || d > to)) return false;
    if (pf && r.profileId !== pf) return false;
    return `${r.user} ${r.mac} ${r.ip} ${r.seller}`.toLowerCase().includes(q.toLowerCase());
  });

  function shift(delta: number) {
    const d = new Date(`${day}T12:00:00Z`);
    if (range === "month") d.setUTCMonth(d.getUTCMonth() + delta);
    else if (range === "year") d.setUTCFullYear(d.getUTCFullYear() + delta);
    else d.setUTCDate(d.getUTCDate() + delta);
    setDay(d.toISOString().slice(0, 10));
  }

  function group(key: (r: (typeof sales)[number]) => string) {
    const m = new Map<string, { n: number; total: number }>();
    periodSales.forEach((r) => m.set(key(r), { n: (m.get(key(r))?.n ?? 0) + 1, total: (m.get(key(r))?.total ?? 0) + r.price }));
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total);
  }

  const days = group((r) => r.at.slice(0, 10)).sort((a, b) => a[0].localeCompare(b[0]));
  const maxDay = Math.max(1, ...days.map((d) => d[1].total));

  function exportCsv() {
    downloadCsv("rapport-ventes.csv", [
      ["N°", "Date", "Heure", "Utilisateur", "Profil", "Prix", "IP", "MAC", "Validité", "Vendeur"],
      ...(tab === "report" ? report : periodSales).map((r) => [r.id, fr(r.at), r.at.slice(11, 16), r.user, nameOf(r.profileId), r.price, r.ip, r.mac, r.validity, r.seller]),
    ]);
  }

  const summary = (title: string, label: string, rows: [string, { n: number; total: number }][]) => (
    <div>
      <h6 className="mb-1 text-sm font-bold">{title}</h6>
      <div className="max-h-56 overflow-auto rounded border border-[#dee2e6]">
        <table className={tableClass}>
          <thead><tr><th className={th}>{label}</th><th className={`${th} text-right`}>Ventes</th><th className={`${th} text-right`}>Montant</th></tr></thead>
          <tbody>{rows.map(([k, v]) => <tr key={k}><td className={td}>{k}</td><td className={`${td} text-right`}>{v.n}</td><td className={`${td} text-right`}>{money(v.total)}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );

  const code = (c: string) => <span className="font-mono font-bold text-[#28a745] underline">{c}</span>;

  const gapTable = (title: string, rows: typeof sales) => (
    <div className="mb-3 rounded border border-[#ffc107]">
      <p className="border-b border-[#ffeeba] px-3 py-2 text-[13px] font-bold">{title} <span className="rounded bg-[#ffc107] px-1.5 text-[11px]">{rows.length}</span></p>
      <div className="max-h-56 overflow-auto">
        <table className={tableClass}>
          <thead><tr>{["Vendu le", "Ticket", "Profil", "Vendeur"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.id}><td className={td}>{fr(r.at)} {r.at.slice(11, 16)}</td><td className={td}>{code(r.user)}</td><td className={td}>{nameOf(r.profileId)}</td><td className={td}>{r.seller}</td></tr>)}
            {rows.length === 0 && <tr><td colSpan={4} className="py-4 text-center text-[#6c757d]">Rien à signaler.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      <PageTitle>Inventaire</PageTitle>

      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <b>Période des ventes :</b>
        <select className={inputSm} value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Période des ventes">
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
          <option value="90">90 derniers jours</option>
          <option value="all">Depuis le début</option>
          <option value="dates">Dates précises…</option>
        </select>
        {period === "dates" && <><input type="date" aria-label="Du" className={inputSm} value={from} onChange={(e) => setFrom(e.target.value)} /><input type="date" aria-label="Au" className={inputSm} value={to} onChange={(e) => setTo(e.target.value)} /></>}
        <b>Tickets :</b>
        <select className={inputSm} value={which} onChange={(e) => setWhich(e.target.value as Which)} aria-label="Tickets">
          <option value="all">Tous</option>
          <option value="used">Déjà connectés</option>
          <option value="unused">Jamais connectés</option>
        </select>
        <Btn variant="success" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700); }}><RefreshCw className={`h-3.5 w-3.5 ${spin ? "animate-spin" : ""}`} /> Actualiser</Btn>
        <Btn variant="o-secondary" onClick={exportCsv}><FileSpreadsheet className="h-3.5 w-3.5" /> Exporter (CSV)</Btn>
        <Btn variant="o-secondary" onClick={() => window.print()}><FileDown className="h-3.5 w-3.5" /> Imprimer / PDF</Btn>
        {!help && <Btn variant="o-purple" onClick={() => setHelp(true)}><Compass className="h-3.5 w-3.5" /> Repères MikHmon</Btn>}
      </div>

      <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
        <Box value={shownTickets.length} label="Tickets dans RADIUS" color="#28a745" />
        <Box value={shownTickets.filter((t) => t.state === "neuf").length} label="Jamais utilisés" color="#28a745" />
        <Box value={shownTickets.filter((t) => t.state === "actif").length} label="Sessions actives" color="#17a2b8" />
        <Box value={shownTickets.filter((t) => t.state === "epuise").length} label="Épuisés" color="#dc3545" />
        <Box value={periodSales.length} label={period === "all" ? "Ventes (depuis le début)" : period === "dates" ? "Ventes (dates choisies)" : `Ventes (${period} derniers jours)`} color="#6f42c1" />
        <Box value={money(total)} label="Montant des ventes" color="#6f42c1" />
      </div>

      {help && (
        <div className="rounded border border-[#d6c8f5] bg-[#f3f0ff] p-3 text-[11px]">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#4c2889]"><Compass className="h-3.5 w-3.5" /> Vous venez de MikHmon ? Voici où retrouver vos écrans.</p>
            <button type="button" onClick={() => setHelp(false)} className="text-[#007bff]">Masquer</button>
          </div>
          <div className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-4">
            {HELP.map(([a, b, c]) => <p key={a}><span className="font-mono">{a}</span> → <b>{b}</b> <span className="text-[#6c757d]">{c}</span></p>)}
          </div>
        </div>
      )}

      <div>
        <Tabs items={TABS} value={tab} onChange={setTab} />
        <Card bodyClass="p-3">
          {tab === "stock" && (
            <>
              <p className="mb-2 text-[11px] text-[#6c757d]">Cycle de vie par profil. <b>RADIUS</b> = tickets qui peuvent se connecter ; <b>Console</b> = stock créé ici (dont imprimés) ; <b>En ligne</b> = réserve de vente en ligne ; <b>Vendus</b> = depuis le début.</p>
              <FitWidth width={920}>
                <table className={`${tableClass} text-xs`}>
                  <thead><tr>{["Profil", "RADIUS", "Jamais utilisés", "Actifs", "Bridés", "Épuisés", "Console", "Imprimés", "En ligne", "Vendus", "Montant vendu", "Valeur stock console"].map((h, i) => <th key={h} className={`${th} !px-1.5 ${i && i !== 2 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
                  <tbody>
                    {profiles.map((p) => {
                      const ts = shownTickets.filter((t) => t.profileId === p.id);
                      const n = (f: (t: ConsoleTicket) => boolean) => ts.filter(f).length;
                      const fresh = n((t) => t.state === "neuf");
                      const sold = sales.filter((r) => r.profileId === p.id);
                      const cons = n((t) => t.special);
                      const cell = `${td} !px-1.5 text-right`;
                      return (
                        <tr key={p.id}>
                          <td className={`${td} !px-1.5 font-bold`}>{p.name}</td>
                          <td className={cell}>{ts.length}</td>
                          <td className={`${td} !px-1.5`}><span className="flex items-center gap-1.5"><span className="w-6 text-right">{fresh}</span><span className="h-1.5 w-16 overflow-hidden rounded bg-[#e9ecef]"><span className="block h-full bg-[#11875b]" style={{ width: `${ts.length ? (fresh / ts.length) * 100 : 0}%` }} /></span></span></td>
                          <td className={cell}>{n((t) => t.state === "actif")}</td>
                          <td className={cell}>0</td>
                          <td className={cell}>{n((t) => t.state === "epuise")}</td>
                          <td className={cell}>{cons}</td>
                          <td className={cell}>{n((t) => t.printed)}</td>
                          <td className={cell}>0</td>
                          <td className={cell}>{sold.length}</td>
                          <td className={`${cell} whitespace-nowrap`}>{money(sold.reduce((a, r) => a + r.price, 0))}</td>
                          <td className={`${cell} whitespace-nowrap`}>{money(cons * p.price)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </FitWidth>
            </>
          )}

          {tab === "report" && (
            <>
              <p className="mb-2 text-[11px] text-[#6c757d]">Comme le <b>Selling Report</b> de MikHmon : une ligne par ticket vendu, avec l&apos;adresse IP et la MAC de sa 1re connexion. Cliquez sur un code pour voir son journal.</p>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <div className="inline-flex">
                  {([["day", "Jour"], ["month", "Mois"], ["year", "Année"], ["period", "Période"]] as [Range, string][]).map(([k, l]) => (
                    <Btn key={k} variant={range === k ? "secondary" : "o-secondary"} className="rounded-none first:rounded-l last:rounded-r" onClick={() => setRange(k)}>{l}</Btn>
                  ))}
                </div>
                {range === "period" ? (
                  <><input type="date" aria-label="Du" className={inputSm} value={from} onChange={(e) => setFrom(e.target.value)} /><input type="date" aria-label="Au" className={inputSm} value={to} onChange={(e) => setTo(e.target.value)} /></>
                ) : (
                  <>
                    <Btn variant="o-secondary" size="xs" title="Précédent" aria-label="Précédent" onClick={() => shift(-1)}><ChevronLeft className="h-4 w-4" /></Btn>
                    <input type="date" aria-label="Date" className={inputSm} value={day} onChange={(e) => setDay(e.target.value)} />
                    <Btn variant="o-secondary" size="xs" title="Suivant" aria-label="Suivant" onClick={() => shift(1)}><ChevronRight className="h-4 w-4" /></Btn>
                  </>
                )}
                <select aria-label="Profil" className={inputSm} value={pf} onChange={(e) => setPf(e.target.value)}><option value="">Tous les profils</option>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <input type="search" className={`${inputSm} min-w-[200px] flex-1`} placeholder="Rechercher : code, MAC, IP, vendeur, lot…" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="mb-2 grid max-w-md grid-cols-2 gap-2">
                <Box value={report.length} label={range === "day" ? `Ventes du ${fr(day)}` : "Ventes sur la période"} color="#28a745" />
                <Box value={money(report.reduce((s, r) => s + r.price, 0))} label="Montant (Income)" color="#6f42c1" />
              </div>
              <div className="overflow-x-auto">
                <table className={`${tableClass} min-w-[1100px] text-xs`}>
                  <thead><tr>{["N°", "Date", "Heure", "Utilisateur", "Profil", "Commentaire", "Prix", "Adresse IP", "MAC", "Validité", "Expire le", "Routeur", "Vendeur"].map((h) => <th key={h} className={`${th} !px-1.5`}>{h}</th>)}</tr></thead>
                  <tbody>
                    {report.map((r, i) => (
                      <tr key={r.id}>
                        {[i + 1, fr(r.at), r.at.slice(11, 19), code(r.user), nameOf(r.profileId), r.comment, money(r.price), r.ip, r.mac, r.validity, fr(new Date(day0(r.at) + 86_400_000).toISOString()), routerOf(i), r.seller].map((v, k) => <td key={k} className={`${td} !px-1.5 whitespace-nowrap`}>{v}</td>)}
                      </tr>
                    ))}
                    {report.length === 0 && <tr><td colSpan={13} className="py-6 text-center text-[#6c757d]">Aucune vente pour ces critères.</td></tr>}
                  </tbody>
                </table>
              </div>
              <p className="mt-1 text-[11px] text-[#6c757d]">{report.length} ligne(s)</p>
            </>
          )}

          {tab === "sales" && (
            <div className="space-y-4">
              <p className="text-[11px] text-[#6c757d]">Toutes les ventes de la période (en ligne et revendeurs, chaque ticket compté une fois). <b>{periodSales.length}</b> vente(s) · <b>{money(total)}</b>.</p>
              <div className="flex h-40 items-end gap-1 border-b border-[#dee2e6]">
                {days.map(([d, v]) => (
                  <div key={d} className="flex h-full flex-1 flex-col justify-end" title={`${fr(d)} : ${money(v.total)}`}>
                    <div className="mx-auto w-full max-w-10 rounded-t bg-[#11875b]/80" style={{ height: `${(v.total / maxDay) * 100}%` }} />
                    <span className="text-center text-[9px] text-[#6c757d]">{d.slice(8, 10)}/{d.slice(5, 7)}</span>
                  </div>
                ))}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {summary("Par profil", "Profil", group((r) => nameOf(r.profileId)))}
                {summary("Par vendeur", "Vendeur", group((r) => r.seller))}
                {summary("Par canal", "Canal", group((r) => (r.seller === "Moi (admin)" ? "Vente directe" : "Revendeur")))}
                {summary("Par routeur (routeur de la 1re connexion)", "Routeur", group((r) => routerOf(r.id)))}
              </div>
              <div>
                <h6 className="mb-1 text-sm font-bold">Dernières ventes</h6>
                <div className="overflow-x-auto">
                  <table className={`${tableClass} min-w-[640px]`}>
                    <thead><tr>{["Date", "Ticket", "Profil", "Vendeur", "Prix", "Routeur"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                    <tbody>{periodSales.slice(0, 10).map((r, i) => <tr key={r.id}><td className={td}>{fr(r.at)} {r.at.slice(11, 16)}</td><td className={td}>{code(r.user)}</td><td className={td}>{nameOf(r.profileId)}</td><td className={td}>{r.seller}</td><td className={td}>{money(r.price)}</td><td className={td}>{routerOf(i)}</td></tr>)}</tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "lots" && (
            <>
              <p className="mb-2 text-[11px] text-[#6c757d]">Un <b>lot</b> = les tickets créés ensemble, comme le <b>commentaire</b> (vc-… / up-…) de MikHmon.</p>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <select aria-label="Origine" className={inputSm} value={origin} onChange={(e) => setOrigin(e.target.value)}>
                  <option value="all">Toutes les origines</option>
                  <option value="console">Console (imprimés ici)</option>
                  <option value="radius">RADIUS (créés ensemble)</option>
                  <option value="unit">RADIUS à l&apos;unité</option>
                  <option value="mikhmon">MikHmon (commentaire)</option>
                </select>
                <select aria-label="Profil" className={inputSm} value={pf} onChange={(e) => setPf(e.target.value)}><option value="">Tous les profils</option>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <input type="search" className={inputSm} placeholder="Lot, commentaire, code…" value={lotQ} onChange={(e) => setLotQ(e.target.value)} />
                <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={freshOnly} onChange={(e) => setFreshOnly(e.target.checked)} /> Seulement les lots avec des tickets neufs</label>
              </div>
              <div className="overflow-x-auto">
                <table className={`${tableClass} min-w-[1000px] text-xs`}>
                  <thead><tr>{["Lot / commentaire", "Origine", "Profil", "Créé le", "Tickets", "Jamais utilisés", "Utilisés", "Épuisés", "Vendus", "Montant", "Routeur(s)", ""].map((h) => <th key={h} className={`${th} !px-1.5`}>{h}</th>)}</tr></thead>
                  <tbody>
                    {lots.map((l, i) => {
                      const ts = shownTickets.filter((t) => t.lotId === l.id);
                      const kind = l.count === 1 ? "unit" : "console";
                      const fresh = ts.filter((t) => t.state === "neuf").length;
                      if (origin !== "all" && origin !== kind) return null;
                      if (pf && l.profileId !== pf) return null;
                      if (freshOnly && !fresh) return null;
                      if (lotQ && !`${l.id} ${ts.map((t) => t.user).join(" ")}`.toLowerCase().includes(lotQ.toLowerCase())) return null;
                      const used = ts.length - fresh;
                      const price = profiles.find((p) => p.id === l.profileId)?.price ?? 0;
                      const c = `${td} !px-1.5`;
                      return (
                        <tr key={l.id}>
                          <td className={`${c} font-bold`}>{kind === "unit" ? "À l'unité" : l.id}</td>
                          <td className={c}><span className="rounded bg-[#e9ecef] px-1 text-[10px]">{kind === "unit" ? "À L'UNITÉ" : "CONSOLE"}</span></td>
                          <td className={c}>{nameOf(l.profileId)}</td>
                          <td className={c}>{fr(l.createdAt)}</td>
                          <td className={c}>{ts.length}</td>
                          <td className={c}><span className="flex items-center gap-1.5">{fresh}<span className="h-1.5 w-12 overflow-hidden rounded bg-[#e9ecef]"><span className="block h-full bg-[#11875b]" style={{ width: `${ts.length ? (fresh / ts.length) * 100 : 0}%` }} /></span></span></td>
                          <td className={c}>{used}</td>
                          <td className={c}>{ts.filter((t) => t.state === "epuise").length}</td>
                          <td className={c}>{used}</td>
                          <td className={`${c} whitespace-nowrap`}>{money(used * price)}</td>
                          <td className={c}>{routerOf(i)}</td>
                          <td className={c}><Btn size="xs" variant="o-secondary" onClick={() => setCodes(l.id)}><List className="h-3 w-3" /> Codes</Btn></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "expiry" && (
            <>
              <p className="mb-2 text-[11px] text-[#6c757d]">Tickets en cours dont la <b>validité</b> se termine bientôt — comme l&apos;<b>Expire monitor</b> de MikHmon.</p>
              <div className="mb-2 flex flex-wrap gap-2">
                <select aria-label="Fenêtre" className={inputSm} value={window_} onChange={(e) => setWindow(e.target.value)}>
                  <option value="24">Expirent dans les 24 heures</option>
                  <option value="72">Expirent dans les 3 jours</option>
                  <option value="168">Expirent dans les 7 jours</option>
                </select>
                <select aria-label="Profil" className={inputSm} value={pf} onChange={(e) => setPf(e.target.value)}><option value="">Tous les profils</option>{profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
              </div>
              <div className="overflow-x-auto">
                <table className={`${tableClass} min-w-[820px]`}>
                  <thead><tr>{["Code", "Profil", "1re connexion", "Expire le", "Reste", "Temps consommé", "Données", "État"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {DEMO_SESSIONS.filter((s) => s.validityLeftMin <= Number(window_) * 60 && (!pf || s.profile === nameOf(pf))).sort((a, b) => a.validityLeftMin - b.validityLeftMin).map((s) => (
                      <tr key={s.code}>
                        <td className={td}>{code(s.code)}</td><td className={td}>{s.profile}</td><td className={td}>{s.firstLogin}</td><td className={`${td} font-bold`}>{s.validUntil}</td>
                        <td className={td}>{hm(s.validityLeftMin)}</td><td className={td}>{hm(s.usedMin)}</td><td className={td}>{size(s.usedMb)}</td>
                        <td className={td}><span className="rounded bg-[#28a745] px-1.5 py-0.5 text-[10px] font-bold text-white">en ligne</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === "sellers" && (
            <div className="overflow-x-auto">
              <table className={`${tableClass} min-w-[760px]`}>
                <thead><tr>{["Vendeur", "Ventes", "Montant", "Commission", "Crédit utilisé / plafond", "Dernière vente"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                <tbody>
                  {group((r) => r.seller).map(([name, v]) => {
                    const p = INITIAL_PARTNERS.find((x) => x.name === name);
                    const last = periodSales.filter((r) => r.seller === name).reduce((m, r) => (r.at > m ? r.at : m), "");
                    return (
                      <tr key={name}>
                        <td className={`${td} font-bold`}>{name}</td><td className={td}>{v.n}</td><td className={td}>{money(v.total)}</td>
                        <td className={td}>{p ? `${p.commission} %` : "—"}</td><td className={td}>{p ? `${money(p.creditUsed)} / ${money(p.creditLimit)}` : "—"}</td>
                        <td className={td}>{last ? `${fr(last)} ${last.slice(11, 16)}` : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "gaps" && (
            <>
              <p className="mb-2 text-[11px] text-[#6c757d]">Contrôles de cohérence entre la base (ventes, stock de la console) et RADIUS.</p>
              {gapTable("Vendus mais absents de RADIUS", periodSales.filter((r) => !tickets.some((t) => t.user === r.user)))}
              {gapTable("En stock console mais absents de RADIUS", [])}
            </>
          )}
        </Card>
      </div>

      {codes && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setCodes(null)}>
          <div className="max-h-[80vh] w-full max-w-md overflow-auto rounded bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#dee2e6] px-4 py-2.5"><b>Codes du lot</b><button type="button" aria-label="Fermer" onClick={() => setCodes(null)}><X className="h-4 w-4" /></button></div>
            <table className={tableClass}>
              <thead><tr><th className={th}>Utilisateur</th><th className={th}>Mot de passe</th><th className={th}>Statut</th></tr></thead>
              <tbody>{tickets.filter((t) => t.lotId === codes).map((t) => <tr key={t.id}><td className={`${td} font-mono`}>{t.user}</td><td className={`${td} font-mono`}>{t.password}</td><td className={td}>{t.state === "epuise" ? "épuisé" : t.state}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
