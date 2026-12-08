"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, CircleHelp, Copy, Network, Plug, Plus, RefreshCw, Shield, TriangleAlert, X } from "lucide-react";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, input, labelClass } from "@/components/console/lte";
import { DEMO_ROUTERS } from "@/lib/vpn-data";

const STEPS = [
  <>Vérifiez le <b>nom du site</b> (prérempli) et la version RouterOS. <b>Aucun identifiant</b> à saisir.</>,
  <>Un <b>script RouterOS minimal</b> est généré automatiquement. Collez-le dans le Terminal du routeur.</>,
  <>Le routeur se connecte en ~10 secondes. Le statut passe à <b className="text-[#28a745]">En ligne</b>.</>,
  <>MikHmon peut désormais piloter ce routeur. <b>Aucun slot VPN consommé</b> — c&apos;est inclus dans votre souscription.</>,
];

interface Tunnel { name: string; ros: string }

export default function TunnelPage() {
  const [help, setHelp] = useState(false);
  const [linked, setLinked] = useState<Tunnel[]>([]);
  const [name, setName] = useState("Site GOMBE");
  const [ros, setRos] = useState("v7");
  const [script, setScript] = useState<string | null>(null);
  const [spin, setSpin] = useState(false);

  function connect(site: string, version: string) {
    const clean = site.trim();
    if (!clean) return;
    setLinked((l) => (l.some((t) => t.name === clean) ? l : [...l, { name: clean, ros: version }]));
    // Démonstration : le script définitif (certificat, identifiants du tunnel) sera produit par le serveur.
    setScript(`/interface sstp-client add name=fluxion-mikhmon connect-to=<SERVEUR-VPN> user="${clean.replace(/[^A-Za-z0-9_-]/g, "-")}" password=<MOT-DE-PASSE> disabled=no comment="MikHmon VPN ${version}"`);
  }

  return (
    <div className="space-y-3">
      <PageTitle>Tunnel MikHmon VPN</PageTitle>

      <Btn variant="o-purple" className="rounded-full" aria-expanded={help} onClick={() => setHelp(!help)}><Plug className="h-3.5 w-3.5" /> Aide <ChevronDown className={`h-3.5 w-3.5 ${help ? "rotate-180" : ""}`} /></Btn>
      {help && <p className="rounded border border-[#dee2e6] bg-white p-3 text-xs">Le tunnel MikHmon VPN relie votre routeur au serveur pour que MikHmon puisse le piloter à distance. Il est séparé de vos tunnels VPN payants.</p>}

      <p className="rounded border border-[#d6c8f5] bg-[#f3f0ff] p-3 text-xs leading-relaxed text-[#4c2889]">
        <b>Pourquoi un tunnel ?</b> Vos routeurs se connectent par le réseau de l&apos;opérateur, qui bloque tout ce qui vient de l&apos;extérieur. Un tunnel permet au serveur d&apos;agir <b>tout de suite</b> sur le routeur, par exemple pour <b>déconnecter un client</b> depuis <i>Sessions &amp; conso</i>. Sans tunnel, l&apos;ordre passe par le coordinateur ou l&apos;agent installé sur le routeur, en 30 secondes à 5 minutes. Il ne modifie ni le mode RADIUS, ni le hotspot, ni vos tickets.
      </p>
      <p className="flex gap-2 rounded bg-[#ffc107] px-3 py-2.5 text-xs text-[#1f2d3d]">
        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span><b>L&apos;interopérabilité du parc (MikHmon VPN)</b> est activée sur votre compte : elle recopierait vos tickets MikHmon sur ce routeur. Ajoutez ce tunnel depuis la <Link href="/interop" className="font-bold underline">Console 3</Link>.</span>
      </p>

      <FitWidth width={840}>
        <div className="grid grid-cols-[1.55fr_1fr] items-start gap-3">
          <div className="space-y-3">
            <Card
              title={<span className="flex items-center gap-2 text-[#7c3aed]"><Plug className="h-4 w-4" /> Mes routeurs MikHmon</span>}
              tools={<Btn variant="purple" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700); }}><RefreshCw className={`h-3.5 w-3.5 ${spin ? "animate-spin" : ""}`} /> Rafraîchir</Btn>}
              bodyClass="p-0"
            >
              {linked.length === 0 ? (
                <div className="px-4 py-6 text-center">
                  <p className="flex items-center justify-center gap-2 text-[13px] text-[#6c757d]"><Plug className="h-4 w-4 text-[#7c3aed]" /> Aucun routeur MikHmon connecté encore.</p>
                  <p className="mt-1 text-[11px] text-[#6c757d]">Choisissez-en un dans « Mes routeurs VPN » s&apos;il y est, sinon remplissez le formulaire.</p>
                </div>
              ) : (
                <ul className="divide-y divide-[#dee2e6]">
                  {linked.map((t) => (
                    <li key={t.name} className="flex items-center gap-2 px-4 py-2 text-[13px]">
                      <b>{t.name}</b><span className="text-[11px] text-[#6c757d]">RouterOS {t.ros}</span><span className="ml-auto text-[11px] text-[#b58900]">En attente du routeur</span>
                      <Btn size="xs" variant="o-danger" title="Retirer" aria-label={`Retirer ${t.name}`} onClick={() => setLinked((l) => l.filter((x) => x.name !== t.name))}><X className="h-3.5 w-3.5" /></Btn>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card
              title={<span className="flex items-center gap-2 text-[#17a2b8]"><Network className="h-4 w-4" /> Mes routeurs FLUXIONWIFI VPN <span className="rounded-full bg-[#17a2b8] px-2 text-[11px] font-bold text-white">{DEMO_ROUTERS.length}</span></span>}
              tools={<span className="text-[11px] text-[#6c757d]">Espaces MikHmon VPN : {linked.length} / {DEMO_ROUTERS.length}</span>}
              bodyClass="px-4"
            >
              <ul className="divide-y divide-[#dee2e6]">
                {DEMO_ROUTERS.map((r) => (
                  <li key={r.id} className="flex items-center gap-2 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold">{r.name} <span className="rounded bg-[#e9ecef] px-1 text-[9px]">{r.protocol}</span></p>
                      <p className="font-mono text-[11px] text-[#6c757d]">{r.tunnelIp}</p>
                    </div>
                    <span className={`text-[11px] ${r.state === "online" ? "text-[#28a745]" : "text-[#d39e00]"}`}>● {r.state === "online" ? "En ligne" : "Hors ligne"}</span>
                    <Btn variant="o-purple" disabled={linked.some((t) => t.name === r.name)} onClick={() => connect(r.name, r.ros)}><Plus className="h-3.5 w-3.5" /> MikHmon VPN</Btn>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title={<><Plus className="h-4 w-4" /> Connecter un nouveau routeur</>}>
              <form onSubmit={(e) => { e.preventDefault(); connect(name, ros); }} className="grid grid-cols-[1fr_130px_auto] items-end gap-2">
                <label className={labelClass}>Nom du site<input className={`${input} mt-1 font-normal`} value={name} onChange={(e) => setName(e.target.value)} /></label>
                <label className={labelClass}>Version<select className={`${input} mt-1 font-normal`} value={ros} onChange={(e) => setRos(e.target.value)}><option value="v7">v7</option><option value="v6">v6</option></select></label>
                <Btn type="submit" variant="purple" size="md" className="mb-1"><Plug className="h-4 w-4" /> Connecter ce routeur</Btn>
              </form>
              {script && (
                <div className="mt-2 rounded bg-[#212529] p-3">
                  <code className="block break-all text-[11px] text-[#8ee6a8]">{script}</code>
                  <Btn size="xs" className="mt-2" onClick={() => navigator.clipboard.writeText(script)}><Copy className="h-3 w-3" /> Copier</Btn>
                </div>
              )}
            </Card>
          </div>

          <Card title={<span className="flex items-center gap-2 text-[#7c3aed]"><CircleHelp className="h-4 w-4" /> Comment ça marche ?</span>}>
            <ol className="space-y-3">
              {STEPS.map((step, i) => (
                <li key={i} className="flex gap-2.5 text-xs leading-relaxed">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${i === 3 ? "bg-[#d4edda] text-[#28a745]" : "bg-[#ede9fe] text-[#7c3aed]"}`}>{i === 3 ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 flex gap-1.5 border-t border-[#dee2e6] pt-2 text-[11px] text-[#6c757d]"><Shield className="h-3.5 w-3.5 shrink-0 text-[#7c3aed]" /> Le tunnel utilise un sous-réseau dédié, totalement séparé de vos tunnels VPN payants.</p>
          </Card>
        </div>
      </FitWidth>
    </div>
  );
}
