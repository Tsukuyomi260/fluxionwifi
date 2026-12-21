"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightCircle, ChartArea, ClipboardList, Layers, PieChart, RefreshCw, Route, Server, Wifi } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { Btn, Card, PageTitle, tableClass, td, th } from "@/components/console/lte";
import { DEMO_CONSOLE_ROUTERS, DEMO_SESSIONS } from "@/lib/console-demo";

const LOG = [
  ["11:18", "PQDK", "10.0.0.3", "déconnecté — Lost-Service"],
  ["11:15", "GVXB", "10.0.0.40", "connecté (session active)"],
  ["11:15", "GVXB", "—", "authentification acceptée"],
  ["11:03", "QGWM", "10.0.0.53", "déconnecté — Lost-Service"],
  ["10:48", "LHQD", "10.0.0.5", "authentification acceptée"],
];

function SmallBox({ value, label, link, href, color, icon: Icon }: { value: number; label: string; link: string; href: string; color: string; icon: typeof Wifi }) {
  return (
    <div className="relative overflow-hidden rounded shadow" style={{ background: color }}>
      <div className={`p-3 ${color === "#ffc107" ? "text-[#1f2d3d]" : "text-white"}`}>
        <p className="text-[34px] font-bold leading-none">{value}</p>
        <p className="mt-1 text-[15px]">{label}</p>
      </div>
      <Icon className="absolute right-3 top-3 h-14 w-14 text-black/15" />
      <Link href={href} className="relative flex items-center justify-end gap-1.5 bg-black/10 px-3 py-1 text-[13px] text-white hover:bg-black/20">
        {link} <ArrowRightCircle className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export default function ConsoleDashboard() {
  const { profiles, tickets, scope } = useConsoleStore();
  const [points, setPoints] = useState([5, 0, 2, 0, 3.2, 0, 0.1, 2.7]);

  // Courbe d'exemple actualisée toutes les 15 s, comme le trafic RADIUS.
  useEffect(() => {
    const id = setInterval(() => setPoints((p) => [...p.slice(1), Math.round(Math.random() * 50) / 10]), 15_000);
    return () => clearInterval(id);
  }, []);

  const routers = DEMO_CONSOLE_ROUTERS.filter((r) => !scope || r.name === scope);
  const max = Math.max(5, ...points);
  const xy = points.map((v, i) => [40 + (i * 760) / (points.length - 1), 200 - (v / max) * 180] as const);
  const line = xy.map(([x, y], i) => (i ? `C ${xy[i - 1][0] + 50} ${xy[i - 1][1]}, ${x - 50} ${y}, ${x} ${y}` : `M ${x} ${y}`)).join(" ");
  const refresh = <Btn size="xs" aria-label="Actualiser" onClick={() => setPoints((p) => [...p])}><RefreshCw className="h-3.5 w-3.5" /></Btn>;

  return (
    <div>
      <PageTitle>Tableau de bord</PageTitle>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SmallBox value={tickets.filter((t) => t.state === "neuf").length} label="Tickets en stock" link="Voir le stock" href="/console/stock" color="#17a2b8" icon={Layers} />
        <SmallBox value={DEMO_SESSIONS.length} label="Sessions actives" link="Gérer les connectés" href="/console/online" color="#28a745" icon={Wifi} />
        <SmallBox value={profiles.length} label="Profils" link="Voir les profils" href="/console/profiles" color="#ffc107" icon={Layers} />
        <SmallBox value={routers.filter((r) => r.online).length} label="Routeurs en ligne" link="Voir les routeurs" href="/console/routers" color="#6f42c1" icon={Route} />
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Card title={<><ChartArea className="h-4 w-4" /> Trafic clients (agrégé via RADIUS)</>} tools={<span className="rounded bg-[#28a745] px-1.5 py-0.5 text-[11px] font-bold text-white">{points[points.length - 1].toFixed(2)} Mbps</span>}>
          <svg viewBox="0 0 820 224" className="h-auto w-full" role="img" aria-label="Débit en Mbps">
            {[0, 1, 2, 3, 4, 5].map((g) => (
              <g key={g}>
                <line x1="40" x2="800" y1={200 - g * 36} y2={200 - g * 36} stroke="#e9ecef" />
                <text x="30" y={204 - g * 36} textAnchor="end" fontSize="11" fill="#6c757d">{((g * max) / 5).toFixed(1)}</text>
              </g>
            ))}
            <path d={`${line} L 800 200 L 40 200 Z`} fill="#11875b" opacity="0.15" />
            <path d={line} fill="none" stroke="#11875b" strokeWidth="3" />
            {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#11875b" />)}
            {xy.map(([x], i) => (i % 2 === (points.length - 1) % 2 ? (
              <text key={`t${i}`} x={x} y="216" textAnchor="middle" fontSize="10" fill="#6c757d">{i === points.length - 1 ? "maintenant" : `-${(points.length - 1 - i) * 15} s`}</text>
            ) : null))}
          </svg>
          <p className="mt-2 text-xs text-[#6c757d]">Débit déduit des compteurs d&apos;accounting RADIUS (granularité = interim-update). Ce n&apos;est pas le débit par interface du routeur.</p>
        </Card>

        <Card title={<><Server className="h-4 w-4" /> Routeurs</>} tools={refresh} bodyClass="max-h-[290px] overflow-y-auto">
          <ul>
            {routers.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-2 border-b border-[#dee2e6] px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[13px]">
                    <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${r.online ? "bg-[#28a745]" : "bg-[#dc3545]"}`} />
                    <b>{r.name}</b> <span className="text-[11px] text-[#6c757d]">ROS {r.ros}</span>
                  </p>
                  <p className="text-[11px] text-[#6c757d]">
                    {r.vpn ? <><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#28a745]" />FLUXION VPN <span className="ml-2 mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#28a745]" />Coordinateur</> : <span className="text-[#7c3aed]">Pas d&apos;accès à distance connu</span>}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-[#6c757d]">{r.seen}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Card title={<><ClipboardList className="h-4 w-4" /> Journal de connexion (RADIUS)</>} tools={refresh} bodyClass="max-h-[300px] overflow-auto">
          <table className={tableClass}>
            <thead><tr>{["Heure", "Utilisateur", "IP / MAC", "Événement"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>{LOG.map((l, i) => <tr key={i}><td className={td}>{l[0]}</td><td className={`${td} font-mono font-bold`}>{l[1]}</td><td className={`${td} font-mono text-xs`}>{l[2]}</td><td className={td}>{l[3]}</td></tr>)}</tbody>
          </table>
        </Card>

        <Card title={<><PieChart className="h-4 w-4" /> Stock par profil</>} bodyClass="max-h-[300px] overflow-auto">
          <table className={tableClass}>
            <thead><tr><th className={th}>Profil</th><th className={`${th} text-right`}>Stock</th><th className={`${th} text-right`}>Actifs</th><th className={`${th} text-right`}>Épuisés</th></tr></thead>
            <tbody>
              {profiles.map((p) => {
                const ts = tickets.filter((t) => t.profileId === p.id);
                return (
                  <tr key={p.id}>
                    <td className={`${td} font-bold`}>{p.name}</td>
                    <td className={`${td} text-right`}>{ts.filter((t) => t.state === "neuf").length}</td>
                    <td className={`${td} text-right text-[#28a745]`}>{ts.filter((t) => t.state === "actif").length}</td>
                    <td className={`${td} text-right text-[#dc3545]`}>{ts.filter((t) => t.state === "epuise").length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
