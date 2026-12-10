"use client";

import { OtpIntegration } from "@/components/portal/otp-integration";
import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, ExternalLink, FileUp, Info, Plus, RefreshCw, RotateCcw, Send, Settings2, Trash2, TriangleAlert, Upload } from "lucide-react";
import { useStored } from "@/components/console/ui";
import { useRouters } from "@/hooks/use-routers";
import { useCurrency } from "@/hooks/use-currency";
import { convertFromCDF, formatAmount } from "@/lib/pricing";

export type ExtraTab = "paiement" | "mode" | "tarifs" | "integration" | "sms" | "infos" | "fidelite" | "verification" | "lier";

const box = "rounded-xl border border-[#334155] bg-[#0F172A]/60 p-4";
const title = "text-sm font-bold text-white";
const hint = "text-xs text-gray-400";
const input = "w-full rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none";

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-semibold text-gray-200">
      {label}
      <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-emerald-500" : "bg-slate-600"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
      </button>
    </label>
  );
}

function ConsoleLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25">
      <ExternalLink className="h-3.5 w-3.5" /> {children}
    </Link>
  );
}

const primary = "inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-black hover:bg-amber-300";
const ghost = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#334155] px-3 py-2 text-xs font-semibold text-gray-200 hover:bg-white/5";
const danger = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-500/50 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/10";
const LATER = "Action disponible dès que le backend sera branché.";

function useNote() {
  const [note, setNote] = useState<string | null>(null);
  return {
    say: (m: string = LATER) => { setNote(m); setTimeout(() => setNote(null), 4000); },
    node: note ? <p role="status" className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">{note}</p> : null,
  };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-xs font-semibold text-gray-300">{label}<span className="mt-1 block font-normal">{children}</span></label>;
}

function CopyButton({ text, children = "Copier" }: { text: string; children?: React.ReactNode }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* indisponible */ } }} className={ghost}>
      {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {done ? "Copié" : children}
    </button>
  );
}

