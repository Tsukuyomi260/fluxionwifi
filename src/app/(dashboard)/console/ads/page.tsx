"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Film, Gift, Info, Layers, Megaphone, Radio, Shuffle, ToggleLeft, Trophy } from "lucide-react";
import { Card, PageTitle, Switch } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";
import { useCurrency } from "@/hooks/use-currency";

const SOURCES = [
  { key: "platform", label: "Annonces FLUXIONWIFI", icon: Layers },
  { key: "mix", label: "Mixte", icon: Shuffle },
  { key: "own", label: "Mon annonce", icon: Film },
];

const RANKING: [string, number][] = [["Fl•••", 7943], ["Ka•••", 875], ["WI•••A", 678], ["Ma•••o", 538], ["Do•••5", 330]];

const dark = "h-8 rounded border border-white/15 bg-[#0f1535] px-2 text-xs text-white";

export default function ConsoleAdsPage() {
  const { currency } = useCurrency();
  const [cfg, setCfg] = useStored("fluxion-ads-v2", { on: false, source: "platform", text: "", offer: false, minutes: "10", cap: "50", speed: "normal" });
  const [saved, setSaved] = useState(false);
  const set = (patch: Partial<typeof cfg>) => setCfg({ ...cfg, ...patch });
  const box = "rounded-lg border border-white/10 bg-white/5 p-3";

  return (
    <div>
      <PageTitle>Publicité dynamique</PageTitle>
      <Card outline="#007bff" title={<><Megaphone className="h-4 w-4" /> Publicité dynamique</>}>
        <p className="mb-2 text-xs text-[#6c757d]">Bannière défilante au-dessus de l&apos;achat de ticket, annonce juste après. Cocher ou décocher la case s&apos;applique tout de suite, sans republier le portail.</p>
        <Switch checked={cfg.on} onChange={(on) => set({ on })} label={<span className="flex items-center gap-1.5 text-xs"><Megaphone className="h-3.5 w-3.5 text-[#fd7e14]" /> Publicité dynamique (bannière + annonce)</span>} />

        <div className="mt-3 space-y-2 rounded-xl bg-[#161b40] p-3 text-white">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#f59e0b] p-1.5"><Megaphone className="h-4 w-4" /></span>
            <b className="text-sm">Publicité dynamique</b>
            <span className="ml-auto" title="La publicité de vos portails et ce qu'elle vous rapporte"><Info className="h-4 w-4 text-white/60" /></span>
          </div>
          {!cfg.on && <p className="flex items-center gap-1.5 rounded bg-[#f59e0b]/15 px-3 py-1.5 text-[11px] text-[#fcd34d]"><ToggleLeft className="h-3.5 w-3.5" /> Désactivée : cochez « Publicité dynamique » ci-dessus</p>}

          <div className="grid grid-cols-3 gap-2">
            {SOURCES.map((s) => (
              <button key={s.key} type="button" aria-pressed={cfg.source === s.key} onClick={() => set({ source: s.key })} className={`flex items-center gap-2 rounded-lg border p-2.5 text-left text-xs font-bold ${cfg.source === s.key ? "border-[#f59e0b] bg-[#f59e0b]/15" : "border-white/10 bg-white/5"}`}>
                <s.icon className="h-4 w-4 shrink-0" /> {s.label}
              </button>
            ))}
          </div>
          {cfg.source !== "platform" && <textarea aria-label="Texte de votre annonce" rows={2} placeholder="Texte de votre annonce" value={cfg.text} onChange={(e) => set({ text: e.target.value })} className="w-full rounded border border-white/15 bg-[#0f1535] p-2 text-xs text-white" />}

          <div className="grid grid-cols-3 gap-2">
            {[["Aujourd'hui", `0 ${currency}`, "0 consultation · 0 clic"], ["30 jours", `0 ${currency}`, "0 consultation"], ["Vue à l'écran", "0", "sur 0 ouverture"]].map(([t, v, s]) => (
              <div key={t} className={box}>
                <p className="text-[10px] font-bold uppercase text-white/60">{t}</p>
                <p className="text-lg font-bold text-[#fbbf24]">{v}</p>
                <p className="text-[10px] text-white/60">{s}</p>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-1.5 rounded bg-[#10b981]/15 px-3 py-1.5 text-[11px] text-[#6ee7b7]"><Radio className="h-3.5 w-3.5" /> 2 annonces en diffusion</p>
          <p className="flex items-center gap-1.5 rounded bg-[#f59e0b]/15 px-3 py-1.5 text-[11px] text-[#fcd34d]"><Gift className="h-3.5 w-3.5" /> Activez maintenant : +25 % sur vos gains pendant 30 jours</p>

          <div className={box}>
            <p className="flex items-center gap-1.5 text-xs font-bold"><Gift className="h-3.5 w-3.5 text-[#fbbf24]" /> Minutes d&apos;Internet offertes</p>
            <p className="my-1.5 text-[11px] text-white/60">Le client regarde l&apos;annonce jusqu&apos;au bout du compte à rebours et reçoit quelques minutes gratuites : il voit votre réseau fonctionner, et il regarde vraiment l&apos;annonce. Un seul ticket par téléphone et par jour.</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={cfg.offer} onChange={(e) => set({ offer: e.target.checked })} /> Offrir</label>
              <select aria-label="Durée" className={dark} value={cfg.minutes} onChange={(e) => set({ minutes: e.target.value })}>{["5", "10", "15", "20", "30"].map((m) => <option key={m} value={m}>{m} min</option>)}</select>
              <select aria-label="Volume" className={dark} value={cfg.cap} onChange={(e) => set({ cap: e.target.value })}>{["20", "50", "100", "200"].map((m) => <option key={m} value={m}>{m} Mo au plus</option>)}</select>
              <select aria-label="Débit" className={dark} value={cfg.speed} onChange={(e) => set({ speed: e.target.value })}>
                <option value="normal">Débit normal</option><option value="512">Débit 512k/512k</option><option value="1m">Débit 1M/1M</option><option value="2m">Débit 2M/2M</option>
              </select>
              <button type="button" onClick={() => { set({}); setSaved(true); setTimeout(() => setSaved(false), 1500); }} className="inline-flex h-8 items-center gap-1.5 rounded border border-white/25 px-3 text-xs font-bold"><Check className="h-3.5 w-3.5" /> {saved ? "Enregistré" : "Enregistrer"}</button>
            </div>
          </div>

          <div className={box}>
            <p className="mb-1 flex items-center gap-1.5 text-xs font-bold"><Trophy className="h-3.5 w-3.5 text-[#fbbf24]" /> Classement du mois</p>
            <ol className="divide-y divide-white/10 text-[11px]">
              {RANKING.map(([n, v], i) => <li key={n} className="flex justify-between py-1.5"><span>{i + 1}. {n}</span><span>{v.toLocaleString("fr-FR")} {currency}</span></li>)}
            </ol>
          </div>
          <p className="text-[11px] text-white/60">Une entreprise veut toucher les clients de tous les WiFi FLUXIONWIFI ? <Link href="/services" className="text-[#93c5fd] underline">Annoncer sur les portails</Link></p>
        </div>
      </Card>
    </div>
  );
}
