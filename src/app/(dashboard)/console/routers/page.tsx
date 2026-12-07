"use client";

import { useState } from "react";
import { Copy, Eye, List, Lock, Pencil, Plus, RefreshCw, Shuffle, Trash2, X, Zap } from "lucide-react";
import { useRouters } from "@/hooks/use-routers";
import { useConsoleStore } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { RemoteState } from "@/components/console/remote-state";
import { Title, field } from "@/components/console/ui";
import { DEMO_CONSOLE_ROUTERS } from "@/lib/console-demo";

interface Item { id: string; name: string; ros: string; identity: string; online: boolean; traffic: string; vpn: boolean; coordinator: boolean }

const SPACES = 6; // espaces routeur débloqués (démo)

// Routeurs d'exemple affichés tant qu'aucun routeur n'est enregistré.
const DEMO: Item[] = DEMO_CONSOLE_ROUTERS.map((r) => ({
  id: r.id, name: r.name, ros: r.ros, identity: r.name, online: r.online, vpn: r.vpn, coordinator: r.coordinator,
  traffic: `${r.online ? "Trafic actif" : "Aucun trafic récent"} · ${r.seen}`,
}));

export default function RoutersPage() {
  const { routers, loading, deleteRouter, updateRouter, refetch } = useRouters();
  const [demo, setDemo] = useState(DEMO);
  const [name, setName] = useState("");
  const [group, setGroup] = useState("default");
  const [ros, setRos] = useState<"v7" | "v6">("v7");
  const [commands, setCommands] = useState<string[]>([]);
  const { scope, setScope } = useConsoleStore();
  const [edit, setEdit] = useState<{ item: Item; name: string } | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const isDemo = routers.length === 0;
  const items: Item[] = isDemo
    ? demo
    : routers.map((r) => ({ id: r.id, name: r.name, ros: r.model || "RouterOS", identity: r.identity || r.name, online: r.status === "online", traffic: r.status === "online" ? "Trafic actif" : "Aucun trafic récent", vpn: false, coordinator: false }));
  const full = items.length >= SPACES;

  function remove(r: Item) {
    if (!confirm(`Supprimer le routeur ${r.name} ?`)) return;
    if (isDemo) setDemo((l) => l.filter((x) => x.id !== r.id));
    else deleteRouter(r.id);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!edit || !edit.name.trim()) return;
    if (isDemo) setDemo((l) => l.map((x) => (x.id === edit.item.id ? { ...x, name: edit.name.trim() } : x)));
    else await updateRouter(edit.item.id, { name: edit.name.trim() });
    setEdit(null);
  }

  function auto() {
    setName(`FLX-FLU-${String(items.length + 1).padStart(3, "0")}-Site`);
  }

  function generate(e: React.FormEvent) {
    e.preventDefault();
    const id = name.trim().replace(/[^A-Za-z0-9_-]/g, "-");
    if (!id) return setNote("Saisissez le nom du routeur (ou « Auto »).");
    setNote(null);
    const radius = ros === "v7" ? "/radius add service=hotspot address=<IP-RADIUS> secret=<SECRET> require-message-auth=no" : "/radius add service=hotspot address=<IP-RADIUS> secret=<SECRET>";
    setCommands([`/system identity set name="${id}"`, radius, "/ip hotspot profile set [find] use-radius=yes radius-interim-update=1m"]);
  }

  const small = "inline-flex items-center gap-1 rounded border bg-white px-2 py-1 text-[11px] font-semibold";

  return (
    <div className="space-y-3">
      <Title>Routeurs</Title>

      {full && (
        <p className="flex flex-wrap items-center gap-2 rounded-md bg-amber-400 px-3 py-2.5 text-xs text-[#1A1D26]">
          <Lock className="h-3.5 w-3.5" /> <b>Aucun espace routeur disponible.</b> <a href="/finance/billing" className="underline">Payer / débloquer un espace</a>
        </p>
      )}

      <FitWidth width={780}>
        <div className="grid grid-cols-[1.5fr_1fr] items-start gap-3">
          <div className="rounded-md border border-[#E5E7EB] bg-white">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] px-3 py-2.5 text-sm font-semibold text-[#1A1D26]">
              <List className="h-4 w-4" /> Liste des routeurs
              <span className={`ml-auto rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${full ? "bg-red-600" : "bg-emerald-600"}`}>{items.length} / {SPACES} routeur(s)</span>
              <button aria-label="Actualiser" onClick={() => refetch()} className="rounded p-1 text-[#6B7280] hover:bg-[#F3F4F6]"><RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /></button>
            </div>
            <ul className="space-y-1.5 p-2">
              {items.map((r) => (
                <li key={r.id} className={`flex items-center justify-between gap-2 rounded border border-[#E5E7EB] border-l-4 px-3 py-2 ${r.online ? "border-l-emerald-500" : "border-l-red-500"}`}>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#1A1D26]">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${r.online ? "bg-emerald-500" : "bg-red-500"}`} />
                      <span className="truncate">{r.name}</span>
                      <span className="rounded bg-[#EEF0F3] px-1 text-[9px] font-bold">RADIUS</span>
                    </p>
                    <p className="text-[10px] font-semibold text-[#374151]">ROS {r.ros}</p>
                    <p className="font-mono text-[10px] text-[#9CA3AF]">{r.identity}</p>
                    <p className={`text-[10px] ${r.online ? "text-emerald-600" : "text-red-600"}`}>{r.traffic}</p>
                    <RemoteState vpn={r.vpn} coordinator={r.coordinator} />
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button title="Limiter la console à ce routeur" aria-pressed={scope === r.name} onClick={() => setScope(scope === r.name ? "" : r.name)} className={`${small} ${scope === r.name ? "!bg-[#6c757d] !text-white border-[#6c757d]" : "border-[#6c757d] text-[#4B5563]"}`}><Eye className="h-3 w-3" /> Voir</button>
                    <button onClick={() => setEdit({ item: r, name: r.name })} className={`${small} border-cyan-500 text-cyan-700`}><Pencil className="h-3 w-3" /> Modifier</button>
                    <button aria-label={`Supprimer ${r.name}`} onClick={() => remove(r)} className={`${small} border-red-300 text-red-600`}><Trash2 className="h-3 w-3" /></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-md border border-[#E5E7EB] bg-white">
            <p className="flex items-center gap-2 bg-[#0D6EFD] px-3 py-2.5 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Ajouter un routeur</p>
            <form onSubmit={generate} className="space-y-3 p-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1A1D26]" htmlFor="r-name">Nom du routeur (identité / NAS-Identifier)</label>
                <div className="flex gap-1.5">
                  <input id="r-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="ex: EMMAWIFI" className={field} />
                  <button type="button" onClick={auto} className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border border-[#D1D5DB] px-2.5 text-xs font-semibold"><Shuffle className="h-3.5 w-3.5" /> Auto</button>
                </div>
                <p className="mt-1 text-[10px] text-[#6B7280]">Devient l&apos;identité RouterOS et l&apos;identifiant RADIUS.</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs font-bold text-[#1A1D26]">Groupe<input value={group} onChange={(e) => setGroup(e.target.value)} className={`${field} mt-1 font-normal`} /></label>
                <label className="text-xs font-bold text-[#1A1D26]">RouterOS<select value={ros} onChange={(e) => setRos(e.target.value as "v7" | "v6")} className={`${field} mt-1 font-normal`}><option value="v7">v7</option><option value="v6">v6</option></select></label>
              </div>
              {note && <p className="text-xs text-red-600">{note}</p>}
              <button className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"><Zap className="h-4 w-4" /> Générer les 3 commandes</button>
              {commands.map((c, i) => (
                <div key={c} className="rounded bg-[#0F172A] p-2">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-slate-400">Commande {i + 1}<button type="button" onClick={() => navigator.clipboard.writeText(c)} className="inline-flex items-center gap-1 text-white"><Copy className="h-3 w-3" /> Copier</button></div>
                  <code className="block break-all text-[10px] text-emerald-300">{c}</code>
                </div>
              ))}
              {commands.length > 0 && <p className="text-[10px] text-[#6B7280]">L&apos;adresse du serveur RADIUS et le secret seront remplis automatiquement avec la partie technique.</p>}
            </form>
          </div>
        </div>
      </FitWidth>

      {edit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setEdit(null)}>
          <div className="w-full max-w-sm rounded-xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between"><b className="text-sm">Modifier le routeur</b><button aria-label="Fermer" onClick={() => setEdit(null)}><X className="h-4 w-4" /></button></div>
            {edit && (
              <form onSubmit={saveEdit} className="space-y-3">
                <input aria-label="Nom du routeur" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className={field} />
                <button className="h-10 w-full rounded-lg bg-cyan-600 text-sm font-bold text-white">Enregistrer</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
