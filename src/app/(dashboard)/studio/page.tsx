"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, ClipboardList, Copy, Crown, Download, FolderOpen, LayoutDashboard, LayoutGrid, Package, Paintbrush,
  Play, Receipt, Save, Shuffle, Sparkles, Trash2, Truck, Video, Zap,
} from "lucide-react";
import { Poster } from "@/components/studio/poster";
import { SUPPORT_WHATSAPP } from "@/lib/support";
import { useStored } from "@/components/console/ui";
import { FILTERS, LIGHTS, STYLES, palettes } from "@/lib/studio-data";
import { ContentTab, type StudioImages } from "@/components/studio/content-tab";
import { FormatTab } from "@/components/studio/format-tab";
import { DEFAULT_CONTENT, DEMO_TARIFFS, SIZES, orient, shownTariffs, sizeLabel, type Orientation, type Size, type StudioContent, type Tariff } from "@/lib/studio-content";
import { useTickets } from "@/hooks/use-tickets";
import { qrUrl } from "@/lib/studio-qr";
import { ExportMenu } from "@/components/studio/export-menu";

type Section = "atelier" | "galerie" | "creations" | "annonce" | "livraison" | "pack" | "commandes";
type Tab = "style" | "contenu" | "format";
interface Creation { id: string; palette: number; style: number; title: string; subtitle: string; details: string; brand: string }
interface Order { id: string; label: string; price: number; at: string; status: "En attente de paiement" | "Annulée" }

const SECTIONS: { key: Section; label: string; icon: typeof Video }[] = [
  { key: "atelier", label: "Atelier", icon: Paintbrush },
  { key: "galerie", label: "Galerie des styles", icon: LayoutGrid },
  { key: "creations", label: "Mes créations", icon: FolderOpen },
  { key: "annonce", label: "Annonce vidéo", icon: Video },
  { key: "livraison", label: "Impression livrée", icon: Truck },
  { key: "pack", label: "Pack Studio Pro", icon: Package },
  { key: "commandes", label: "Mes commandes", icon: ClipboardList },
];

const AD_TYPES = [
  ["Annonce dynamique", "Ouverture cinéma, logo sur un drop musical, scènes animées, appel WhatsApp."],
  ["Avant / Après", "La même journée sans puis avec votre Wi-Fi, en écran partagé."],
  ["Quiz", "« Vrai ou faux ? », compte à rebours, appel à commenter."],
  ["Spécial pays", "Carte, villes et opérateurs de votre pays, devise locale."],
];
const DURATIONS: [string, number][] = [["30 s", 500], ["60 s", 900], ["120 s", 1200], ["240 s", 1500]];
const FORMATS = ["Vertical 9:16 (statut, Reels, TikTok)", "Portrait 4:5 (fil Facebook / Instagram)", "Paysage 16:9 (YouTube, écran)", "Carré 1:1"];

