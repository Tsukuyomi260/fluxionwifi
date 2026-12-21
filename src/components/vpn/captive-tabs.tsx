"use client";

// Portail captif du VPN : clients Wi-Fi, paiements, forfaits, modèles, aperçu et réglages.

import { useState } from "react";
import { Ban, Check, Undo2, KeyRound, Pencil, Plus, Save, Store, UserPlus, Users, X } from "lucide-react";
import { useStored } from "@/components/console/ui";
import { RechargeList } from "@/components/captive/recharge-list";
import { useCaptive } from "@/hooks/use-captive";
import { Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";
import {
  CLIENTS_KEY, DEMO_CLIENTS, DEMO_PAYMENTS, DEMO_PLANS, DURATIONS, PLANS_KEY, addPlan, balanceText, gbText, planDetail, remaining,
  type CaptiveClient, type Plan,
} from "@/lib/captive-data";
import { PORTAL_MODELS, modelByName, portalHtml } from "@/lib/portal-models";
import type { VpnRouterRow } from "@/lib/vpn-data";

const card = "overflow-hidden rounded-xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.15)]";
const field = "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-[color:var(--vpn-accent)] focus:outline-none";
const primary = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-[color:var(--vpn-accent)] px-4 py-2 text-sm font-bold text-white hover:brightness-90 disabled:opacity-50";
const icon = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100";
const chip = "rounded-full px-3 py-1 text-xs font-bold";

function Note({ text }: { text: string | null }) {
  return text ? <p role="status" className="mb-3 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">{text}</p> : null;
}

type Edit = { kind: "rename" | "password" | "create" | "reseller"; client?: CaptiveClient };
const EDIT_TITLES = { rename: "Renommer le client", password: "Changer le mot de passe", create: "Créer un compte pour un client", reseller: "Créer un compte revendeur" };

export function ClientsTab() {
  const { clients, setClients, recharges, now, recharge: addRecharge, withdraw } = useCaptive();
  const [plans] = useStored<Plan[]>(PLANS_KEY, DEMO_PLANS);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [edit, setEdit] = useState<Edit | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [note, setNote] = useState<string | null>(null);

  const list = clients.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(query.toLowerCase()));
  const open = (e: Edit) => { setForm({ name: e.client?.name ?? "", phone: e.client?.phone ?? "", password: "" }); setEdit(e); };

  function recharge(c: CaptiveClient) {
    const plan = plans.find((p) => p.id === choice[c.id]);
    if (!plan) return setNote("Choisissez d'abord un forfait.");
    addRecharge(c, plan, "owner", plan.price);
    setNote(`${c.name} rechargé : ${plan.name}. Retrait possible pendant 24 h.`);
  }

  function takeBack(id: string) {
    const res = withdraw(id);
    setNote(res.ok ? `Recharge retirée : ${res.recharge.planName} de ${res.recharge.clientName}.` : res.error);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    if (edit.kind === "rename" && edit.client) setClients(clients.map((x) => (x.id === edit.client!.id ? { ...x, name: form.name.trim() } : x)));
    if (edit.kind === "create") setClients([...clients, { id: `c${clients.length + 1}-${form.phone}`, name: form.name.trim(), phone: form.phone.trim(), total: 0, used: 0, lastSeen: "jamais", site: "—" }]);
    // Aucun mot de passe n'est conservé dans le navigateur.
    setNote(edit.kind === "reseller" ? `Compte revendeur « ${form.name} » noté : il sera créé avec le serveur.` : edit.kind === "password" ? "Nouveau mot de passe noté : il sera appliqué avec le serveur." : "Enregistré.");
    setEdit(null);
  }

  return (
    <div className="space-y-4">
      <div className={card}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto flex items-center gap-2 text-lg font-bold"><Users className="h-5 w-5 text-[color:var(--vpn-accent)]" /> Clients du portail</h2>
          <span className={`${chip} bg-slate-100 text-slate-700`}>{clients.length} comptes</span>
          <span className={`${chip} bg-emerald-100 text-emerald-700`}>{clients.filter((c) => c.unlimited || remaining(c) > 0).length} avec du crédit</span>
          <span className={`${chip} bg-sky-100 text-sky-700`}>{gbText(clients.reduce((s, c) => s + remaining(c), 0))} restants au total</span>
        </div>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Chercher un nom ou un numéro" aria-label="Chercher un client" className={`${field} mt-3 sm:max-w-xs`} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => open({ kind: "reseller" })} className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white"><Store className="h-4 w-4" /> Créer un compte revendeur</button>
          <button type="button" onClick={() => open({ kind: "create" })} className={primary}><UserPlus className="h-4 w-4" /> Créer un compte client (au guichet)</button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Le revendeur vend les tickets, recharge les clients et suit son crédit dans son espace.</p>
      </div>

      <Note text={note} />

      <div className={card}>
        <h3 className="mb-2 flex items-center gap-2 text-base font-bold"><Undo2 className="h-4 w-4 text-[color:var(--vpn-accent)]" /> Recharges des dernières 24 h</h3>
        <RechargeList recharges={recharges} now={now} onWithdraw={takeBack} accent="bg-[color:var(--vpn-accent)]" />
      </div>

      <div className="grid gap-3 xl:grid-cols-2">
        {list.map((c) => {
          const left = remaining(c);
          return (
            <div key={c.id} className={card}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-bold">{c.name}</p>
                  <p className="font-mono text-sm text-slate-500">{c.phone}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`text-lg font-extrabold ${left > 0 || c.unlimited ? "text-emerald-600" : "text-slate-400"}`}>{balanceText(c)}</p>
                  <p className="text-[11px] text-slate-500">{c.lastSeen} · {c.site}</p>
                </div>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${c.total ? Math.min(100, (left / c.total) * 100) : 0}%` }} /></div>
              <p className="mt-1 text-[11px] text-slate-500">utilisé {gbText(c.used)} / {gbText(c.total)}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <select aria-label={`Forfait pour ${c.name}`} value={choice[c.id] ?? ""} onChange={(e) => setChoice({ ...choice, [c.id]: e.target.value })} className={`${field} min-w-0 flex-1 basis-40`}>
                  <option value="">Forfait…</option>
                  {plans.filter((p) => p.shown).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.price.toLocaleString("fr-FR")} FC</option>)}
                </select>
                <button type="button" onClick={() => recharge(c)} className={primary}><Plus className="h-4 w-4" /> Recharger</button>
                <button type="button" aria-label="Renommer" title="Renommer" onClick={() => open({ kind: "rename", client: c })} className={`${icon} text-amber-600`}><Pencil className="h-4 w-4" /></button>
                <button type="button" aria-label="Changer le mot de passe" title="Changer le mot de passe" onClick={() => open({ kind: "password", client: c })} className={`${icon} text-slate-600`}><KeyRound className="h-4 w-4" /></button>
                <button type="button" aria-label="Retirer le client" title="Retirer" onClick={() => { if (confirm(`Retirer le client « ${c.name} » ?`)) setClients(clients.filter((x) => x.id !== c.id)); }} className={`${icon} text-red-600`}><Ban className="h-4 w-4" /></button>
              </div>
            </div>
          );
        })}
      </div>
      {list.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Aucun client.</p>}

      {edit && (
        <Popup title={EDIT_TITLES[edit.kind]} onClose={() => setEdit(null)}>
          <form onSubmit={submit} className="space-y-3">
            {edit.kind !== "password" && <label className={popLabel}>Nom<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${popField} mt-1 font-normal`} /></label>}
            {(edit.kind === "create" || edit.kind === "reseller") && <label className={popLabel}>Numéro de téléphone<input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`${popField} mt-1 font-normal`} /></label>}
            {edit.kind !== "rename" && <label className={popLabel}>Mot de passe (6 caractères min.)<input required minLength={6} type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={`${popField} mt-1 font-normal`} /></label>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEdit(null)} className={popGhost}>Annuler</button>
              <button type="submit" className={popPrimary}>Enregistrer</button>
            </div>
          </form>
        </Popup>
      )}
    </div>
  );
}

