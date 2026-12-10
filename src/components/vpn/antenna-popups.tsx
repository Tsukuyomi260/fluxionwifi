"use client";

// Antennes d'un routeur : recherche, ajout, modification et déblocage d'un CPE MikroTik.

import { useState } from "react";
import { Pencil, ShieldOff, Trash2 } from "lucide-react";
import { Code, CopyButton, Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";
import { useStored } from "@/components/console/ui";
import type { VpnRouterRow } from "@/lib/vpn-data";

interface Antenna { name: string; brand: string; ip: string; port: string; parent: string; protocol: string; autoRoute: boolean }

const EMPTY: Antenna = { name: "", brand: "Ubiquiti", ip: "", port: "", parent: "", protocol: "http", autoRoute: true };
const SERVER_NOTE = "sera actif dès que le serveur VPN sera branché.";

function Fields({ value, parents, onChange }: { value: Antenna; parents: string[]; onChange: (a: Antenna) => void }) {
  const set = (k: keyof Antenna) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className={popLabel}>Nom<input required value={value.name} onChange={set("name")} placeholder="ex. Secteur Nord" className={`${popField} mt-1 font-normal`} /></label>
      <label className={popLabel}>IP LAN<input required value={value.ip} onChange={set("ip")} placeholder="192.168.88.10" pattern="(\d{1,3}\.){3}\d{1,3}" className={`${popField} mt-1 font-normal`} /></label>
      <label className={popLabel}>Marque<select value={value.brand} onChange={set("brand")} className={`${popField} mt-1 font-normal`}>{["Ubiquiti", "MikroTik", "TP-Link", "Tenda", "Autre"].map((b) => <option key={b}>{b}</option>)}</select></label>
      <label className={popLabel}>Port<input value={value.port} onChange={set("port")} placeholder="auto" className={`${popField} mt-1 font-normal`} /></label>
      <label className={popLabel}>Rattachée à<select value={value.parent} onChange={set("parent")} className={`${popField} mt-1 font-normal`}><option value="">Le routeur (par défaut)</option>{parents.map((p) => <option key={p}>{p}</option>)}</select></label>
      <label className={popLabel}>Protocole<select value={value.protocol} onChange={set("protocol")} className={`${popField} mt-1 font-normal`}><option>http</option><option>https</option></select></label>
      <label className="flex items-center gap-2 text-xs sm:col-span-2"><input type="checkbox" checked={value.autoRoute} onChange={(e) => onChange({ ...value, autoRoute: e.target.checked })} className="accent-sky-500" /> Router automatiquement si l&apos;IP est hors du réseau du routeur</label>
    </div>
  );
}

function MikrotikFix({ antenna, onClose }: { antenna: Antenna; onClose: () => void }) {
  const [note, setNote] = useState("");
  const script = `/ip firewall nat add chain=srcnat dst-address=${antenna.ip} action=masquerade comment="FLUXION antenne"`;
  return (
    <Popup title={`Déblocage MikroTik — ${antenna.name}`} onClose={onClose}>
      <p className="text-xs text-slate-400">Le pare-feu d&apos;un CPE MikroTik ignore ce qui ne vient pas de son réseau local : l&apos;accès distant est alors bloqué.</p>
      <form onSubmit={(e) => { e.preventDefault(); setNote(`Le déblocage automatique ${SERVER_NOTE}`); }} className="space-y-2">
        <label className={popLabel}>Utilisateur du CPE<input defaultValue="admin" autoComplete="off" className={`${popField} mt-1 font-normal`} /></label>
        <label className={popLabel}>Mot de passe du CPE<input type="password" autoComplete="off" placeholder="(vide = défaut usine)" className={`${popField} mt-1 font-normal`} /></label>
        <button type="submit" className={`${popPrimary} w-full`}>Débloquer &amp; re-tester</button>
      </form>
      {note && <p role="status" className="text-xs text-amber-300">{note}</p>}
      <p className="text-xs font-bold">Ou à la main, sur le routeur principal :</p>
      <Code>{script}</Code>
      <div className="flex justify-end gap-2"><CopyButton text={script} /><button type="button" onClick={onClose} className={popGhost}>Fermer</button></div>
    </Popup>
  );
}