const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-gradient-to-r from-pink-500 to-orange-400 text-white" : "border border-white/10 bg-[#161B33] text-slate-300"}`;
const field = "w-full rounded-xl border border-[#334155] bg-[#111827] px-4 py-2.5 text-sm text-white focus:border-pink-400 focus:outline-none";

export default function StudioPage() {
  const [section, setSection] = useState<Section>("atelier");
  const [tab, setTab] = useState<Tab>("style");
  const [palette, setPalette] = useState(0);
  const [style, setStyle] = useState(0);
  const [filter, setFilter] = useState("Tous");
  const [light, setLight] = useState<(typeof LIGHTS)[number]>("Douce");
  const [content, setContent] = useStored<StudioContent>("fluxion-studio-content", DEFAULT_CONTENT);
  const [images, setImages] = useState<StudioImages>({ picture: "", logo: "", place: "Dans un cadre" });
  const [size, setSize] = useState<Size>(SIZES[0]);
  const [orientation, setOrientation] = useState<Orientation>("Auto");
  const [proof, setProof] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { profiles } = useTickets();
  const tariffs: Tariff[] = content.tariffs ?? (profiles.length ? profiles.map((p, i) => ({ label: p.name, price: p.price, on: true, star: i < 3 })) : DEMO_TARIFFS);
  const main = shownTariffs(tariffs, content.tariffMode)[0];
  const text = { title: String(main?.price ?? 1500), subtitle: content.headline, details: content.brief, brand: content.brand };
  const extra = { content, tariffs, picture: images.picture, logo: images.logo, fullPicture: images.place === "En plein fond" };
  const format = orient(size, orientation);
  const [creations, setCreations] = useStored<Creation[]>("fluxion-studio-creations", []);
  const [orders, setOrders] = useStored<Order[]>("fluxion-studio-orders", []);
  const [ad, setAd] = useState({ type: 0, duration: 1, format: 0, tone: "Dynamique", voice: "Féminine", phone: "", notes: "", express: false });
  const [note, setNote] = useState<string | null>(null);
  const [animate, setAnimate] = useState(false);
  const [print, setPrint] = useState({ support: "Affiche A3", quantity: 10, city: "" });

  const glow = light === "Aucune" ? 0 : light === "Douce" ? 0.2 : 0.45;
  const visible = STYLES.map((s, i) => ({ s, i })).filter(({ s }) => filter === "Tous" || s.family === filter);
  const adPrice = Math.round(DURATIONS[ad.duration][1] * (ad.express ? 1.5 : 1));

  function say(m: string) {
    setNote(m);
    setTimeout(() => setNote(null), 4000);
  }

  function order(label: string, price: number) {
    setOrders([{ id: `${orders.length + 1}-${label}`, label, price, at: new Date().toLocaleString("fr-FR"), status: "En attente de paiement" }, ...orders]);
    setSection("commandes");
    say("Commande enregistrée. Le paiement sera activé avec la partie technique.");
  }

  const filterBar = (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {FILTERS.map((f) => <button key={f} onClick={() => setFilter(f)} className={chip(filter === f)}>{f}</button>)}
    </div>
  );

  return (
    <div className="-m-4 flex min-h-screen flex-col bg-[#0B0F1F] text-white lg:-m-6 lg:flex-row">
      <aside className="hidden w-56 shrink-0 border-r border-[#2D2A5A] bg-[#1E1B3A] p-3 lg:block">
        <h1 className="px-2 py-3 text-lg font-extrabold">FLUXIONWIFI <span className="text-pink-400">STUDIO</span></h1>
        {SECTIONS.map((s) => (
          <button key={s.key} onClick={() => setSection(s.key)} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${section === s.key ? "bg-pink-500/20 text-pink-300" : "text-slate-300 hover:bg-white/5"}`}>
            <s.icon className="h-4 w-4" /> {s.label}
          </button>
        ))}
        <p className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase text-slate-500">Ailleurs</p>
        {([["/dashboard", "Tableau de bord", LayoutDashboard], ["/finance/billing", "Facturation", Receipt], ["/tutorials", "Tutoriel vidéo", Play]] as [string, string, typeof Play][]).map(([href, label, Icon]) => (
          <Link key={href} href={href} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5"><Icon className="h-4 w-4" /> {label}</Link>
        ))}
      </aside>

      <div className="min-w-0 flex-1 p-4">
        <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {SECTIONS.map((s) => <button key={s.key} onClick={() => setSection(s.key)} className={`shrink-0 ${chip(section === s.key)}`}>{s.label}</button>)}
        </div>
        {note && <p className="mb-3 rounded-lg bg-pink-500/15 px-3 py-2 text-sm text-pink-200">{note}</p>}

        {section === "atelier" && (
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-3 flex gap-2">
                {(["style", "contenu", "format"] as Tab[]).map((t) => <button key={t} onClick={() => setTab(t)} className={`capitalize ${chip(tab === t)}`}>{t}</button>)}
              </div>
              {tab === "style" && (
                <>
                  <p className="mb-2 text-xs font-bold uppercase text-slate-500">Palette</p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
                    {palettes.map((p, i) => (
                      <button key={p.name} onClick={() => setPalette(i)} className={`relative rounded-xl border p-2 ${palette === i ? "border-pink-400 bg-white/10" : "border-white/10"}`}>
                        {p.pro && <Crown className="absolute right-1 top-1 h-3 w-3 text-emerald-400" />}
                        <span className="flex gap-0.5">{p.colors.map((c, k) => <span key={k} className="h-6 flex-1 rounded" style={{ background: c }} />)}</span>
                        <span className="mt-1 block truncate text-[10px] text-slate-300">{p.name}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mb-2 mt-5 text-xs font-bold uppercase text-slate-500">Lumière</p>
                  <div className="flex gap-2">{LIGHTS.map((l) => <button key={l} onClick={() => setLight(l)} className={chip(light === l)}>{l}</button>)}</div>
                  <p className="mb-2 mt-5 text-xs font-bold uppercase text-slate-500">Style</p>
                  {filterBar}
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
                    {visible.map(({ s, i }) => (
                      <button key={s.name} onClick={() => setStyle(i)} className={`overflow-hidden rounded-xl border-2 ${style === i ? "border-pink-400" : "border-transparent"}`}>
                        <Poster palette={palettes[palette]} styleIndex={i} text={text} glow={glow} />
                        <span className="block truncate bg-[#161B33] px-1 py-1 text-[10px]">{s.name}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {tab === "contenu" && (
                <ContentTab
                  content={content}
                  onChange={(patch) => setContent({ ...content, ...patch })}
                  tariffs={tariffs}
                  portalCount={profiles.length}
                  images={images}
                  onImages={(patch) => setImages((i) => ({ ...i, ...patch }))}
                />
              )}
              {tab === "format" && <FormatTab size={size} onSize={setSize} orientation={orientation} onOrientation={setOrientation} proof={proof} onProof={setProof} />}
            </div>

            <div className="order-1 lg:order-2">
              <div className="mb-2 flex items-center gap-1">
                <button aria-label="Style précédent" onClick={() => setStyle((style + STYLES.length - 1) % STYLES.length)} className="rounded-lg p-1.5 hover:bg-white/10"><ChevronLeft className="h-4 w-4" /></button>
                <span className="flex-1 truncate text-sm font-bold text-amber-300">{STYLES[style].name}</span>
                <button aria-label="Style suivant" onClick={() => setStyle((style + 1) % STYLES.length)} className="rounded-lg p-1.5 hover:bg-white/10"><ChevronRight className="h-4 w-4" /></button>
                <button aria-label="Variation" title="Variation" onClick={() => setPalette((palette + 1) % palettes.length)} className="rounded-lg p-1.5 hover:bg-white/10"><Shuffle className="h-4 w-4" /></button>
                <button aria-label="Surprends-moi" title="Surprends-moi" onClick={() => { setPalette(Math.floor(Math.random() * palettes.length)); setStyle(Math.floor(Math.random() * STYLES.length)); }} className="rounded-lg p-1.5 hover:bg-white/10"><Sparkles className="h-4 w-4" /></button>
              </div>
              <div className={`mx-auto max-w-[260px] overflow-hidden rounded-2xl shadow-2xl lg:max-w-none ${animate ? "animate-pulse" : ""} ${proof ? "saturate-[0.8] brightness-95" : ""}`}>
                <Poster id="poster-main" palette={palettes[palette]} styleIndex={style} text={text} glow={glow} extra={extra} size={format} />
              </div>
              <p className="mt-1 text-center text-xs text-slate-400">{format.name} · {sizeLabel(format)}</p>
              {content.parts.includes("QR code") && !qrUrl(content) && (
                <p role="status" className="mt-1 text-center text-xs text-amber-300">
                  QR code masqué : {content.qrTarget === "WhatsApp" ? "saisissez votre numéro avec l'indicatif (+243…)" : "saisissez votre lien"} dans Contenu, « Contact & QR code ».
                </p>
              )}
              <div className="mt-3 flex justify-center gap-2">
                <button type="button" onClick={() => setExporting(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-pink-500 px-4 py-2 text-xs font-bold"><Download className="h-3.5 w-3.5" /> Exporter</button>
                <button aria-label="Animation" title="Animation" aria-pressed={animate} onClick={() => setAnimate(!animate)} className={`rounded-lg border p-2 ${animate ? "border-pink-400 bg-pink-500/20" : "border-white/10"}`}><Zap className="h-4 w-4" /></button>
                <button aria-label="Enregistrer" onClick={() => { setCreations([{ id: `${creations.length}-${style}-${palette}`, palette, style, ...text }, ...creations]); say("Affiche enregistrée dans « Mes créations »."); }} className="rounded-lg border border-white/10 p-2"><Save className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        )}

        {section === "galerie" && (
          <div>
            <h2 className="text-xl font-bold">Galerie des styles</h2>
            <p className="mb-3 text-sm text-slate-400">Votre réseau, vos tarifs, votre contact — dans chaque style. Touchez pour l&apos;ouvrir dans l&apos;atelier.</p>
            {filterBar}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
              {visible.map(({ s, i }) => (
                <button key={s.name} onClick={() => { setStyle(i); setSection("atelier"); }} className="overflow-hidden rounded-xl border border-white/10 bg-[#161B33] text-left">
                  <Poster palette={palettes[i % palettes.length]} styleIndex={i} text={text} />
                  <span className="block px-2 pt-1.5 text-xs font-semibold">{s.name}</span><span className="block px-2 pb-1.5 text-[10px] leading-tight text-slate-400">{s.family} · {s.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === "creations" && (
          <div>
            <h2 className="mb-3 text-xl font-bold">Mes créations</h2>
            {creations.length === 0 && <p className="text-sm text-slate-400">Aucune affiche enregistrée.</p>}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {creations.map((c) => (
                <div key={c.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#161B33]">
                  <Poster palette={palettes[c.palette]} styleIndex={c.style} text={c} />
                  <div className="flex items-center gap-2 px-2 py-1.5 text-xs">
                    <span className="flex-1 truncate">{c.brand} — {STYLES[c.style].name}</span>
                    <button aria-label="Reprendre" onClick={() => { setPalette(c.palette); setStyle(c.style); setContent({ ...content, headline: c.subtitle, brief: c.details, brand: c.brand }); setSection("atelier"); }}><Copy className="h-4 w-4" /></button>
                    <button aria-label="Supprimer" onClick={() => setCreations(creations.filter((x) => x.id !== c.id))}><Trash2 className="h-4 w-4 text-red-400" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === "annonce" && (
          <div className="mx-auto max-w-3xl space-y-4">
            <h2 className="text-xl font-bold">Annonce vidéo</h2>
            <p className="text-sm text-slate-400">Voix humaine, musique et sous-titres, prête pour Facebook, WhatsApp et TikTok.</p>
            <p className="text-xs font-bold uppercase text-slate-500">1 · Type d&apos;annonce</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {AD_TYPES.map(([name, desc], i) => (
                <button key={name} onClick={() => setAd({ ...ad, type: i })} className={`rounded-xl border-2 bg-[#161B33] p-3 text-left ${ad.type === i ? "border-pink-400" : "border-transparent"}`}>
                  <span className="block text-sm font-bold">{name}</span><span className="text-xs text-slate-400">{desc}</span>
                </button>
              ))}
            </div>
            <p className="text-xs font-bold uppercase text-slate-500">2 · Durée</p>
            <div className="flex flex-wrap gap-2">{DURATIONS.map(([d, p], i) => <button key={d} onClick={() => setAd({ ...ad, duration: i })} className={chip(ad.duration === i)}>{d} · {p} FCFA</button>)}</div>
            <p className="text-xs font-bold uppercase text-slate-500">3 · Format</p>
            <div className="flex flex-wrap gap-2">{FORMATS.map((f, i) => <button key={f} onClick={() => setAd({ ...ad, format: i })} className={chip(ad.format === i)}>{f}</button>)}</div>
            <p className="text-xs font-bold uppercase text-slate-500">4 · Votre message</p>
            <div className="flex flex-wrap gap-2">{["Dynamique", "Posé", "Drôle", "Prestige"].map((t) => <button key={t} onClick={() => setAd({ ...ad, tone: t })} className={chip(ad.tone === t)}>{t}</button>)}</div>
            <div className="flex gap-2">{["Féminine", "Masculine"].map((v) => <button key={v} onClick={() => setAd({ ...ad, voice: v })} className={chip(ad.voice === v)}>Voix {v.toLowerCase()}</button>)}</div>
            <input value={ad.phone} onChange={(e) => setAd({ ...ad, phone: e.target.value })} placeholder="WhatsApp de contact (affiché)" className={field} />
            <textarea value={ad.notes} onChange={(e) => setAd({ ...ad, notes: e.target.value })} placeholder="Consignes : lieux à citer, couleurs, choses à éviter…" rows={3} className={field} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ad.express} onChange={(e) => setAd({ ...ad, express: e.target.checked })} className="accent-pink-500" /> Express 48 h (+50 %)</label>
            <div className="rounded-xl bg-[#161B33] p-4">
              <p className="flex justify-between text-sm"><span>{AD_TYPES[ad.type][0]} — {DURATIONS[ad.duration][0]}</span><b className="text-2xl text-pink-300">{adPrice} FCFA</b></p>
              <p className="text-xs text-slate-400">Livraison sous 3 jours après paiement.</p>
              <button onClick={() => order(`Annonce vidéo « ${AD_TYPES[ad.type][0]} » ${DURATIONS[ad.duration][0]}`, adPrice)} className="mt-3 w-full rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 py-3 text-sm font-bold">Commander et payer</button>
            </div>
          </div>
        )}

        {section === "livraison" && (
          <div className="mx-auto max-w-xl space-y-4">
            <h2 className="text-xl font-bold">Impression livrée</h2>
            <p className="text-sm text-slate-400">Votre affiche en cours, imprimée puis envoyée chez vous. Le prix est confirmé avant tout paiement.</p>
            <select aria-label="Support" value={print.support} onChange={(e) => setPrint({ ...print, support: e.target.value })} className={field}>
              {["Affiche A3", "Bâche 1×2 m", "Flyer A5", "Carte de visite"].map((f) => <option key={f}>{f}</option>)}
            </select>
            <input aria-label="Quantité" type="number" min={1} value={print.quantity} onChange={(e) => setPrint({ ...print, quantity: Number(e.target.value) })} className={field} />
            <input aria-label="Ville de livraison" value={print.city} onChange={(e) => setPrint({ ...print, city: e.target.value })} placeholder="Ville de livraison" className={field} />
            <a href={`${SUPPORT_WHATSAPP}?text=${encodeURIComponent(`Devis impression : ${print.quantity} x ${print.support}, livraison à ${print.city || "(à préciser)"}.`)}`} target="_blank" rel="noopener noreferrer" className="block w-full rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 py-3 text-center text-sm font-bold">Demander un devis</a>
          </div>
        )}

        {section === "pack" && (
          <div className="mx-auto max-w-3xl">
            <h2 className="text-xl font-bold">Pack Studio Pro</h2>
            <p className="mb-4 text-sm text-slate-400">Tous les styles, exports vectoriels pour l&apos;imprimeur, vidéos et pack réseaux sociaux sans limite.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {([["1 mois", 2000, ""], ["12 mois", 15000, "-38 %"]] as const).map(([label, price, promo]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-[#161B33] p-5">
                  <p className="text-xs font-bold uppercase text-slate-400">{label} {promo && <span className="text-emerald-400">{promo}</span>}</p>
                  <p className="my-2 text-3xl font-black">{price.toLocaleString("fr-FR")} FCFA</p>
                  <ul className="mb-4 list-disc space-y-1 pl-5 text-sm text-slate-300"><li>Tous les styles, y compris Pro</li><li>PDF vectoriel pour l&apos;imprimeur, SVG</li><li>GIF et vidéos animés sans limite</li><li>Pack réseaux sociaux en un clic</li></ul>
                  <button onClick={() => order(`Pack Studio Pro (${label})`, price)} className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 py-2.5 text-sm font-bold">Activer</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === "commandes" && (
          <div className="mx-auto max-w-3xl">
            <h2 className="text-xl font-bold">Mes commandes</h2>
            <p className="mb-4 text-sm text-slate-400">Suivez la production, réglez une commande en attente, téléchargez vos livraisons.</p>
            {orders.length === 0 && <p className="text-sm text-slate-400">Aucune commande.</p>}
            <ul className="space-y-3">
              {orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#161B33] p-4">
                  <div><p className="text-sm font-bold">{o.label}</p><p className="text-xs text-slate-400">{o.at} · {o.price.toLocaleString("fr-FR")} FCFA</p><span className={`mt-1 inline-block rounded px-2 py-0.5 text-[11px] font-bold ${o.status === "Annulée" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{o.status}</span></div>
                  {o.status !== "Annulée" && <button onClick={() => setOrders(orders.map((x) => (x.id === o.id ? { ...x, status: "Annulée" } : x)))} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs">Annuler</button>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {exporting && <ExportMenu size={format} name={STYLES[style].name} onClose={() => setExporting(false)} onMessage={say} />}
    </div>
  );
}