export function PaymentsTab() {
  const [payments, setPayments] = useStored("fluxion-captive-payments", DEMO_PAYMENTS);
  const [plans] = useStored<Plan[]>(PLANS_KEY, DEMO_PLANS);
  const [clients, setClients] = useStored<CaptiveClient[]>(CLIENTS_KEY, DEMO_CLIENTS);
  const [note, setNote] = useState<string | null>(null);

  function decide(id: string, accept: boolean) {
    const pay = payments.find((p) => p.id === id);
    if (!pay) return;
    const plan = plans.find((p) => p.id === pay.planId);
    if (accept && plan) setClients(clients.map((c) => (c.phone === pay.phone ? addPlan(c, plan) : c)));
    setPayments(payments.filter((p) => p.id !== id));
    setNote(accept ? "Paiement validé : le crédit est ajouté." : "Paiement refusé.");
  }

  return (
    <div className={card}>
      <h2 className="flex items-center gap-2 text-lg font-bold">Paiements Mobile Money à vérifier <span className={`${chip} bg-slate-100 text-slate-700`}>{payments.length}</span></h2>
      <p className="mb-3 mt-1 text-sm text-slate-500">Le client a payé et donné la référence. Vérifiez que l&apos;argent est arrivé sur votre téléphone, puis validez : son crédit est ajouté aussitôt.</p>
      <Note text={note} />
      {payments.length === 0 && <p className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500"><Check className="h-4 w-4 text-emerald-600" /> Aucun paiement en attente.</p>}
      <ul className="space-y-2">
        {payments.map((p) => {
          const plan = plans.find((x) => x.id === p.planId);
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3">
              <div className="mr-auto min-w-0">
                <p className="font-bold">{p.client} <span className="font-mono text-sm font-normal text-slate-500">{p.phone}</span></p>
                <p className="text-sm text-slate-600">{plan?.name} · {plan?.price.toLocaleString("fr-FR")} FC · réf. <b className="font-mono">{p.reference}</b></p>
                <p className="text-xs text-slate-400">Reçu le {p.at}</p>
              </div>
              <button type="button" onClick={() => decide(p.id, true)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white"><Check className="h-4 w-4" /> Valider</button>
              <button type="button" onClick={() => decide(p.id, false)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2 text-sm font-bold text-red-600"><X className="h-4 w-4" /> Refuser</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function PlansTab() {
  const [plans, setPlans] = useStored<Plan[]>(PLANS_KEY, DEMO_PLANS);
  const [note, setNote] = useState<string | null>(null);
  const update = (id: string, patch: Partial<Plan>) => setPlans(plans.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const label = "block text-xs font-bold text-slate-600";

  return (
    <div className="space-y-3">
      <div className={card}>
        <h2 className="flex items-center gap-2 text-lg font-bold">Tarifs des tickets et du portail <span className={`${chip} bg-slate-100 text-slate-700`}>{plans.length}</span></h2>
        <p className="mt-1 text-sm text-slate-500">Les clients les voient sur le portail et les revendeurs les vendent. Volume vide = illimité.</p>
      </div>
      <Note text={note} />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((p) => (
          <form key={p.id} onSubmit={(e) => { e.preventDefault(); setNote(`Forfait « ${p.name} » enregistré.`); }} className={`${card} space-y-2`}>
            <label className={label}>Nom affiché<input required value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} className={`${field} mt-1 font-normal`} /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className={label}>Durée<select value={p.hours} onChange={(e) => update(p.id, { hours: Number(e.target.value) })} className={`${field} mt-1 font-normal`}>{DURATIONS.map(([h, t]) => <option key={h} value={h}>{t}</option>)}</select></label>
              <label className={label}>Volume (Go)<input type="number" min={0} step="0.1" value={p.gb || ""} placeholder="Illimité" onChange={(e) => update(p.id, { gb: Number(e.target.value) })} className={`${field} mt-1 font-normal`} /></label>
              <label className={label}>Prix (FC)<input required type="number" min={0} value={p.price} onChange={(e) => update(p.id, { price: Number(e.target.value) })} className={`${field} mt-1 font-normal`} /></label>
              <label className="flex items-end gap-2 pb-2.5 text-sm text-slate-700"><input type="checkbox" checked={p.shown} onChange={(e) => update(p.id, { shown: e.target.checked })} className="h-4 w-4 accent-[color:var(--vpn-accent)]" /> Affiché</label>
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={() => { if (confirm(`Supprimer le forfait « ${p.name} » ?`)) setPlans(plans.filter((x) => x.id !== p.id)); }} className="text-sm text-red-600">Supprimer</button>
              <button type="submit" className={primary}><Save className="h-4 w-4" /> Enregistrer</button>
            </div>
          </form>
        ))}
      </div>
      <button type="button" onClick={() => setPlans([...plans, { id: `p${plans.length + 1}-${plans.length}`, name: "Nouveau forfait", hours: 24, gb: 0, price: 0, shown: false }])} className={primary}><Plus className="h-4 w-4" /> Ajouter un forfait</button>
    </div>
  );
}

export function PortalsTab({ routers }: { routers: VpnRouterRow[] }) {
  const [models, setModels] = useStored<Record<string, string>>("fluxion-captive-models", {});
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className={card}>
      <h2 className="text-lg font-bold">Portail sur les routeurs</h2>
      <p className="mb-3 mt-1 text-sm text-slate-500">Choisissez le modèle affiché par chaque routeur. Les tickets importés (MikHmon) continuent de fonctionner.</p>
      <Note text={note} />
      <ul className="divide-y divide-slate-100">
        {routers.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="mr-auto min-w-0">
              <p className="truncate font-bold">{r.name}</p>
              <p className="flex items-center gap-1.5 text-xs text-slate-500"><span className={`h-2 w-2 rounded-full ${r.state === "online" ? "bg-emerald-500" : "bg-slate-400"}`} /> {r.state === "online" ? "en ligne" : "hors ligne"}</p>
            </div>
            <span aria-hidden className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-black/10" style={{ background: modelByName(models[r.id] ?? PORTAL_MODELS[0]).swatch }} />
            <select aria-label={`Modèle de portail de ${r.name}`} value={models[r.id] ?? PORTAL_MODELS[0]} onChange={(e) => { setModels({ ...models, [r.id]: e.target.value }); setNote(`Modèle choisi pour ${r.name} : il sera installé avec le serveur.`); }} className={`${field} sm:w-64`}>
              {PORTAL_MODELS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SKIN = { screen: "bg-gradient-to-b from-orange-500 to-orange-700", panel: "bg-white text-slate-800", input: "border-slate-300 bg-white", button: "bg-orange-500 text-white", text: "text-white" };
const PHONE_TABS = ["J'ai un compte", "Créer un compte", "Ticket"] as const;

export function PhonePreviewTab({ routers }: { routers: VpnRouterRow[] }) {
  const [plans] = useStored<Plan[]>(PLANS_KEY, DEMO_PLANS);
  const [settings] = useStored("fluxion-captive-settings", { phone: "", message: "" });
  const [site, setSite] = useState("");
  const [model, setModel] = useState(PORTAL_MODELS[1]);
  const classic = model === PORTAL_MODELS[0];
  const [tab, setTab] = useState<(typeof PHONE_TABS)[number]>("Ticket");
  const [note, setNote] = useState("");
  const skin = SKIN;
  const html = portalHtml(model, { site: site || "FLUXIONWIFI", plans, phone: settings.phone, message: settings.message, preview: true });
  const input = `h-10 w-full rounded-lg border px-3 text-sm ${skin.input}`;
  const button = `w-full rounded-lg py-2.5 text-sm font-bold ${skin.button}`;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className={`${card} h-fit space-y-3`}>
        <h2 className="text-lg font-bold">Aperçu téléphone</h2>
        <p className="text-sm text-slate-500">La page que voit le client en se connectant au Wi-Fi. Seul « Se connecter » n&apos;agit pas dans l&apos;aperçu.</p>
        <select aria-label="Site" value={site} onChange={(e) => setSite(e.target.value)} className={field}><option value="">Tous les sites</option>{routers.map((r) => <option key={r.id}>{r.name}</option>)}</select>
        <select aria-label="Modèle" value={model} onChange={(e) => setModel(e.target.value)} className={field}>{PORTAL_MODELS.map((m) => <option key={m}>{m}</option>)}</select>
        <p className="text-xs text-slate-500">{modelByName(model).desc}</p>
      </div>

      <div className="mx-auto w-full max-w-[320px] rounded-[36px] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
        {!classic ? (
          <iframe key={model} title={`Aperçu du modèle ${model}`} sandbox="allow-scripts" srcDoc={html} className="h-[600px] w-full rounded-[26px] border-0 bg-white" />
        ) : (
        <div className={`h-[600px] overflow-y-auto rounded-[26px] p-3 ${skin.screen}`}>
          <p className={`mb-3 text-center text-sm font-extrabold tracking-wide ${skin.text}`}>{site || "FLUXIONWIFI"}</p>
          <div className={`rounded-2xl p-3 ${skin.panel}`}>
            <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-black/10 p-1">
              {PHONE_TABS.map((t) => <button key={t} type="button" onClick={() => { setTab(t); setNote(""); }} className={`rounded-lg px-1 py-2 text-[11px] font-bold leading-tight ${tab === t ? skin.button : ""}`}>{t}</button>)}
            </div>
            {tab === "Ticket" ? (
              <div className="space-y-2">
                <p className="font-bold">J&apos;ai un ticket</p>
                <input aria-label="Code du ticket" placeholder="Code du ticket (ex. AB12)" className={input} />
                <button type="button" className={button}>Se connecter</button>
                <button type="button" onClick={() => setNote("Le solde restant s'affichera ici avec le serveur.")} className={`${button} opacity-80`}>Voir ce qu&apos;il reste sur mon ticket</button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-bold">{tab === "Créer un compte" ? "Créer un compte" : "Connexion"}</p>
                {tab === "Créer un compte" && <input aria-label="Nom" placeholder="Votre nom" className={input} />}
                <input aria-label="Numéro de téléphone" type="tel" placeholder="Numéro de téléphone" className={input} />
                <input aria-label="Mot de passe" type="password" autoComplete="off" placeholder="Mot de passe" className={input} />
                <button type="button" onClick={() => setNote("Aperçu : aucun compte n'est créé ici.")} className={button}>Continuer</button>
              </div>
            )}
            {note && <p role="status" className="mt-2 text-xs opacity-80">{note}</p>}
          </div>
          <div className={`mt-3 rounded-2xl p-3 ${skin.panel}`}>
            <p className="mb-2 text-center text-sm font-bold">Acheter un forfait par Mobile Money</p>
            <div className="grid grid-cols-3 gap-1.5">
              {plans.filter((p) => p.shown).slice(0, 6).map((p) => (
                <div key={p.id} className="rounded-lg bg-white px-1 py-2 text-center text-slate-800 ring-1 ring-slate-200">
                  <p className="text-[10px] font-bold leading-tight">{p.name}</p>
                  <p className="text-[11px] font-extrabold text-emerald-600">{p.price.toLocaleString("fr-FR")}</p>
                  <p className="text-[9px] leading-tight text-slate-500">{planDetail(p)}</p>
                </div>
              ))}
            </div>
            {settings.phone && <p className="mt-2 text-center text-[11px]">Payez au {settings.phone}</p>}
          </div>
          {settings.message && <p className={`mt-3 text-center text-[11px] ${skin.text}`}>{settings.message}</p>}
        </div>
        )}
      </div>
    </div>
  );
}

export function PortalSettingsTab() {
  const [settings, setSettings] = useStored("fluxion-captive-settings", { phone: "", message: "" });
  const [saved, setSaved] = useState(false);
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSaved(true); }} className={`${card} max-w-xl space-y-3`}>
      <h2 className="text-lg font-bold">Réglages du portail</h2>
      <label className="block text-xs font-bold text-slate-600">Numéro Mobile Money pour les recharges<input type="tel" value={settings.phone} onChange={(e) => { setSettings({ ...settings, phone: e.target.value }); setSaved(false); }} placeholder="Ex. 0990000000 (M-Pesa)" className={`${field} mt-1 font-normal`} /></label>
      <label className="block text-xs font-bold text-slate-600">Message en bas du portail<input value={settings.message} maxLength={80} onChange={(e) => { setSettings({ ...settings, message: e.target.value }); setSaved(false); }} placeholder="Ex. Assistance : 0990000000" className={`${field} mt-1 font-normal`} /></label>
      <p className="text-xs text-slate-500">Sans numéro, le portail propose seulement la recharge chez un agent. Avec un numéro, le client peut payer par Mobile Money puis donner la référence : vous la validez dans « Paiements ».</p>
      <button type="submit" className={primary}><Save className="h-4 w-4" /> Enregistrer</button>
      {saved && <p role="status" className="text-sm text-emerald-600">Réglages enregistrés.</p>}
    </form>
  );
}
