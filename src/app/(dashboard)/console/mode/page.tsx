"use client";

import { useState } from "react";
import { ArrowLeftRight, Check, Copy, Download, Info, RefreshCw, Cog } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, hint, input, labelClass } from "@/components/console/lte";
import { RemoteState } from "@/components/console/remote-state";
import { DEMO_CONSOLE_ROUTERS } from "@/lib/console-demo";

type Mode = "manual" | "radius" | "ondemand";

const MODES: { key: Mode; label: string; disabled?: boolean }[] = [
  { key: "manual", label: "Manuel (import Mikhmon)" },
  { key: "radius", label: "Tickets pré-créés (RADIUS)" },
  { key: "ondemand", label: "Création à la demande (Désactivé)", disabled: true },
];

export default function ModePage() {
  const { scope } = useConsoleStore();
  const [mode, setMode] = useState<Mode>("radius");
  const [typed, setTyped] = useState<string | null>(null);
  const [interval, setIntervalValue] = useState("30s");
  const [strict, setStrict] = useState(false);
  const [script, setScript] = useState("");
  const [copied, setCopied] = useState("");
  const [spin, setSpin] = useState(false);

  const routerId = typed ?? (scope || DEMO_CONSOLE_ROUTERS[0].name);
  // Démonstration : le vrai script (récupération + planificateur RouterOS) sera produit par le serveur.
  const command = script
    ? `/tool fetch url="https://fluxionwifi.com/api/coordinator/${encodeURIComponent(routerId)}.rsc?interval=${interval}${strict ? "&ssl=strict" : ""}" mode=https dst-path=fluxion-coordinator.rsc; /import fluxion-coordinator.rsc`
    : "";

  function generate() {
    setScript([
      `# Coordinateur de mode FLUXIONWIFI - ${routerId}`,
      "# Démonstration : contenu définitif fourni par le serveur.",
      `/system scheduler add name=fluxion-coordinator interval=${interval} on-event="/system script run fluxion-coordinator"`,
    ].join("\n"));
  }

  async function copy(what: "script" | "command") {
    try {
      await navigator.clipboard.writeText(what === "script" ? script : command);
      setCopied(what);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      /* presse-papiers indisponible */
    }
  }

  function download() {
    const u = URL.createObjectURL(new Blob([script], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = "fluxion-coordinator.rsc";
    a.click();
    URL.revokeObjectURL(u);
  }

  const rows: [string, React.ReactNode][] = [
    ["Routeur", <span key="r" className="font-mono">{routerId}</span>],
    ["Mode désiré (portail)", <span key="m" className="rounded bg-[#17a2b8] px-1.5 py-0.5 text-[11px] font-bold text-white">{MODES.find((m) => m.key === mode)?.label}</span>],
    ["Mode appliqué (routeur)", <span key="a" className="rounded bg-[#6c757d] px-1.5 text-[11px] text-white">—</span>],
    ["Migration en cours", "—"],
    ["Dernière mise à jour", "—"],
    ["Dernière erreur", "—"],
  ];

  return (
    <div className="space-y-3">
      <PageTitle>Coordinateur de mode</PageTitle>

      <p className="flex gap-2 rounded bg-white p-3 text-xs leading-relaxed shadow-sm">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#17a2b8]" />
        <span>Le <b>coordinateur</b> est un petit scheduler installé sur le routeur. Il surveille le <b>mode de création des tickets</b> choisi dans le portail et, à chaque changement, télécharge et applique automatiquement l&apos;installation du mode cible — <b>RADIUS</b> (tickets pré-créés) ou <b>Création à la demande</b> — en synchronisant les tickets. Vous n&apos;avez qu&apos;à l&apos;installer une fois.</span>
      </p>

      <Card title={<span className="flex items-center gap-2 text-sm font-bold"><RefreshCw className="h-4 w-4 text-[#28a745]" /> Agir à distance, sans tunnel</span>} bodyClass="px-4 pb-2 pt-1">
        <p className="py-1 text-[11px] text-[#6c757d]">Le coordinateur lit aussi ses ordres : par lui, la plateforme peut <b>poser ou rétablir un tunnel</b>, <b>exécuter une commande</b> (bouton « Exécuter ») et <b>déconnecter un client</b>, même sans aucun tunnel.</p>
        <ul className="divide-y divide-[#dee2e6]">
          {DEMO_CONSOLE_ROUTERS.filter((r) => r.coordinator).map((r) => (
            <li key={r.id} className="py-1.5"><p className="text-[13px] font-bold">{r.name}</p><RemoteState vpn={r.vpn} coordinator={r.coordinator} /></li>
          ))}
        </ul>
      </Card>

      <FitWidth width={860}>
        <div className="grid grid-cols-[1fr_1.35fr] items-start gap-3">
          <div className="space-y-3">
            <Card
              title={<><RefreshCw className="h-4 w-4" /> État du coordinateur</>}
              tools={<button type="button" title="Actualiser" aria-label="Actualiser" onClick={() => { setSpin(true); setTimeout(() => setSpin(false), 700); }} className="p-1 text-[#6c757d]"><RefreshCw className={`h-4 w-4 ${spin ? "animate-spin" : ""}`} /></button>}
              bodyClass="px-4 py-1"
            >
              <dl className="divide-y divide-[#dee2e6] text-xs">
                {rows.map(([k, v]) => <div key={k} className="grid grid-cols-2 gap-2 py-2"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <p className="flex gap-1.5 py-2 text-[11px] text-[#6c757d]"><Info className="h-3.5 w-3.5 shrink-0" /> Aucun rapport du coordinateur pour l&apos;instant. Installez-le puis attendez un cycle.</p>
            </Card>

            <Card title={<><ArrowLeftRight className="h-4 w-4" /> Changer de mode</>}>
              <p className={`${hint} !mt-0 mb-2`}>Définit le mode désiré du portail. Le coordinateur installé sur le routeur appliquera la migration au prochain cycle.</p>
              <div className="flex flex-col">
                {MODES.map((m) => (
                  <Btn key={m.key} size="md" disabled={m.disabled} variant={mode === m.key ? "primary" : "light"} className="justify-start rounded-none first:rounded-t last:rounded-b" onClick={() => setMode(m.key)}>
                    {mode === m.key && <Check className="h-4 w-4" />} {m.label}
                  </Btn>
                ))}
              </div>
            </Card>
          </div>

          <Card title={<><Download className="h-4 w-4" /> Installer / Mettre à jour le coordinateur</>}>
            <div className="grid grid-cols-[1.6fr_1fr_auto] items-start gap-2">
              <label className={labelClass}>Identifiant du routeur
                <input className={`${input} mt-1 font-normal`} value={routerId} onChange={(e) => setTyped(e.target.value)} />
                <span className={`${hint} block font-normal`}>Doit correspondre à l&apos;identité du routeur (champ « name »).</span>
              </label>
              <label className={labelClass}>Intervalle<input className={`${input} mt-1 font-normal`} value={interval} onChange={(e) => setIntervalValue(e.target.value)} /></label>
              <label className="mt-8 flex items-center gap-1.5 text-xs font-bold"><input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} /> SSL strict</label>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              <Btn variant="success" onClick={generate}><Cog className="h-3.5 w-3.5" /> Générer le script d&apos;installation</Btn>
              <Btn variant="o-secondary" disabled={!script} onClick={() => copy("script")}>{copied === "script" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copier</Btn>
              <Btn variant="o-secondary" disabled={!script} onClick={download}><Download className="h-3.5 w-3.5" /> Télécharger .rsc</Btn>
            </div>

            <p className="mb-1 mt-3 text-xs font-bold">Commande terminal (collez dans New Terminal du routeur) :</p>
            <pre className="min-h-[40px] whitespace-pre-wrap break-all rounded bg-[#212529] p-3 font-mono text-[11px] text-white">{command || "—"}</pre>
            <Btn variant="o-secondary" className="mt-2" disabled={!command} onClick={() => copy("command")}>{copied === "command" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copier la commande</Btn>
            <p className={hint}>Cette commande télécharge l&apos;installeur depuis le cloud et l&apos;importe : le coordinateur et son scheduler sont créés sur le routeur.</p>
            <details className="mt-3 text-xs">
              <summary className="cursor-pointer text-[#007bff]">Voir le script d&apos;installation complet</summary>
              <pre className="mt-2 whitespace-pre-wrap break-all rounded bg-[#212529] p-3 font-mono text-[11px] text-white">{script || "Générez d'abord le script."}</pre>
            </details>
          </Card>
        </div>
      </FitWidth>
    </div>
  );
}
