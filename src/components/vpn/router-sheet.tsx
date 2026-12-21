"use client";

// Fiche d'un routeur : diagnostic, maintenance, antennes, accès et suspension.

import { useState } from "react";
import {
  Activity, ArrowLeft, Ban, Bot, Copy, Cpu, Download, Eraser, EyeOff, FileCode2, Fingerprint, Gauge, HeartPulse, Hourglass, KeyRound,
  Leaf, List, Monitor, Network, Paintbrush, PlayCircle, Power, Radio, RefreshCw, RotateCcw, SlidersHorizontal, Stethoscope,
  Terminal, Ticket, TriangleAlert, Unlock, Wand2, Wrench, X, type LucideIcon,
} from "lucide-react";
import { RouterAntennas } from "@/components/vpn/antenna-popups";
import { useStored } from "@/components/console/ui";
import { SERVER, type VpnRouterRow } from "@/lib/vpn-data";

type Tone = "teal" | "green" | "cyan" | "amber" | "navy" | "red";
const TONES: Record<Tone, { icon: string; card: string; title: string }> = {
  teal: { icon: "bg-[color:var(--vpn-accent)]", card: "border-[color:var(--vpn-accent)]/25 bg-white", title: "text-[#0E7C8E]" },
  green: { icon: "bg-emerald-600", card: "border-emerald-200 bg-emerald-50", title: "text-emerald-700" },
  cyan: { icon: "bg-cyan-600", card: "border-cyan-200 bg-cyan-50", title: "text-cyan-700" },
  amber: { icon: "bg-amber-600", card: "border-amber-200 bg-amber-50", title: "text-amber-700" },
  navy: { icon: "bg-indigo-900", card: "border-indigo-200 bg-indigo-50", title: "text-indigo-900" },
  red: { icon: "bg-red-600", card: "border-red-200 bg-red-50", title: "text-red-700" },
};

interface Item { label: string; sub: string; icon: LucideIcon; run: () => void; tone?: Tone }
interface Group { title: string; tone: Tone; items: Item[] }

type Action = [string, string, LucideIcon, Tone?];
const MAINTENANCE: { title: string; tone: Tone; actions: Action[] }[] = [
  { title: "Diagnostic", tone: "teal", actions: [["Diagnostic global", "pannes et solutions", Stethoscope], ["Réglages", "notes et automatismes", SlidersHorizontal], ["Durée des tickets", "tickets qui durent trop", Hourglass]] },
  { title: "Entretien courant", tone: "green", actions: [["Désencombrer", "routeur lent ou muet", Leaf], ["Libérer de la place", "trop de ventes en mémoire", Paintbrush], ["Tickets usés", "les supprimer", Ticket], ["Corriger un réglage", "heure, coupures, vitesse…", Wrench], ["Page de connexion", "lente ou bloquée", Wand2]] },
  { title: "Antennes du routeur", tone: "cyan", actions: [["Ranger les antennes", "retirer les anciennes", Paintbrush], ["Reconnaître", "marque et modèle", Fingerprint]] },
  { title: "Redémarrage et mises à jour", tone: "amber", actions: [["Redémarrer", "coupe Internet 1 à 2 min", Power], ["Mise à jour interne", "coupe Internet 1 à 2 min", Cpu], ["Mise à jour", "coupe Internet 2 à 4 min", Download]] },
  { title: "Configuration", tone: "amber", actions: [["Mode avancé", "routeur neuf bridé", Unlock], ["Configurer", "routeur neuf ou effacé", SlidersHorizontal], ["Multi-connexion", "box + 4G, quotas", Network, "navy"], ["Adresse IP", "changer sans rien casser", Network, "navy"], ["Masquer", "caché du fournisseur", EyeOff], ["Reconnecter", "routeur hors ligne", RefreshCw, "navy"]] },
  { title: "FLUXIONWIFI sur ce routeur", tone: "amber", actions: [["Désinstaller", "automatismes FLUXIONWIFI", Eraser, "red"], ["Réinitialiser FLUXIONWIFI", "sans toucher au réseau", RotateCcw]] },
  { title: "Réinstaller ou effacer le routeur", tone: "red", actions: [["Réinstaller", "usine puis installation", RefreshCw], ["Tout effacer", "retour à l'état d'achat", TriangleAlert]] },
];
export const MAINTENANCE_COUNT = MAINTENANCE.reduce((n, g) => n + g.actions.length, 0);

