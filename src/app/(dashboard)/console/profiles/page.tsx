"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, ChevronDown, ChevronRight, Eye, EyeOff, FileUp, Info, Layers, Plus, RefreshCw, Save, SquarePen, Trash2, Wrench } from "lucide-react";
import { useConsoleStore, type TariffProfile } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, btnClass, hint, input, labelClass, tableClass, td, th } from "@/components/console/lte";
import { useCurrency } from "@/hooks/use-currency";

const empty: Omit<TariffProfile, "id"> = { name: "", sessionDuration: "", validity: "", rateLimit: "", quotaValue: 0, quotaUnit: "Go", devices: 1, price: 0, reducedRate: "" };

function Field({ label, help, children }: { label: React.ReactNode; help?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {help && <p className={hint}>{help}</p>}
    </div>
  );
}

const code = (t: string) => <code className="text-[#e83e8c]">{t}</code>;

export default function ProfilesPage() {
  const { profiles, saveProfile, deleteProfile, moveProfile, hidden, toggleHidden, importProfiles, clearProfiles } = useConsoleStore();
  const { currency } = useCurrency();
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState<string | null>(null);
  const [portal, setPortal] = useState(false);
  const [tools, setTools] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const { updated } = saveProfile(form);
    setMessage(updated ? `Profil « ${form.name.trim()} » mis à jour.` : `Profil « ${form.name.trim()} » créé.`);
    setForm(empty);
  }

  function edit(p: TariffProfile) {
    const rest: Omit<TariffProfile, "id"> & { id?: string } = { ...p };
    delete rest.id;
    setForm(rest);
    setMessage(null);
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const names = (await f.text()).split(/\r?\n/).map((l) => l.split(/[;,\t]/)[0]);
    setMessage(`${importProfiles(names)} profil(s) importé(s).`);
  }

  return (
    <div>
      <PageTitle>Profils tarifaires</PageTitle>

      <div className="mb-3 rounded bg-white shadow-sm">
        <button type="button" onClick={() => setPortal(!portal)} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm">
          <CheckCircle2 className="h-4 w-4 text-[#28a745]" /> Portail à jour
          <ChevronDown className={`ml-auto h-4 w-4 transition-transform ${portal ? "rotate-180" : ""}`} />
        </button>
        {portal && <p className="border-t border-[#dee2e6] px-4 py-3 text-[13px] text-[#6c757d]">La dernière version publiée contient vos tarifs actuels. Après une modification, republiez depuis le Portail Captif.</p>}
      </div>

      <div className="mb-3 rounded border-t-[3px] border-[#6c757d] bg-white shadow-sm">
        <button type="button" onClick={() => setTools(!tools)} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm">
          <Wrench className="h-4 w-4" /> Outils des tarifs (ancien onglet « Tarifs » du portail)
          <ChevronRight className={`h-3.5 w-3.5 transition-transform ${tools ? "rotate-90" : ""}`} />
        </button>
        {tools && (
          <div className="flex flex-wrap gap-2 border-t border-[#dee2e6] px-4 py-3">
            <input ref={file} type="file" accept=".csv,.txt" className="hidden" onChange={onImport} />
            <Btn variant="o-primary" onClick={() => file.current?.click()}><FileUp className="h-3.5 w-3.5" /> Gestion des tickets (import de fichiers)</Btn>
            <Btn variant="o-danger" onClick={() => { if (confirm("Supprimer tous les profils et leurs tickets ?")) clearProfiles(); }}><Trash2 className="h-3.5 w-3.5" /> Tout réinitialiser</Btn>
          </div>
        )}
      </div>

      <FitWidth width={860}>
        <div className="grid grid-cols-[360px_1fr] items-start gap-3">
          <Card header="success" title={<><Plus className="h-4 w-4" /> Nouveau profil</>}>
            <form onSubmit={submit} className="space-y-3">
              {message && <p className="rounded bg-[#d4edda] px-3 py-2 text-[13px] text-[#155724]">{message}</p>}
              <Field label="Nom du profil"><input className={input} placeholder="ex: 1jour, 1h, 2Go" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Durée de session (uptime cumulé)" help={<>Format MikroTik : s, m, h, d, w (ex. {code("1h, 1d, 2w, 1d12h")}).</>}><input className={input} placeholder="ex: 1h, 1d, 2w  (vide = illimité)" value={form.sessionDuration} onChange={(e) => setForm({ ...form, sessionDuration: e.target.value })} /></Field>
              <Field label={<>Validité après 1<sup>er</sup> login</>} help={<>Même format MikroTik : s, m, h, d, w (ex. {code("30d, 1w")}).</>}><input className={input} placeholder="ex: 30d  (vide = aucune)" value={form.validity} onChange={(e) => setForm({ ...form, validity: e.target.value })} /></Field>
              <Field label="Bande passante (Rate-Limit)" help={<>Format MikroTik : {code("montée/descente")} avec k, M ou G (ex. {code("2M/2M, 512k/1M")}).</>}><input className={input} placeholder="ex: 2M/2M" value={form.rateLimit} onChange={(e) => setForm({ ...form, rateLimit: e.target.value })} /></Field>
              <Field label="Quota data (vide / 0 = illimité)">
                <div className="flex">
                  <input type="number" min={0} className={`${input} rounded-r-none`} value={form.quotaValue} onChange={(e) => setForm({ ...form, quotaValue: Number(e.target.value) })} />
                  <select aria-label="Unité" className={`${input} !w-24 rounded-l-none border-l-0`} value={form.quotaUnit} onChange={(e) => setForm({ ...form, quotaUnit: e.target.value as "Mo" | "Go" })}><option>Mo</option><option>Go</option></select>
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Appareils simultanés"><input type="number" min={1} className={input} value={form.devices} onChange={(e) => setForm({ ...form, devices: Math.max(1, Number(e.target.value)) })} /></Field>
                <Field label={`Prix (${currency})`}><input type="number" min={0} className={input} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></Field>
              </div>
              <Field label={<>Débit réduit après quota <span className="font-normal text-[#6c757d]">(vide = le ticket est coupé, comportement actuel)</span></>} help="Renseignez d'abord une validité ci-dessus : sans échéance, un ticket bridé ne s'arrêterait jamais.">
                <input className={input} placeholder="ex: 256k/256k" value={form.reducedRate} onChange={(e) => setForm({ ...form, reducedRate: e.target.value })} />
              </Field>
              <button className={`${btnClass("success", "md")} w-full`}><Save className="h-4 w-4" /> Créer / mettre à jour</button>
            </form>
          </Card>

          <Card title={<><Layers className="h-4 w-4" /> Profils existants</>} tools={<Btn size="xs" aria-label="Actualiser" onClick={() => setMessage(null)}><RefreshCw className="h-3.5 w-3.5" /></Btn>} bodyClass="">
            <p className="flex items-start gap-1.5 px-3 py-2 text-xs text-[#6c757d]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span><ArrowUp className="inline h-3 w-3" /> <ArrowDown className="inline h-3 w-3" /> ordonnent et <Eye className="inline h-3 w-3" /> masque/réaffiche un profil sur le portail, la page de vente et le widget de paiement.</span>
            </p>
            <div className="max-h-[70vh] overflow-auto">
              <table className={tableClass}>
                <thead className="sticky top-0 bg-white"><tr>{["Profil", "Durée", "Validité", "Débit", "Quota", "Prix", ""].map((h) => <th key={h} className={`${th} !px-1.5`}>{h}</th>)}</tr></thead>
                <tbody>
                  {profiles.map((p, i) => {
                    const off = hidden.includes(p.id);
                    return (
                      <tr key={p.id} className={off ? "opacity-50" : "hover:bg-[#f8f9fa]"}>
                        <td className={`${td} !px-1.5 font-bold`}>{p.name}</td>
                        <td className={`${td} !px-1.5`}>{p.sessionDuration || "—"}</td>
                        <td className={`${td} !px-1.5`}>{p.validity || "—"}</td>
                        <td className={`${td} !px-1.5`}>{p.rateLimit || "—"}</td>
                        <td className={`${td} !px-1.5`}>{p.quotaValue ? `${p.quotaValue} ${p.quotaUnit}` : "∞"}</td>
                        <td className={`${td} !px-1.5 whitespace-nowrap`}>{p.price.toLocaleString("fr-FR")}</td>
                        <td className={`${td} !px-1.5`}>
                          <div className="flex justify-end gap-1">
                            <Btn size="xs" title="Monter" aria-label="Monter" disabled={i === 0} onClick={() => moveProfile(p.id, -1)}><ArrowUp className="h-3.5 w-3.5" /></Btn>
                            <Btn size="xs" title="Descendre" aria-label="Descendre" disabled={i === profiles.length - 1} onClick={() => moveProfile(p.id, 1)}><ArrowDown className="h-3.5 w-3.5" /></Btn>
                            <Btn size="xs" title={off ? "Masqué — cliquer pour afficher" : "Visible au public — cliquer pour masquer"} aria-label="Masquer ou afficher" onClick={() => toggleHidden(p.id)}>{off ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</Btn>
                            <Btn size="xs" variant="o-primary" title="Modifier" aria-label="Modifier" onClick={() => edit(p)}><SquarePen className="h-3.5 w-3.5" /></Btn>
                            <Btn size="xs" variant="danger" title="Supprimer définitivement" aria-label="Supprimer" onClick={() => { if (confirm(`Supprimer définitivement « ${p.name} » ?`)) deleteProfile(p.id); }}><Trash2 className="h-3.5 w-3.5" /></Btn>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {profiles.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-[#6c757d]">Aucun profil.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </FitWidth>
    </div>
  );
}