export function RouterAntennas({ router, onClose }: { router: VpnRouterRow; onClose: () => void }) {
  const [list, setList] = useStored<Antenna[]>(`fluxion-antennas-${router.id}`, router.antennas.map((name) => ({ ...EMPTY, name })));
  const [advanced, setAdvanced] = useState(false);
  const [draft, setDraft] = useState<Antenna>(EMPTY);
  const [editing, setEditing] = useState<{ index: number; value: Antenna } | null>(null);
  const [fix, setFix] = useState<Antenna | null>(null);
  const [note, setNote] = useState("");
  const later = (what: string) => () => setNote(`${what} ${SERVER_NOTE}`);

  return (
    <Popup title={`Antennes — ${router.name}`} onClose={onClose} wide>
      <p className="text-xs text-slate-400">Ajoutez les antennes posées sur le réseau de ce routeur pour les ouvrir à distance.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={later("La recherche d'équipements")} className={popPrimary}>Rechercher les équipements</button>
        <button type="button" aria-expanded={advanced} onClick={() => setAdvanced(!advanced)} className={popGhost}>Réglages avancés</button>
      </div>
      {advanced && (
        <div className="flex flex-wrap gap-2">
          {["Découvrir", "Sonder (~10s)", "Tester tout", "Scan de plage", "Nettoyer les résidus"].map((a) => <button key={a} type="button" onClick={later(`« ${a} »`)} className={popGhost}>{a}</button>)}
        </div>
      )}
      {note && <p role="status" className="text-xs text-amber-300">{note}</p>}

      <ul className="space-y-1">
        {list.length === 0 && <li className="text-sm text-slate-400">Aucune antenne.</li>}
        {list.map((a, i) => (
          <li key={`${a.name}-${i}`} className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
            <span className="mr-auto"><b>{a.name}</b> <span className="text-xs text-slate-400">{a.ip || "IP à renseigner"}</span></span>
            <button type="button" aria-label="Déblocage MikroTik" title="Déblocage MikroTik" onClick={() => setFix(a)} className="rounded p-1 hover:bg-white/10"><ShieldOff className="h-4 w-4 text-amber-300" /></button>
            <button type="button" aria-label="Modifier l'antenne" title="Modifier l'antenne" onClick={() => setEditing({ index: i, value: a })} className="rounded p-1 hover:bg-white/10"><Pencil className="h-4 w-4" /></button>
            <button type="button" aria-label="Supprimer l'antenne" title="Supprimer" onClick={() => { if (confirm(`Retirer l'antenne « ${a.name} » ?`)) setList(list.filter((_, j) => j !== i)); }} className="rounded p-1 hover:bg-white/10"><Trash2 className="h-4 w-4 text-rose-400" /></button>
          </li>
        ))}
      </ul>

      <form onSubmit={(e) => { e.preventDefault(); setList([...list, draft]); setDraft(EMPTY); }} className="space-y-2 rounded-xl border border-white/10 p-3">
        <p className="text-sm font-bold">Nouvelle antenne</p>
        <Fields value={draft} parents={list.map((a) => a.name)} onChange={setDraft} />
        <button type="submit" className={popPrimary}>Ajouter &amp; configurer</button>
      </form>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={later("L'actualisation")} className={popGhost}>Actualiser</button>
        <button type="button" onClick={onClose} className={popGhost}>Fermer</button>
      </div>

      {editing && (
        <Popup title="Modifier l'antenne" onClose={() => setEditing(null)}>
          <form onSubmit={(e) => { e.preventDefault(); setList(list.map((a, i) => (i === editing.index ? editing.value : a))); setEditing(null); }} className="space-y-3">
            <Fields value={editing.value} parents={list.filter((_, i) => i !== editing.index).map((a) => a.name)} onChange={(value) => setEditing({ ...editing, value })} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className={popGhost}>Annuler</button>
              <button type="submit" className={popPrimary}>Enregistrer</button>
            </div>
          </form>
        </Popup>
      )}
      {fix && <MikrotikFix antenna={fix} onClose={() => setFix(null)} />}
    </Popup>
  );
}