const BLOCKS = ["Internet des clients", "Accès au routeur (WinBox, Web)", "Wi-Fi (sans-fil)"];

function Shell({ title, sub, onClose, onBack, children }: { title: string; sub: string; onClose: () => void; onBack?: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
      <div className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-[#EAF7F9] text-slate-800 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between gap-3 bg-[color:var(--vpn-accent)] px-4 py-3 text-white">
          <div className="min-w-0">
            {onBack && <button type="button" onClick={onBack} className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold"><ArrowLeft className="h-3 w-3" /> Retour</button>}
            <p className="truncate font-bold">{title}</p>
            <p className="truncate font-mono text-xs opacity-90">{sub}</p>
          </div>
          <button type="button" aria-label="Fermer" onClick={onClose} className="shrink-0 rounded-lg bg-white/20 p-1.5"><X className="h-4 w-4" /></button>
        </div>
        <div className="overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

function Groups({ groups }: { groups: Group[] }) {
  return (
    <>
      {groups.map((g) => (
        <div key={g.title} className="mb-4">
          <p className={`mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${TONES[g.tone].title}`}><Activity className="h-3 w-3" /> {g.title}</p>
          <div className="space-y-2">
            {g.items.map((it) => {
              const tone = TONES[it.tone ?? g.tone];
              return (
                <button key={it.label} type="button" onClick={it.run} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-shadow hover:shadow-md ${tone.card}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${tone.icon}`}><it.icon className="h-4 w-4" /></span>
                  <span className="min-w-0"><span className="block text-sm font-bold">{it.label}</span><span className="block text-xs text-slate-500">{it.sub}</span></span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}

export function RouterSheet({ router, onClose, onShowAll }: { router: VpnRouterRow; onClose: () => void; onShowAll: () => void }) {
  const [view, setView] = useState<"menu" | "maintenance" | "suspend">("menu");
  const [confirmation, setConfirmation] = useState<[string, string] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [antennas, setAntennas] = useState(false);
  const [suspended, setSuspended] = useStored<Record<string, string[]>>("fluxion-router-suspended", {});
  const [blocks, setBlocks] = useState<string[]>(BLOCKS);
  const blocked = suspended[router.id];

  const later = (what: string) => () => setNote(`${what} : disponible dès que le serveur VPN sera branché.`);
  const copy = (text: string, done: string) => () => { navigator.clipboard.writeText(text).then(() => setNote(done), () => setNote("Copie impossible.")); };
  const info = `${router.name} · ${router.tunnelIp} · WinBox ${SERVER.endpoint}:${router.winboxPort} · ${router.protocol} ${router.ros}`;
  const short = `/tool fetch url="https://www.fluxionwifi.com/r/${router.id}" dst-path=fluxion.rsc; /import fluxion.rsc`;
  const status = note && <p role="status" className="mb-3 rounded-lg bg-white px-3 py-2 text-sm text-slate-600">{note}</p>;

  if (view === "maintenance") {
    const groups: Group[] = MAINTENANCE.map((g) => ({
      title: g.title,
      tone: g.tone,
      items: g.actions.map(([label, sub, icon, tone]) => ({ label, sub, icon, tone, run: () => { setNote(null); setConfirmation([label, sub]); } })),
    }));
    return (
      <Shell title="Maintenance" sub={`${router.name} · ${router.tunnelIp}`} onClose={onClose} onBack={() => { setView("menu"); setConfirmation(null); setNote(null); }}>
        <p className="mb-3 rounded-lg border-l-4 border-[color:var(--vpn-accent)] bg-white px-3 py-2 text-sm text-slate-600">Opérations guidées, avec garde-fous. Chacune demande une confirmation avant d&apos;agir.</p>
        {status}
        <Groups groups={groups} />
        {confirmation && (
          <div className="sticky bottom-0 rounded-xl border border-slate-200 bg-white p-3 shadow-xl" role="alertdialog" aria-label={confirmation[0]}>
            <p className="text-sm font-bold">{confirmation[0]} ?</p>
            <p className="mb-2 text-xs text-slate-500">{confirmation[1]} · {router.name}</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmation(null)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Annuler</button>
              <button type="button" onClick={() => { later(confirmation[0])(); setConfirmation(null); }} className="rounded-lg bg-[color:var(--vpn-accent)] px-3 py-1.5 text-sm font-bold text-white">Confirmer</button>
            </div>
          </div>
        )}
      </Shell>
    );
  }

  if (view === "suspend") {
    return (
      <Shell title="Suspendre le routeur" sub={`${router.name} · ${router.tunnelIp}`} onClose={onClose} onBack={() => setView("menu")}>
        <p className="mb-3 text-sm text-slate-600">Pour un revendeur qui n&apos;a pas payé. Choisissez ce qui doit être bloqué.</p>
        <div className="space-y-2">
          {BLOCKS.map((b) => (
            <label key={b} className="flex items-center gap-3 rounded-xl border border-red-200 bg-white px-3 py-3 text-sm font-semibold">
              <input type="checkbox" checked={blocks.includes(b)} onChange={(e) => setBlocks(e.target.checked ? [...blocks, b] : blocks.filter((x) => x !== b))} className="h-4 w-4 accent-red-600" /> {b}
            </label>
          ))}
        </div>
        <button type="button" disabled={blocks.length === 0} onClick={() => { setSuspended({ ...suspended, [router.id]: blocks }); setView("menu"); setNote("Suspension notée. Le blocage réel sur le routeur s'appliquera avec le serveur VPN."); }} className="mt-3 w-full rounded-xl bg-red-600 py-3 text-sm font-bold text-white disabled:opacity-50">Suspendre</button>
      </Shell>
    );
  }

  const groups: Group[] = [
    { title: "Diagnostic et maintenance", tone: "teal", items: [
      { label: "Diagnostic global", sub: "pannes et solutions", icon: Stethoscope, run: later("Diagnostic global") },
      { label: "Agent Réseau", sub: "posez votre question", icon: Bot, run: later("Agent Réseau") },
      { label: "Maintenance", sub: `${MAINTENANCE_COUNT} actions d'entretien`, icon: Wrench, run: () => { setNote(null); setView("maintenance"); } },
    ] },
    { title: "Antennes", tone: "cyan", items: [
      { label: "Antennes", sub: `${router.antennas.length} · voir, ajouter`, icon: Radio, run: () => setAntennas(true) },
      { label: "Surveillance", sub: "alerte si une antenne tombe", icon: HeartPulse, run: later("Surveillance") },
    ] },
    { title: "Accès et outils", tone: "navy", items: [
      { label: "MikHmon en ligne", sub: "ce routeur", icon: Gauge, run: later("MikHmon en ligne") },
      { label: "WinBox en ligne", sub: "WebFig · ce routeur", icon: Monitor, run: later("WinBox en ligne") },
      { label: "MikHmon PPPoE", sub: "abonnés PPPoE", icon: KeyRound, run: later("MikHmon PPPoE") },
      { label: "Copier les infos", sub: "pour l'assistance", icon: Copy, run: copy(info, "Informations copiées.") },
      { label: "Copier la commande courte", sub: "à coller dans le terminal du routeur", icon: Terminal, run: copy(short, "Commande copiée. Elle répondra dès que le serveur sera branché.") },
      { label: "Code d'installation", sub: "pour reconnecter le routeur", icon: FileCode2, run: later("Code d'installation") },
      { label: "Toutes les antennes", sub: "tous les routeurs", icon: Radio, run: onShowAll },
      { label: "Tous mes routeurs", sub: "voir la liste", icon: List, run: onClose },
    ] },
    { title: "Revendeur impayé", tone: "red", items: [
      blocked
        ? { label: "Réactiver le routeur", sub: `bloqué : ${blocked.join(", ")}`, icon: PlayCircle, run: () => { const rest = { ...suspended }; delete rest[router.id]; setSuspended(rest); setNote("Routeur réactivé."); } }
        : { label: "Suspendre le routeur", sub: "internet, accès routeur, Wi-Fi", icon: Ban, run: () => { setNote(null); setBlocks(BLOCKS); setView("suspend"); } },
    ] },
  ];
  return (
    <Shell title={router.name} sub={router.tunnelIp} onClose={onClose}>
      {(blocked || router.state === "suspended") && <p className="mb-3 rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-700">Suspendu — {blocked ? blocked.join(", ") : router.suspendedReason}</p>}
      {antennas && <RouterAntennas router={router} onClose={() => setAntennas(false)} />}
      {status}
      <Groups groups={groups} />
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
            <button type="button" onClick={() => setNote("L'ouverture à distance sera active avec le serveur VPN.")} className="mt-2 w-full rounded-lg bg-[color:var(--vpn-accent)] py-2 text-sm font-bold text-white">Ouvrir l&apos;antenne</button>
          </div>
        ))}
        {list.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Aucune antenne.</p>}
      </div>
    </Shell>
  );
}
