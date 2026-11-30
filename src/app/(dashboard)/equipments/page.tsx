"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, SatelliteDish, Trash2, X } from "lucide-react";
import { useCurrency } from "@/hooks/use-currency";

type Kind = "Starlink" | "Konnect" | "VSAT" | "Fibre" | "4G/5G" | "Autre";
type Status = "En service" | "Hors service" | "En panne";

interface Equipment {
  id: string;
  name: string;
  kind: Kind;
  site: string;
  serial: string;
  monthlyCost: number;
  renewal: string; // AAAA-MM-JJ
  status: Status;
}

const KINDS: Kind[] = ["Starlink", "Konnect", "VSAT", "Fibre", "4G/5G", "Autre"];
const STATUSES: Status[] = ["En service", "Hors service", "En panne"];
const KEY = "fluxion-equipments";

// Exemples affichés tant que la base n'est pas branchée.
const SEED: Equipment[] = [
  { id: "e1", name: "Starlink siège", kind: "Starlink", site: "Site Gombe", serial: "KIT-0001", monthlyCost: 110000, renewal: "2026-12-05", status: "En service" },
  { id: "e2", name: "Konnect secours", kind: "Konnect", site: "Site Limete", serial: "KNT-0002", monthlyCost: 85000, renewal: "2026-12-20", status: "En service" },
  { id: "e3", name: "VSAT Matadi", kind: "VSAT", site: "Site Matadi", serial: "VST-0003", monthlyCost: 240000, renewal: "2026-11-25", status: "En panne" },
];

const EMPTY = { name: "", kind: "Starlink" as Kind, site: "", serial: "", monthlyCost: "", renewal: "", status: "En service" as Status };

function addMonth(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString().slice(0, 10);
}

