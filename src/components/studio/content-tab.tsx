"use client";

// Onglet « Contenu » de l'atelier : densité, composants, textes, tarifs, contact, images et lieux.

import { Dices, ImagePlus, Plus, Star } from "lucide-react";
import { ANGLES, BADGES, BRIEFS, DENSITIES, PARTS, type Density, type StudioContent, type Tariff, type TariffMode } from "@/lib/studio-content";

export interface StudioImages { picture: string; logo: string; place: "Dans un cadre" | "En plein fond" }

const field = "mt-1 w-full rounded-xl border border-[#334155] bg-[#111827] px-3 py-2 text-sm text-white focus:border-pink-400 focus:outline-none";
const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-gradient-to-r from-pink-500 to-orange-400 text-white" : "border border-white/10 bg-[#161B33] text-slate-300"}`;
const label = "block text-xs font-bold uppercase text-slate-500";
const box = "rounded-xl border border-white/10 bg-[#0F1428] p-3";
const summary = "cursor-pointer text-sm font-bold text-white";
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function Dice({ onClick }: { onClick: () => void }) {
  return <button type="button" aria-label="Au hasard" title="Au hasard" onClick={onClick} className={chip(false)}><Dices className="h-3.5 w-3.5" /></button>;
}

export function ContentTab({ content, onChange, tariffs, portalCount, images, onImages }: {
  content: StudioContent;
  onChange: (patch: Partial<StudioContent>) => void;
  tariffs: Tariff[];
  portalCount: number;
  images: StudioImages;
  onImages: (patch: Partial<StudioImages>) => void;
}) {
  const setTariff = (i: number, patch: Partial<Tariff>) => onChange({ tariffs: tariffs.map((t, k) => (k === i ? { ...t, ...patch } : t)) });

  function readImage(file: File | undefined, key: "picture" | "logo") {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImages({ [key]: String(reader.result) });
    reader.readAsDataURL(file);
  }

  const text = (key: "brand" | "headline" | "badge" | "wifi" | "phone" | "caption" | "web" | "payment" | "mention" | "link", title: string, placeholder = "") => (
    <label className={label}>{title}<input value={content[key]} maxLength={80} placeholder={placeholder} onChange={(e) => onChange({ [key]: e.target.value })} className={`${field} font-normal normal-case`} /></label>
  );
  const area = (key: "steps" | "places" | "services", title: string) => (
    <label className={label}>{title}<textarea rows={3} value={content[key]} onChange={(e) => onChange({ [key]: e.target.value })} className={`${field} font-normal normal-case`} /></label>
  );

  return (
    <div className="space-y-3">
      <div>
        <p className={`${label} mb-2`}>Densité</p>
        <div className="flex gap-2">
          {(Object.keys(DENSITIES) as Density[]).map((d) => (
            <button key={d} type="button" title={DENSITIES[d].help} aria-pressed={content.density === d} onClick={() => onChange({ density: d, parts: [...DENSITIES[d].parts], tariffMode: d === "Flyer" ? "Grille entière" : d === "Rue" ? "Prix unique" : "3 vedettes" })} className={chip(content.density === d)}>{d}</button>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-400">{DENSITIES[content.density].help}</p>
      </div>

      <div>
        <p className={`${label} mb-2`}>Composants de l&apos;affiche</p>
        <div className="flex flex-wrap gap-1.5">
          {PARTS.map((p) => {
            const on = content.parts.includes(p);
            return <button key={p} type="button" aria-pressed={on} onClick={() => onChange({ parts: on ? content.parts.filter((x) => x !== p) : [...content.parts, p] })} className={chip(on)}>{p}</button>;
          })}
        </div>
      </div>

      <details open className={box}>
        <summary className={summary}>Textes</summary>
        <div className="mt-3 space-y-3">
          {text("brand", "Nom du réseau")}
          {text("headline", "Accroche")}
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(ANGLES).map((a) => <button key={a} type="button" onClick={() => onChange({ headline: pick(ANGLES[a]) })} className={chip(ANGLES[a].includes(content.headline))}>{a}</button>)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.values(ANGLES).find((list) => list.includes(content.headline)) ?? ANGLES["Le prix"]).map((h) => <button key={h} type="button" onClick={() => onChange({ headline: h })} className={chip(content.headline === h)}>{h}</button>)}
            <Dice onClick={() => onChange({ headline: pick(Object.values(ANGLES).flat()) })} />
          </div>
          <label className={label}>Texte bref<textarea rows={2} maxLength={120} value={content.brief} onChange={(e) => onChange({ brief: e.target.value })} className={`${field} font-normal normal-case`} /></label>
          <div className="flex flex-wrap gap-1.5">
            {BRIEFS.map((b) => <button key={b} type="button" title={b} onClick={() => onChange({ brief: b })} className={`${chip(content.brief === b)} max-w-[240px] truncate`}>{b}</button>)}
            <Dice onClick={() => onChange({ brief: pick(BRIEFS) })} />
          </div>
          {text("badge", "Badge promo")}
          <div className="flex flex-wrap gap-1.5">
            {BADGES.map((b) => <button key={b} type="button" onClick={() => onChange({ badge: b })} className={chip(content.badge === b)}>{b}</button>)}
            <Dice onClick={() => onChange({ badge: pick(BADGES) })} />
          </div>
        </div>
      </details>

      <details className={box}>
        <summary className={summary}>Tarifs <span className="font-normal text-slate-400">({portalCount} de votre portail)</span></summary>
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {(["Grille entière", "3 vedettes", "Prix unique"] as TariffMode[]).map((m) => <button key={m} type="button" onClick={() => onChange({ tariffMode: m })} className={chip(content.tariffMode === m)}>{m}</button>)}
          </div>
          <p className="text-xs text-slate-400">Coché = affiché · étoile = vedette · le libellé se modifie</p>
          {tariffs.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="checkbox" aria-label={`Afficher ${t.label}`} checked={t.on} onChange={(e) => setTariff(i, { on: e.target.checked })} className="h-4 w-4 accent-pink-500" />
              <input aria-label="Libellé" value={t.label} onChange={(e) => setTariff(i, { label: e.target.value })} className={`${field} !mt-0 min-w-0 flex-1`} />
              <input aria-label="Prix" type="number" min={0} value={t.price} onChange={(e) => setTariff(i, { price: Number(e.target.value) })} className={`${field} !mt-0 !w-24`} />
              <button type="button" aria-label="Vedette" title="Vedette" aria-pressed={t.star} onClick={() => setTariff(i, { star: !t.star })} className="p-1"><Star className={`h-4 w-4 ${t.star ? "fill-amber-300 text-amber-300" : "text-slate-500"}`} /></button>
            </div>
          ))}
          <button type="button" onClick={() => onChange({ tariffs: [...tariffs, { label: "Nouveau tarif", price: 0, on: true, star: false }] })} className={`inline-flex items-center gap-1 ${chip(false)}`}><Plus className="h-3.5 w-3.5" /> Ajouter un tarif</button>
        </div>
      </details>

      <details className={box}>
        <summary className={summary}>Contact &amp; QR code</summary>
        <div className="mt-3 space-y-3">
          {text("wifi", "Nom du Wi-Fi", "Nom du réseau Wi-Fi")}
          {text("phone", "Numéro affiché")}
          <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={content.isWhatsapp} onChange={(e) => onChange({ isWhatsapp: e.target.checked })} className="accent-pink-500" /> C&apos;est aussi mon WhatsApp</label>
          <p className={label}>Le QR code ouvre…</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" disabled title="Indisponible" className={`${chip(false)} opacity-50`}>Portail en ligne</button>
            {(["WhatsApp", "Lien perso"] as const).map((q) => <button key={q} type="button" onClick={() => onChange({ qrTarget: q })} className={chip(content.qrTarget === q)}>{q}</button>)}
          </div>
          {content.qrTarget === "Lien perso" && text("link", "Lien du QR code", "https://")}
          <p className="text-xs text-slate-400">Activez le portail en ligne (Choisir un portail → En ligne) : le QR mènera directement à l&apos;achat de tickets.</p>
          {text("caption", "Légende du QR")}
          {text("web", "Adresse web affichée")}
          {text("payment", "Moyens de paiement")}
        </div>
      </details>

      <details className={box}>
        <summary className={summary}>Image &amp; logo</summary>
        <div className="mt-3 space-y-3">
          <label className={`inline-flex cursor-pointer items-center gap-1.5 ${chip(false)}`}><ImagePlus className="h-3.5 w-3.5" /> Choisir une image<input type="file" accept="image/*" className="sr-only" onChange={(e) => readImage(e.target.files?.[0], "picture")} /></label>
          <p className={label}>Place de l&apos;image</p>
          <div className="flex gap-1.5">
            {(["Dans un cadre", "En plein fond"] as const).map((p) => <button key={p} type="button" onClick={() => onImages({ place: p })} className={chip(images.place === p)}>{p}</button>)}
          </div>
          <p className={label}>Logo</p>
          <label className={`inline-flex cursor-pointer items-center gap-1.5 ${chip(false)}`}><ImagePlus className="h-3.5 w-3.5" /> Importer mon logo<input type="file" accept="image/*" className="sr-only" onChange={(e) => readImage(e.target.files?.[0], "logo")} /></label>
        </div>
      </details>

      <details className={box}>
        <summary className={summary}>Étapes, lieux &amp; services</summary>
        <div className="mt-3 space-y-3">
          {area("steps", "Comment se connecter (une étape par ligne)")}
          {area("places", "Points de vente")}
          {area("services", "Services sur place")}
          {text("mention", "Mention")}
        </div>
      </details>
    </div>
  );
}