function saveFile(name: string, content: string, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ───── Mode d'intégration ───── */
const MODES = [
  { key: "manual", label: "Manuel (import MikHmon)", desc: "Vos tickets viennent de VOTRE MikHmon. Le moins d'automatisme, le plus simple à démarrer." },
  { key: "radius", label: "Serveur RADIUS", desc: "Le ticket est créé à la demande, comme en MikHmon VPN, mais les comptes vivent sur le serveur RADIUS : centralisé, pour plusieurs routeurs." },
  { key: "vpn", label: "MikHmon VPN", desc: "Le ticket est créé sur le routeur au moment de la vente. Aucun stock à gérer." },
  { key: "fai", label: "Mode FAI", desc: "Pour un Fournisseur d'Accès Internet agréé qui couvre des promoteurs de wifi zone : tickets par RADIUS, prélèvement sur leurs ventes." },
];

function ModeTab() {
  const [mode, setMode] = useStored("fluxion-portal-mode", "radius");
  return (
    <div className="space-y-3">
      <h3 className={title}>Mode d&apos;intégration</h3>
      <p className={hint}>Où naissent vos tickets ? Choisissez le mode qui correspond à votre installation.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {MODES.map((m) => (
          <button key={m.key} onClick={() => setMode(m.key)} className={`rounded-xl border p-4 text-left transition-colors ${mode === m.key ? "border-amber-400 bg-amber-400/10" : "border-[#334155] bg-[#0F172A]/60 hover:border-slate-500"}`}>
            <span className="flex items-center gap-2 text-sm font-bold text-white">
              <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${mode === m.key ? "border-amber-400" : "border-slate-500"}`}>{mode === m.key && <span className="h-2 w-2 rounded-full bg-amber-400" />}</span>
              {m.label}
            </span>
            <span className="mt-2 block text-xs leading-relaxed text-gray-400">{m.desc}</span>
          </button>
        ))}
      </div>
      <ConsoleLink href="/console/mode">Coordinateur de mode (Console)</ConsoleLink>
    </div>
  );
}

/* ───── Paiement ───── */
function PaymentTab() {
  const [aggregator, setAggregator] = useStored("fluxion-portal-aggregator", "FlexPay");
  const [cash, setCash] = useStored("fluxion-portal-cash-currency", "CDF");
  const [period, setPeriod] = useState("7 derniers jours");
  const note = useNote();
  const slug = aggregator.toLowerCase();
  const link = `https://www.fluxionwifi.com/pay/${slug}/VOTRE-IDENTIFIANT`;
  const hook = `https://www.fluxionwifi.com/api/webhooks/${slug}`;
  return (
    <div className="space-y-3">
      <h3 className={title}>Configuration Paiement</h3>
      <div className={`${box} space-y-3`}>
        <Field label="Agrégateur de paiement pour le portail">
          <select value={aggregator} onChange={(e) => setAggregator(e.target.value)} className={input}><option>FlexPay</option><option>Moneroo</option></select>
        </Field>
        <Field label="Devise d'encaissement">
          <select value={cash} onChange={(e) => setCash(e.target.value)} className={input}>{["CDF", "USD", "XOF", "XAF", "GNF"].map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        {aggregator === "FlexPay" ? (
          <>
            <Field label="Code marchand FlexPay"><input autoComplete="off" className={input} /></Field>
            <Field label="Jeton FlexPay (secret)"><input type="password" autoComplete="new-password" className={input} /></Field>
          </>
        ) : (
          <Field label="Clé Secrète Moneroo"><input type="password" autoComplete="new-password" className={input} /></Field>
        )}
        <p className={hint}>Les clés secrètes ne sont pas conservées dans le navigateur ; elles seront enregistrées sur le serveur.</p>
      </div>
      <div className={`${box} space-y-3`}>
        <Field label="Lien de paiement direct"><input readOnly value={link} className={input} /></Field>
        <CopyButton text={link} />
        <Field label="Lien Webhook (Notification Serveur)"><input readOnly value={hook} className={input} /></Field>
        <CopyButton text={hook} />
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Dépôt anticipé</p>
        <p className={hint}>Solde de la commission réglée d&apos;avance sur vos ventes.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => note.say()} className={ghost}><RefreshCw className="h-3.5 w-3.5" /> Rééquilibrer</button>
          <button type="button" onClick={() => note.say()} className={primary}>Régler via {aggregator}</button>
        </div>
        <div className="flex gap-2">
          <select aria-label="Période" value={period} onChange={(e) => setPeriod(e.target.value)} className={input}>{["Aujourd'hui", "7 derniers jours", "30 derniers jours", "Ce mois", "Tout"].map((x) => <option key={x}>{x}</option>)}</select>
          <button type="button" onClick={() => note.say(`Aucun mouvement sur la période : ${period.toLowerCase()}.`)} className={ghost}>Appliquer</button>
        </div>
      </div>
      {note.node}
    </div>
  );
}

/* ───── Tarifs ───── */
const TARIFS: [string, number][] = [
  ["Illimité-Promotion-1D", 2000], ["Illimité-7D", 12500], ["Illimité-30D", 25000], ["1GB-24H", 1500], ["2GB-2D", 2000], ["3GB-4D", 4500], ["4GB-7D", 5500], ["5GB-30D", 10000],
];

function MikhmonTariffs() {
  const { routers } = useRouters();
  const note = useNote();
  const [form, setForm] = useState({ name: "", price: "", server: "all", prefix: "", chars: "abcd (minuscules)", length: "5 caractères" });
  const [list, setList] = useStored<{ name: string; price: number }[]>("fluxion-portal-mikhmon-tariffs", []);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  return (
    <>
      <div className={`${box} space-y-3`}>
        <Field label="Choisir le routeur MikHmon">
          <select className={input}>{routers.length === 0 && <option>Aucun routeur relié</option>}{routers.map((r) => <option key={r.id}>{r.name}</option>)}</select>
        </Field>
        <button type="button" onClick={() => note.say()} className={ghost}><RefreshCw className="h-3.5 w-3.5" /> Rafraîchir</button>
        <Field label="Choisir le profil hotspot"><select className={input}><option>Aucun profil chargé</option></select></Field>
        <button type="button" onClick={() => note.say()} className={ghost}>Charger les profils</button>
      </div>
      <form
        className={`${box} space-y-3`}
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.name.trim() || !Number(form.price)) return note.say("Saisissez le nom du tarif et le prix de vente.");
          setList([...list, { name: form.name.trim(), price: Number(form.price) }]);
          setForm({ ...form, name: "", price: "" });
        }}
      >
        <p className={title}>Prix de vente &amp; options</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nom du tarif"><input value={form.name} onChange={set("name")} className={input} /></Field>
          <Field label="Prix de vente *"><input type="number" min={0} value={form.price} onChange={set("price")} className={input} /></Field>
          <Field label="Serveur hotspot"><input value={form.server} onChange={set("server")} className={input} /></Field>
          <Field label="Préfixe username"><input value={form.prefix} onChange={set("prefix")} className={input} /></Field>
          <Field label="Type de caractères"><select value={form.chars} onChange={set("chars")} className={input}>{["abcd (minuscules)", "ABCD (majuscules)", "aBcD (mixte)", "5ab2c34d (alphanumérique)", "1234 (chiffres)"].map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Longueur username"><select value={form.length} onChange={set("length")} className={input}>{[3, 4, 5, 6, 8].map((n) => <option key={n}>{n} caractères</option>)}</select></Field>
        </div>
        <button type="submit" className={primary}><Plus className="h-3.5 w-3.5" /> Ajouter ce tarif MikHmon VPN</button>
      </form>
      <div className={`${box} space-y-2`}>
        <p className={title}>Tarifs MikHmon VPN configurés</p>
        {list.length === 0 && <p className={hint}>Aucun tarif configuré.</p>}
        {list.map((t, i) => (
          <div key={`${t.name}-${i}`} className="flex items-center justify-between text-xs text-gray-200">
            <span>{t.name} · {formatAmount(t.price)}</span>
            <button type="button" aria-label={`Supprimer ${t.name}`} onClick={() => setList(list.filter((_, j) => j !== i))} className={danger}><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
      {note.node}
    </>
  );
}

function StockTariffs() {
  const [hidden, setHidden] = useStored<Record<string, boolean>>("fluxion-portal-hidden-tariffs", {});
  const note = useNote();
  const tool = (href: string, label: string) => <Link href={href} className={ghost}>{label}</Link>;
  return (
    <>
      <div className={`${box} space-y-3`}>
        <p className={title}>Outils</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {tool("/console/generate", "Générer des tickets")}
          {tool("/tickets-admin", "Importer depuis MikHmon")}
          {tool("/console/routers", "Configurer le routeur")}
          {tool("/console/mode", "Publier & Lier Routeur")}
        </div>
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Stock en direct</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => note.say("Stock actualisé.")} className={ghost}><RefreshCw className="h-3.5 w-3.5" /> Actualiser</button>
          {tool("/tickets-admin", "Admin avancée")}
        </div>
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Vos profils tarifaires</p>
        <div className="divide-y divide-[#334155]">
          {TARIFS.map(([name, price]) => (
            <div key={name} className="flex items-center justify-between gap-3 py-2 text-xs">
              <span className={`font-semibold ${hidden[name] ? "text-gray-500 line-through" : "text-white"}`}>{name}</span>
              <span className="flex items-center gap-3">
                <span className="text-gray-400">{formatAmount(price)}</span>
                <button type="button" onClick={() => setHidden({ ...hidden, [name]: !hidden[name] })} className="rounded-md border border-[#334155] px-2 py-1 text-[11px] text-gray-300 hover:bg-white/5">{hidden[name] ? "Afficher" : "Masquer"}</button>
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {tool("/console/profiles", "Créer / configurer un profil")}
          <button type="button" onClick={() => note.say("Profils actualisés.")} className={ghost}><RefreshCw className="h-3.5 w-3.5" /> Actualiser les profils</button>
        </div>
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Importer vos tickets MikHmon</p>
        <div className="flex flex-wrap gap-2">
          {tool("/tickets-admin", "Ouvrir le gestionnaire d'import")}
          <button type="button" onClick={() => note.say("Liste actualisée.")} className={ghost}><RefreshCw className="h-3.5 w-3.5" /> Actualiser la liste</button>
        </div>
      </div>
      <div className="space-y-2 rounded-xl border border-red-500/40 p-4">
        <p className="text-sm font-bold text-red-300">Zone sensible : réinitialisation complète</p>
        <button type="button" onClick={() => note.say("La suppression complète sera disponible avec le backend, après double confirmation.")} className={danger}><Trash2 className="h-3.5 w-3.5" /> Tout supprimer (tickets + profils)</button>
      </div>
      {note.node}
    </>
  );
}

function TarifsTab() {
  const [mode] = useStored("fluxion-portal-mode", "radius");
  return (
    <div className="space-y-3">
      <h3 className={title}>Tarifs et Tickets WiFi</h3>
      <p className={hint}>Le contenu suit le mode choisi dans « Mode d&apos;intégration ».</p>
      {mode === "vpn" && <MikhmonTariffs />}
      <p className={title}>Vos tarifs en stock</p>
      <StockTariffs />
    </div>
  );
}

/* ───── Intégration ───── */
function IntegrationTab() {
  const [opts, setOpts] = useStored("fluxion-portal-widgets", { momo: true, lost: true, loyalty: true, chat: true, ads: false });
  const [file, setFile] = useState<File | null>(null);
  const note = useNote();
  const rows: [keyof typeof opts, string][] = [
    ["momo", "Paiement Mobile Money (tableau des tarifs, paiement par tarif)"],
    ["lost", "Recherche ticket payé non reçu"],
    ["loyalty", "Section Bonus fidélité"],
    ["chat", "Bulle Chat & discussion"],
    ["ads", "Publicité dynamique (bannière + annonce)"],
  ];
  const snippet = (name: string) => `<div data-fluxion="${name}"></div>\n<script src="https://www.fluxionwifi.com/widget.js" defer></script>`;
  const widgets: [string, string][] = [["paiement", "Paiement"], ["recherche", "Recherche"], ["complet", "Widget complet"], ["fidelite", "Fidélité"], ["chat", "Chat"], ["publicite", "Publicité"]];

  async function proceed() {
    if (!file) return note.say("Choisissez d'abord votre fichier login.html.");
    if (!/\.html?$/i.test(file.name)) return note.say("L'intégration automatique des archives .zip arrive avec le backend.");
    const html = await file.text();
    const block = snippet("complet");
    saveFile("login.html", html.includes("</body>") ? html.replace("</body>", `${block}\n</body>`) : `${html}\n${block}`, "text/html");
    note.say("Fichier modifié téléchargé.");
  }

  return (
    <div className="space-y-3">
      <h3 className={title}>Présence automatique sur vos portails</h3>
      <div className={`${box} space-y-2.5`}>
        {rows.map(([k, label]) => (
          <label key={k} className="flex cursor-pointer items-center gap-3 text-xs text-gray-200">
            <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} className="h-4 w-4 rounded accent-emerald-500" />
            {label}
          </label>
        ))}
      </div>
      <p className={`${hint} flex gap-2`}><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Republiez le portail après toute modification pour que vos clients voient la nouvelle version.</p>
      <div className={`${box} space-y-3`}>
        <p className={title}>Copier un widget</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {widgets.map(([k, label]) => <CopyButton key={k} text={snippet(k)}>{label}</CopyButton>)}
        </div>
      </div>
      <div className={`${box} space-y-3`}>
        <label className={`${ghost} w-full cursor-pointer`}>
          <FileUp className="h-3.5 w-3.5" /> {file ? file.name : "Choisir un fichier (login.html / .zip)"}
          <input type="file" accept=".html,.htm,.zip" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={proceed} className={primary}><Download className="h-3.5 w-3.5" /> Poursuivre l&apos;intégration et télécharger</button>
          <button type="button" onClick={() => setFile(null)} className={ghost}><RotateCcw className="h-3.5 w-3.5" /> Recommencer</button>
        </div>
      </div>
      {note.node}
    </div>
  );
}

/* ───── Crédits SMS (Ticket SMS et OTP) ───── */
function CreditPacks({ packs }: { packs: [number, number, string][] }) {
  const { currency } = useCurrency();
  const [custom, setCustom] = useState("");
  const note = useNote();
  const price = (cdf: number) => `${formatAmount(convertFromCDF(cdf, currency))} ${currency}`;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {packs.map(([credits, cdf, name]) => (
          <button key={name} type="button" onClick={() => note.say(`Paiement de ${price(cdf)} : disponible avec FlexPay / Moneroo.`)} className="rounded-xl border border-[#334155] p-3 text-left hover:border-amber-400">
            <span className="block text-sm font-black text-white">{formatAmount(credits)} crédits</span>
            <span className="block text-xs text-amber-300">{price(cdf)}</span>
            <span className="block text-[11px] text-gray-400">{name}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input aria-label="Montant personnalisé" type="number" min={0} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Ou montant personnalisé" className={input} />
        <button type="button" onClick={() => note.say(Number(custom) > 0 ? "Paiement disponible avec FlexPay / Moneroo." : "Saisissez un montant.")} className={primary}>Recharger</button>
      </div>
      {note.node}
    </div>
  );
}

/* ───── Ticket SMS ───── */
function SmsTab() {
  const [cfg, setCfg] = useStored("fluxion-portal-sms", { on: false, online: true, sellers: false, passOn: false });
  const { currency } = useCurrency();
  const check = (k: "online" | "sellers" | "passOn", label: string) => (
    <label className="flex cursor-pointer items-center gap-3 text-xs text-gray-200">
      <input type="checkbox" checked={cfg[k]} onChange={(e) => setCfg({ ...cfg, [k]: e.target.checked })} className="h-4 w-4 accent-emerald-500" /> {label}
    </label>
  );
  return (
    <div className="space-y-3">
      <h3 className={title}>Envoi du ticket par SMS</h3>
      <div className={`${box} space-y-3`}>
        <Toggle on={cfg.on} onChange={(on) => setCfg({ ...cfg, on })} label="Activer l'envoi du ticket par SMS" />
        <p className="text-xs font-semibold text-gray-300">Où envoyer le ticket par SMS ?</p>
        {check("online", "Achats en ligne (page de paiement)")}
        {check("sellers", "Ventes par vos revendeurs (comptoir et paiement)")}
        <p className="text-xs font-semibold text-gray-300">Qui supporte le coût du SMS ?</p>
        {check("passOn", `Répercuter le coût sur le client (+${formatAmount(convertFromCDF(70, currency))} ${currency})`)}
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Recharger vos crédits</p>
        <CreditPacks packs={[[20, 1400, "Essai"], [100, 7000, "Standard"], [500, 35000, "Pro"], [2000, 140000, "Business"]]} />
      </div>
    </div>
  );
}

/* ───── Infos ───── */
function EditableList({ storeKey, label, add, initial }: { storeKey: string; label: string; add: string; initial: string[] }) {
  const [lines, setLines] = useStored<string[]>(storeKey, initial);
  return (
    <div className={`${box} space-y-2`}>
      <p className="text-xs font-semibold text-gray-300">{label}</p>
      {lines.map((l, i) => (
        <div key={i} className="flex items-center gap-2">
          <input aria-label={label} value={l} onChange={(e) => setLines(lines.map((x, j) => (j === i ? e.target.value : x)))} className={input} />
          <button type="button" onClick={() => setLines(lines.filter((_, j) => j !== i))} aria-label="Supprimer" className={danger}><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      <button type="button" onClick={() => setLines([...lines, ""])} className={ghost}><Plus className="h-3.5 w-3.5" /> {add}</button>
    </div>
  );
}

function InfosTab() {
  return (
    <div className="space-y-3">
      <h3 className={title}>Informations du Portail</h3>
      <EditableList storeKey="fluxion-portal-tips" label="Bon à savoir ! (Infos/Conseils)" add="Ajouter Info" initial={["Connexion haut débit et stable.", "Paiement sécurisé par nos partenaires."]} />
      <EditableList storeKey="fluxion-portal-addresses" label="Adresses de connexion (points de vente)" add="Ajouter Adresse" initial={[]} />
      <EditableList storeKey="fluxion-portal-services" label="Services et produits proposés" add="Ajouter Service/Produit" initial={[]} />
    </div>
  );
}

/* ───── Fidélité ───── */
function FideliteTab() {
  const [on, setOn] = useStored("fluxion-portal-loyalty-on", true);
  const [tiers, setTiers] = useStored("fluxion-portal-loyalty-tiers", [{ spend: 10000, reward: "1GB-24H" }, { spend: 25000, reward: "Illimité-7D" }]);
  return (
    <div className="space-y-3">
      <h3 className={title}>Programme de Fidélité</h3>
      <div className={`${box} space-y-4`}>
        <Toggle on={on} onChange={setOn} label="Activer le Bonus Fidélité Client" />
        <div className={on ? "" : "pointer-events-none opacity-50"}>
          <p className="mb-2 text-xs font-semibold text-gray-300">Paliers de cumul : ticket offert</p>
          <div className="space-y-2">
            {tiers.map((t, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="text-gray-400">Dès</span>
                <input aria-label="Montant cumulé" type="number" min={0} value={t.spend} onChange={(e) => setTiers(tiers.map((x, j) => (j === i ? { ...x, spend: +e.target.value } : x)))} className={`${input} w-28`} />
                <span className="text-gray-400">offrir</span>
                <input aria-label="Ticket offert" value={t.reward} onChange={(e) => setTiers(tiers.map((x, j) => (j === i ? { ...x, reward: e.target.value } : x)))} className={input} />
                <button type="button" onClick={() => setTiers(tiers.filter((_, j) => j !== i))} aria-label="Retirer ce palier" className={danger}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setTiers([...tiers, { spend: 50000, reward: "" }])} className={`${ghost} mt-3`}><Plus className="h-3.5 w-3.5" /> Ajouter un Palier</button>
        </div>
      </div>
    </div>
  );
}

/* ───── Vérification ───── */
function Radios({ name, value, onChange, options }: { name: string; value: string; onChange: (v: string) => void; options: [string, string, string][] }) {
  return (
    <div className="space-y-2">
      {options.map(([k, label, desc]) => (
        <label key={k} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-xs ${value === k ? "border-amber-400 bg-amber-400/10" : "border-[#334155]"}`}>
          <input type="radio" name={name} checked={value === k} onChange={() => onChange(k)} className="mt-0.5 accent-amber-400" />
          <span><b className="block text-white">{label}</b><span className="text-gray-400">{desc}</span></span>
        </label>
      ))}
    </div>
  );
}

function VerificationTab() {
  const [cfg, setCfg] = useStored("fluxion-portal-identification", { on: false, mode: "simple", approval: "auto", sale: "seller" });
  const note = useNote();
  const [otp, setOtp] = useState(false);
  return (
    <div className="space-y-3">
      <h3 className={title}>Identification des Clients</h3>
      <div className={`${box} space-y-3`}>
        <Toggle on={cfg.on} onChange={(on) => setCfg({ ...cfg, on })} label="Activer l'identification des clients" />
        <p className="text-xs font-semibold text-gray-300">Mode d&apos;identification</p>
        <Radios name="id-mode" value={cfg.mode} onChange={(mode) => setCfg({ ...cfg, mode })} options={[["simple", "Identification simple", "Sans vérification SMS."], ["otp", "Identification OTP", "Avec vérification SMS."]]} />
        <p className="text-xs font-semibold text-gray-300">Workflow d&apos;approbation</p>
        <Radios name="id-approval" value={cfg.approval} onChange={(approval) => setCfg({ ...cfg, approval })} options={[["auto", "Approbation automatique", "Les clients enregistrés sont acceptés directement."], ["manual", "Approbation manuelle (Admin)", "Chaque demande est validée dans « Gestion Demandes Clients »."]]} />
        <Link href="/support" className={ghost}><ExternalLink className="h-3.5 w-3.5" /> Gestion Demandes Clients</Link>
      </div>
      {cfg.mode === "otp" && (
        <div className={`${box} space-y-3`}>
          <Field label="Fournisseur d'authentification OTP"><select className={input}><option>SMS FLUXIONWIFI</option></select></Field>
          <p className={title}>Crédits SMS OTP</p>
          <CreditPacks packs={[[10, 700, "Starter"], [50, 3500, "Standard"], [100, 7000, "Pro"], [500, 35000, "Business"]]} />
          <p className={hint}>Vous avez votre propre portail captif ?</p>
          <button type="button" onClick={() => setOtp(true)} className={ghost}>Intégrer OTP dans mon portail</button>
          {otp && <OtpIntegration onClose={() => setOtp(false)} />}
        </div>
      )}
      <div className={`${box} space-y-3`}>
        <p className={title}>Mode de Vente</p>
        <Radios name="sale-mode" value={cfg.sale} onChange={(sale) => setCfg({ ...cfg, sale })} options={[["seller", "Mode Vendeur (Standard)", "Le ticket est vendu au comptoir."], ["client", "Mode Client (Paiement Direct)", "Le client paie depuis le portail."], ["otp", "Mode OTP (Vérification SMS)", "Le numéro est vérifié avant la vente."]]} />
      </div>
      {note.node}
    </div>
  );
}

/* ───── Lier le routeur ───── */
function LierTab() {
  const { routers } = useRouters();
  const note = useNote();
  const [path, setPath] = useStored("fluxion-portal-path", "flash/hotspot");
  const [custom, setCustom] = useState("");
  const cmd = `/tool fetch url="https://www.fluxionwifi.com/api/coordinator/install.rsc" mode=https dst-path=fluxion-install.rsc; /import fluxion-install.rsc`;
  const garden = `/ip hotspot walled-garden add dst-host=www.fluxionwifi.com comment="FLUXIONWIFI"\n/ip hotspot walled-garden add dst-host=*.fluxionwifi.com comment="FLUXIONWIFI"`;
  const folder = path === "custom" ? custom || "hotspot" : path;
  return (
    <div className="space-y-3">
      <h3 className={title}>Publier &amp; Déployer sur le Routeur</h3>
      <div className="flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-100">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        Aucun coordinateur n&apos;a encore été vu sur ce compte. Vérifiez que le routeur est allumé et connecté à Internet, puis collez la commande dans New Terminal.
      </div>
      <div className={`${box} space-y-3`}>
        <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-[#0B1220] p-3 font-mono text-[11px] text-emerald-300">{cmd}</pre>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={cmd}>Copier la commande</CopyButton>
          <button type="button" onClick={() => saveFile("fluxion-portail.rsc", `# Dossier du portail : ${folder}\n${cmd}\n${garden}\n`)} className={ghost}><Download className="h-3.5 w-3.5" /> Télécharger le .rsc</button>
          <button type="button" onClick={() => note.say()} className={ghost}><Settings2 className="h-3.5 w-3.5" /> Vérifier</button>
          <button type="button" onClick={() => note.say()} className={primary}><Upload className="h-3.5 w-3.5" /> Publier le portail</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Routeur" className={`${input} flex-1`}>{routers.length === 0 && <option>Aucun routeur relié</option>}{routers.map((r) => <option key={r.id}>{r.name}</option>)}</select>
          <button type="button" onClick={() => note.say()} className={ghost}><Send className="h-3.5 w-3.5" /> Exécuter par le tunnel</button>
        </div>
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Chemin des fichiers du portail captif</p>
        <Radios name="portal-path" value={path} onChange={setPath} options={[["flash/hotspot", "flash/hotspot", "Routeurs avec stockage flash."], ["hotspot", "hotspot", "Routeurs sans flash (hEX, RB750…)."], ["custom", "Chemin personnalisé", "Avancé."]]} />
        {path === "custom" && <input aria-label="Chemin personnalisé" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="disk1/hotspot" className={input} />}
      </div>
      <div className={`${box} space-y-3`}>
        <p className={title}>Walled Garden</p>
        <pre className="overflow-x-auto rounded-lg bg-[#0B1220] p-3 font-mono text-[11px] text-emerald-300">{garden}</pre>
        <CopyButton text={garden} />
      </div>
      {note.node}
    </div>
  );
}

export function PortalExtraTab({ tab }: { tab: ExtraTab }) {
  return (
    <>
      {tab === "paiement" && <PaymentTab />}
      {tab === "mode" && <ModeTab />}
      {tab === "tarifs" && <TarifsTab />}
      {tab === "integration" && <IntegrationTab />}
      {tab === "sms" && <SmsTab />}
      {tab === "infos" && <InfosTab />}
      {tab === "fidelite" && <FideliteTab />}
      {tab === "verification" && <VerificationTab />}
      {tab === "lier" && <LierTab />}
    </>
  );
}