export default function EquipmentsPage() {
  const { currency } = useCurrency();
  const [items, setItems] = useState<Equipment[]>(SEED);
  const [today, setToday] = useState<number | null>(null);
  const [filter, setFilter] = useState<Kind | "Tous">("Tous");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    const id = setTimeout(() => {
      setToday(Date.now());
      try {
        const v = localStorage.getItem(KEY);
        if (v) setItems(JSON.parse(v));
      } catch {
        /* stockage indisponible */
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  function save(next: Equipment[]) {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* stockage indisponible */
    }
  }

  const daysLeft = (iso: string) => (today === null || !iso ? null : Math.ceil((Date.parse(`${iso}T23:59:59`) - today) / 86_400_000));
  const fmt = (n: number) => `${n.toLocaleString("fr-FR")} ${currency}`;
  const shown = filter === "Tous" ? items : items.filter((e) => e.kind === filter);
  const due = items.filter((e) => { const d = daysLeft(e.renewal); return d !== null && d <= 7; });
  const total = items.reduce((n, e) => n + e.monthlyCost, 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    save([...items, { ...form, id: `e${items.length + 1}-${form.name}`, name: form.name.trim(), monthlyCost: Number(form.monthlyCost) || 0 }]);
    setForm(EMPTY);
    setOpen(false);
  }

  const input = "w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2.5 text-sm text-[#1A1D26] focus:border-[#2B7FFF] focus:outline-none";

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[#1A1D26]"><SatelliteDish className="h-6 w-6 text-[#2B7FFF]" /> Équipements fournisseurs d&apos;accès</h1>
          <p className="text-sm text-[#6B7280]">Starlink, Konnect, VSAT, fibre : abonnements, échéances et état.</p>
        </div>
        <button onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2B7FFF] px-4 text-sm font-semibold text-white hover:bg-[#1A6BE6]"><Plus className="h-4 w-4" /> Ajouter un équipement</button>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Équipements", String(items.length)],
          ["En service", String(items.filter((e) => e.status === "En service").length)],
          ["Échéances ≤ 7 jours", String(due.length)],
          ["Coût mensuel", fmt(total)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[#E8ECF1] bg-white p-4">
            <p className="text-xs text-[#6B7280]">{label}</p>
            <p className="mt-1 text-xl font-bold text-[#1A1D26]">{value}</p>
          </div>
        ))}
      </div>

      {due.length > 0 && (
        <p className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0" /> À renouveler : {due.map((e) => e.name).join(", ")}.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {(["Tous", ...KINDS] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${filter === k ? "bg-[#0B1E4D] text-white" : "border border-[#E8ECF1] bg-white text-[#374151]"}`}>{k}</button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((e) => {
          const d = daysLeft(e.renewal);
          return (
            <div key={e.id} className="rounded-xl border border-[#E8ECF1] bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1A1D26]">{e.name}</p>
                  <p className="text-xs text-[#6B7280]">{e.kind} · {e.site || "Site non précisé"}</p>
                </div>
                <select value={e.status} onChange={(ev) => save(items.map((x) => (x.id === e.id ? { ...x, status: ev.target.value as Status } : x)))} className={`rounded-lg px-2 py-1 text-xs font-bold ${e.status === "En service" ? "bg-emerald-50 text-emerald-700" : e.status === "En panne" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <dl className="mt-3 space-y-1 text-xs text-[#374151]">
                <div className="flex justify-between"><dt className="text-[#6B7280]">N° de série / kit</dt><dd className="font-mono">{e.serial || "—"}</dd></div>
                <div className="flex justify-between"><dt className="text-[#6B7280]">Abonnement mensuel</dt><dd className="font-semibold">{fmt(e.monthlyCost)}</dd></div>
                <div className="flex justify-between"><dt className="text-[#6B7280]">Échéance</dt>
                  <dd className={`font-semibold ${d !== null && d <= 7 ? "text-red-600" : ""}`}>
                    {e.renewal ? e.renewal.split("-").reverse().join("/") : "—"}{d !== null && (d < 0 ? " (expiré)" : ` (${d} j)`)}
                  </dd>
                </div>
              </dl>
              <div className="mt-3 flex gap-2">
                <button disabled={!e.renewal} onClick={() => save(items.map((x) => (x.id === e.id ? { ...x, renewal: addMonth(x.renewal) } : x)))} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2B7FFF] px-3 py-2 text-xs font-semibold text-[#2B7FFF] hover:bg-[#EBF2FF] disabled:opacity-40">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Marquer 1 mois payé
                </button>
                <button aria-label="Supprimer" onClick={() => { if (confirm(`Supprimer « ${e.name} » ?`)) save(items.filter((x) => x.id !== e.id)); }} className="rounded-lg border border-[#E8ECF1] px-2.5 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          );
        })}
        {shown.length === 0 && <p className="col-span-full py-8 text-center text-sm text-[#9CA3AF]">Aucun équipement dans cette catégorie.</p>}
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-3 rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1D26]">Nouvel équipement</h3>
              <button type="button" aria-label="Fermer" onClick={() => setOpen(false)}><X className="h-5 w-5 text-[#9CA3AF]" /></button>
            </div>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom (ex. Starlink siège)" className={input} />
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Kind })} className={input}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
            <input value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} placeholder="Site d'installation" className={input} />
            <input value={form.serial} onChange={(e) => setForm({ ...form, serial: e.target.value })} placeholder="N° de série ou de kit" className={input} />
            <input type="number" min={0} value={form.monthlyCost} onChange={(e) => setForm({ ...form, monthlyCost: e.target.value })} placeholder={`Abonnement mensuel (${currency})`} className={input} />
            <label className="block text-xs text-[#6B7280]">Prochaine échéance<input type="date" value={form.renewal} onChange={(e) => setForm({ ...form, renewal: e.target.value })} className={`${input} mt-1`} /></label>
            <button className="h-10 w-full rounded-xl bg-[#2B7FFF] text-sm font-semibold text-white">Enregistrer</button>
          </form>
        </div>
      )}
    </div>
  );
}
