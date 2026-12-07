"use client";

import { useState } from "react";
import { Check, Eye, KeyRound, Save, Ticket } from "lucide-react";
import { CHARSETS, passwordFor, randomUser, useConsoleStore, type CharType, type CodeSettings } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, Switch, hint, input, labelClass } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";
import { useCurrency } from "@/hooks/use-currency";
import { DEFAULT_VOUCHER, INSTRUCTIONS, VOUCHER_KEY, instructionText } from "@/lib/voucher";

const TYPES: [CharType, string][] = [
  ["lower", "Minuscules (a–z)"], ["upper", "Majuscules (A–Z)"], ["digits", "Chiffres (0–9)"], ["lower-digits", "Minuscules + chiffres"],
  ["upper-digits", "Majuscules + chiffres"], ["alnum", "Alphanumérique (a–z, A–Z, 0–9)"], ["custom", "Personnalisé…"],
];

const label = `${labelClass} !text-xs`;
const field = `${input} mt-1 font-normal`;
const clamp = (n: number) => Math.min(12, Math.max(3, Math.round(n) || 4));

export default function TicketSettingsPage() {
  const { currency } = useCurrency();
  const { settings, updateSettings } = useConsoleStore();
  const [stored, store] = useStored(VOUCHER_KEY, DEFAULT_VOUCHER);
  const [edited, setEdited] = useState<typeof DEFAULT_VOUCHER | null>(null);
  const [draft, setDraft] = useState<CodeSettings>(settings);
  const [sample, setSample] = useState({ user: "TYGH", password: "0427" });
  const [saved, setSaved] = useState("");

  const v = edited ?? stored;
  const set = (patch: Partial<typeof DEFAULT_VOUCHER>) => setEdited({ ...v, ...patch });
  const currencies = [...new Set([currency, "FCFA", "CDF", "GNF"])];

  function change(patch: Partial<CodeSettings>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    const clean = { ...next, length: clamp(next.length), passLength: clamp(next.passLength) };
    const user = randomUser(clean);
    setSample({ user, password: passwordFor(clean, user) });
  }

  function flash(which: string) {
    setSaved(which);
    setTimeout(() => setSaved(""), 1500);
  }

  const check = (key: "num" | "plan" | "help" | "seller", text: string) => (
    <label className="flex items-center gap-1"><input type="checkbox" checked={v[key]} onChange={(e) => set({ [key]: e.target.checked })} /> {text}</label>
  );

  return (
    <div>
      <PageTitle>Configuration des tickets</PageTitle>
      <FitWidth width={860}>
        <div className="grid grid-cols-2 items-start gap-3">
          <Card header="success" title={<><Ticket className="h-4 w-4" /> Contenu des tickets (voucher)</>}>
            <form onSubmit={(e) => { e.preventDefault(); store(v); flash("voucher"); }} className="space-y-3">
              <label className={label}>Nom du réseau (en-tête du ticket)
                <input className={field} value={v.network} onChange={(e) => set({ network: e.target.value })} />
                <span className={`${hint} block font-normal`}>Repris du portail captif par défaut. C&apos;est ce nom qui s&apos;imprime.</span>
              </label>
              <label className={label}>Ligne d&apos;instruction (pied du ticket)
                <select className={field} value={v.instruction} onChange={(e) => set({ instruction: Number(e.target.value) })}>
                  {INSTRUCTIONS.map((t, i) => <option key={t} value={i}>{t}</option>)}
                </select>
              </label>
              {v.instruction === INSTRUCTIONS.length - 1 && <input aria-label="Texte personnalisé" className={input} placeholder="Votre texte" value={v.custom} onChange={(e) => set({ custom: e.target.value })} />}
              <div>
                <div className="flex">
                  <span className="flex items-center whitespace-nowrap rounded-l border border-r-0 border-[#ced4da] bg-[#e9ecef] px-2 text-xs">Page de statut</span>
                  <input aria-label="Page de statut" className={`${input} rounded-l-none`} placeholder="192.168.88.1 (adresse enregistrée)" value={v.status} onChange={(e) => set({ status: e.target.value })} />
                </div>
                <p className={hint}>Adresse du routeur suivie de « /status » : un client connecté qui la tape voit son temps et ses données restants. Vide = adresse enregistrée du routeur.</p>
                <p className="mt-1 rounded border border-[#dee2e6] bg-[#f8f9fa] px-2 py-1.5 text-[11px]"><b>Sur le ticket :</b> {instructionText(v)}</p>
              </div>
              <div>
                <p className={label}>Afficher sur le ticket</p>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> Afficher :</span>
                  {check("num", "N°")}{check("plan", "Forfait / prix")}{check("help", "Instruction")}{check("seller", "Vendu par")}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className={label}>Symbole monétaire<select className={field} value={v.currency || currency} onChange={(e) => set({ currency: e.target.value })}>{currencies.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label className={label}>Tickets par ligne<select className={field} value={v.perLine} onChange={(e) => set({ perLine: e.target.value })}>{["2", "3", "4", "5"].map((n) => <option key={n}>{n}</option>)}</select></label>
              </div>
              <Btn type="submit" variant="success">{saved === "voucher" ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />} Enregistrer le voucher</Btn>
            </form>
          </Card>

          <Card header="primary" title={<><KeyRound className="h-4 w-4" /> Identifiants par défaut (création auto)</>}>
            <form onSubmit={(e) => { e.preventDefault(); updateSettings({ ...draft, length: clamp(draft.length), passLength: clamp(draft.passLength) }); flash("codes"); }} className="space-y-3">
              <p className={`${hint} !mt-0`}>Ces réglages sont utilisés par la page de vente des tickets pour la création automatique des codes.</p>
              <Switch checked={draft.mode === "voucher"} onChange={(on) => change({ mode: on ? "voucher" : "userpass" })} label={<span className="text-xs">Code unique (utilisateur = mot de passe)</span>} />
              <label className={label}>Type de caractères — utilisateur
                <select className={field} value={draft.userType} onChange={(e) => { const t = e.target.value as CharType; change({ userType: t, userChars: t === "custom" ? draft.userChars : CHARSETS[t] }); }}>
                  {TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-[2fr_1fr] gap-3">
                <label className={label}>Jeu de caractères — utilisateur<input className={field} disabled={draft.userType !== "custom"} value={draft.userChars} onChange={(e) => change({ userChars: e.target.value })} /></label>
                <label className={label}>Longueur<input type="number" min={3} max={12} className={field} value={draft.length} onChange={(e) => change({ length: Number(e.target.value) })} /></label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className={label}>Préfixe utilisateur<input className={field} value={draft.prefix} onChange={(e) => change({ prefix: e.target.value.slice(0, 6) })} /></label>
                <label className={label}>Suffixe utilisateur<input className={field} value={draft.suffix} onChange={(e) => change({ suffix: e.target.value.slice(0, 6) })} /></label>
              </div>
              {draft.mode === "userpass" && (
                <div className="space-y-3 border-t border-[#dee2e6] pt-3">
                  <label className={label}>Méthode du mot de passe
                    <select className={field} value={draft.passMethod} onChange={(e) => change({ passMethod: e.target.value as CodeSettings["passMethod"] })}>
                      <option value="random">Aléatoire indépendant</option>
                      <option value="extract">Extrait du nom d&apos;utilisateur</option>
                    </select>
                  </label>
                  <div className="grid grid-cols-[2fr_1fr] gap-3">
                    <label className={label}>Jeu de caractères — mot de passe<input className={field} disabled={draft.passMethod !== "random"} value={draft.passChars} onChange={(e) => change({ passChars: e.target.value })} /></label>
                    <label className={label}>Longueur<input type="number" min={3} max={12} className={field} value={draft.passLength} onChange={(e) => change({ passLength: Number(e.target.value) })} /></label>
                  </div>
                </div>
              )}
              <Btn type="submit" variant="success">{saved === "codes" ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />} Enregistrer les identifiants</Btn>
              <p className={hint}>Aperçu : <span className="font-mono">{sample.user}</span> / <span className="font-mono">{sample.password}</span></p>
            </form>
          </Card>
        </div>
      </FitWidth>
    </div>
  );
}
