"use client";

// Bannière tournante du tableau de bord : un thème différent à chaque ouverture,
// les autres restent accessibles par « Découvrir aussi ».

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowLeftRight, ArrowRight, Award, Calendar, ChevronDown, ChevronRight, Clock, Coins, CreditCard, FileText,
  Film, Flag, Globe, Handshake, Headset, Image as ImageIcon, Key, Layers, ListChecks, Lock, MessageSquare, Monitor, Network,
  Palette, Percent, QrCode, Radio, Receipt, RefreshCw, Route, Server, Share2, ShieldCheck, Smartphone, Sparkles,
  Stethoscope, Store, Tag, Ticket, Users, Wifi, Wrench, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const KEY = "fluxion-banner-index";

type Icon = typeof Wifi;
type Chip = [Icon, string];

interface Theme {
  id: string;
  title: string;
  badge: string;
  icon: Icon;
  accent: string;
  accentLight: string;
  from: string;
  to: string;
  ticker: Chip[];
  stats: { value: string; label: string }[];
  tags: Chip[];
  text: string;
  action: { label: string; href: string };
  second?: { label: string; href: string };
}

export interface BannerData {
  currency: string;
  referrals: number;
  gains: number;
  commission: number;
  sellerStock: number;
  activeSellers: number;
  routers: number;
  onlineRouters: number;
}

const SHOP = "/finance/billing?tab=subscribe";

function themes(d: BannerData): Theme[] {
  const gains = `${d.gains.toLocaleString("fr-FR")} ${d.currency}`;
  return [
    {
      id: "affiliation", title: "Affiliation", badge: "GAGNEZ", icon: Handshake,
      accent: "#10b981", accentLight: "#6ee7b7", from: "#06241d", to: "#0a3327",
      ticker: [[Users, `${d.referrals} filleul(s)`], [Coins, `Gains : ${gains}`], [Percent, `${d.commission}% de commission`], [Wifi, "Portails"], [ArrowLeftRight, "Transferts"], [MessageSquare, "SMS OTP"]],
      stats: [{ value: `${d.referrals}`, label: "Filleul(s)" }, { value: gains, label: "Gains totaux" }, { value: `${d.commission}%`, label: "Commission" }],
      tags: [[CreditCard, "Recharges crédits"], [Calendar, "Abonnements"], [Wifi, "Achats portails"], [ArrowLeftRight, "Transferts solde"], [Key, "Frais d'intégration"], [MessageSquare, "Recharges SMS OTP"]],
      text: "Partagez votre lien personnel : chaque personne inscrite par ce lien vous rapporte une commission sur ses paiements.",
      action: { label: "Ouvrir mon espace affiliation", href: "/affiliation" },
    },
    {
      id: "partners", title: "Ventes partenaires", badge: "VENDEZ PLUS", icon: Store,
      accent: "#f59e0b", accentLight: "#fbbf24", from: "#1f1608", to: "#3a2a0c",
      ticker: [[Store, "Boutiques, cabines, kiosques"], [Layers, `Stock confié : ${d.sellerStock} tickets`], [Activity, "Ventes suivies en direct"], [Percent, "Part du revendeur réglable"]],
      stats: [{ value: `${d.activeSellers}`, label: "Revendeurs actifs" }, { value: `${d.sellerStock}`, label: "Tickets confiés" }],
      tags: [[Users, "Revendeurs illimités"], [Ticket, "Tickets attribués"], [Receipt, "Relevés par vendeur"], [Smartphone, "Vente depuis un téléphone"]],
      text: "Confiez des tickets à des revendeurs : chacun vend sur son propre stock et vous voyez chaque vente dès qu'elle a lieu.",
      action: { label: "Ouvrir l'inventaire vendeurs", href: "/sellers" },
      second: { label: "Activer les ventes partenaires", href: SHOP },
    },
    {
      id: "vpn", title: "VPN accès distant", badge: "À DISTANCE", icon: Globe,
      accent: "#06b6d4", accentLight: "#67e8f9", from: "#06181d", to: "#0b2f38",
      ticker: [[Monitor, "WinBox à distance"], [Server, "RouterOS v6 et v7"], [Globe, "Sans IP publique"], [Wrench, "Dépannage à distance"]],
      stats: [{ value: `${d.onlineRouters} / ${d.routers}`, label: "Routeurs en ligne" }],
      tags: [[Lock, "Tunnel chiffré"], [Monitor, "WinBox"], [Stethoscope, "Diagnostic par le tunnel"], [Route, "Plusieurs routeurs"]],
      text: "Gérez vos routeurs où que vous soyez, même derrière la box d'un opérateur, sans vous déplacer.",
      action: { label: "Ouvrir le VPN accès distant", href: "/vpn" },
      second: { label: "Ajouter un espace VPN", href: "/vpn?tab=subscription" },
    },
    {
      id: "health", title: "Santé du réseau", badge: "DIAGNOSTIC", icon: Stethoscope,
      accent: "#ef4444", accentLight: "#fca5a5", from: "#1d0b0b", to: "#3b1212",
      ticker: [[Activity, "Bilan complet"], [Radio, "Antennes et boucles"], [ShieldCheck, "RADIUS et portail vérifiés"], [Sparkles, "Correctifs guidés"]],
      stats: [],
      tags: [[Wifi, "Portail invisible"], [RefreshCw, "Boucle réseau"], [Network, "Tunnel coupé"], [Ticket, "Tickets refusés"]],
      text: "Le diagnostic relit vos routeurs, explique chaque problème en clair et propose le correctif.",
      action: { label: "Lancer le diagnostic de mes routeurs", href: "/vpn?tab=routers-vpn" },
      second: { label: "Demander l'aide d'un technicien", href: "/services" },
    },
    {
      id: "interop", title: "Interopérabilité", badge: "MULTI-ROUTEUR", icon: Network,
      accent: "#10b981", accentLight: "#6ee7b7", from: "#071a14", to: "#0d3326",
      ticker: [[Ticket, "Un ticket valable partout"], [Layers, "Stock partagé"], [RefreshCw, "Synchronisation automatique"], [Users, "Vos clients changent de site"]],
      stats: [],
      tags: [[Network, "Plusieurs sites"], [Ticket, "Un seul stock"], [Clock, "Temps restant conservé"], [Activity, "Rapports regroupés"]],
      text: "Reliez vos routeurs : un ticket acheté sur un site fonctionne sur les autres, avec son temps restant.",
      action: { label: "Ouvrir l'interopérabilité", href: "/interop" },
      second: { label: "Relier un routeur de plus", href: SHOP },
    },
    {
      id: "license", title: "Licence entreprise", badge: "PRO", icon: Award,
      accent: "#e11d48", accentLight: "#fda4af", from: "#1d0710", to: "#3d0c1f",
      ticker: [[Award, "Votre marque partout"], [Globe, "Adresse web à votre nom"], [Layers, "Tous les services inclus"], [Calendar, "Une licence pour l'année"]],
      stats: [],
      tags: [[Award, "Licence Identité"], [Wrench, "Licence Services"], [Sparkles, "Licence Intégrale"], [Server, "Lot de routeurs"]],
      text: "Passez au niveau entreprise : votre identité de marque, les services pour un lot de routeurs, ou les deux.",
      action: { label: "Découvrir les licences", href: SHOP },
    },
    {
      id: "help", title: "Ticket d'assistance", badge: "ON VOUS AIDE", icon: Headset,
      accent: "#8b5cf6", accentLight: "#c4b5fd", from: "#120b22", to: "#24174a",
      ticker: [[Wrench, "Un technicien sur votre réseau"], [Monitor, "Intervention à distance"], [ListChecks, "Suivi de votre demande"], [FileText, "Rapport après intervention"]],
      stats: [],
      tags: [[Wifi, "Portail"], [Server, "Routeur"], [Radio, "Antennes"], [Coins, "Paiements"]],
      text: "Un souci sur votre réseau ? Ouvrez un ticket : un technicien le prend en charge et vous tient informé.",
      action: { label: "Ouvrir un ticket d'assistance", href: "/services" },
    },
    {
      id: "studio", title: "Studio Visibilité", badge: "NOUVEAU", icon: Sparkles,
      accent: "#ec4899", accentLight: "#f9a8d4", from: "#1f0816", to: "#3d1030",
      ticker: [[ImageIcon, "Affiches"], [Flag, "Bâches"], [Film, "Vidéos publicitaires"], [Share2, "Prêt pour les réseaux sociaux"]],
      stats: [],
      tags: [[Palette, "À vos couleurs"], [Tag, "Vos tarifs"], [QrCode, "QR de paiement"], [Zap, "Prêt en quelques minutes"]],
      text: "Faites connaître votre zone WiFi avec des affiches, des bâches et des vidéos à vos couleurs.",
      action: { label: "Ouvrir le Studio Visibilité", href: "/studio" },
    },
  ];
}

export function RotatingBanner(data: BannerData) {
  const list = themes(data);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const t = list[index];
  const total = list.length;

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const stored = Number(localStorage.getItem(KEY) ?? "-1");
        const next = Number.isInteger(stored) ? (stored + 1) % total : 0;
        localStorage.setItem(KEY, String(next));
        setIndex(next);
      } catch {
        /* stockage indisponible */
      }
    }, 0);
    return () => clearTimeout(id);
  }, [total]);

  const items = [...t.ticker, ...t.ticker];

  return (
    <div className="mb-3 overflow-hidden rounded-2xl border text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})`, borderColor: `${t.accent}4d` }}>
      <style>{`@keyframes fluxionTicker{to{transform:translate3d(-50%,0,0)}}.fluxion-ticker{display:flex;width:max-content;white-space:nowrap;animation:fluxionTicker 20s linear infinite}.fluxion-ticker:hover{animation-play-state:paused}`}</style>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03] sm:px-5">
        <span className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: `${t.accent}33`, color: t.accentLight }}><t.icon className="h-4 w-4" /></span>
          <span className="text-sm font-bold">{t.title}</span>
          <span className="hidden rounded-md px-2 py-0.5 text-[10px] font-extrabold tracking-wider sm:inline" style={{ background: t.accent }}>{t.badge}</span>
        </span>
        <span className="relative mx-2 min-w-0 flex-1 overflow-hidden sm:mx-4">
          <span className="fluxion-ticker">
            {items.map(([I, label], i) => (
              <span key={i} className="mr-8 flex shrink-0 items-center gap-2 text-xs" style={{ color: t.accentLight }}>
                <I className="h-3.5 w-3.5" /> {label}
              </span>
            ))}
          </span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} style={{ color: t.accentLight }} />
      </button>

      {open && (
        <div className="border-t bg-black/20 px-4 pb-6 pt-4 sm:px-6" style={{ borderColor: `${t.accent}33` }}>
          {t.stats.length > 0 && (
            <div className="mb-4 flex flex-wrap justify-center gap-3">
              {t.stats.map((s) => (
                <div key={s.label} className="min-w-[160px] flex-1 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-center">
                  <p className="text-2xl font-black" style={{ color: t.accentLight }}>{s.value}</p>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          <div className="mb-4 flex flex-wrap justify-center gap-2">
            {t.tags.map(([I, label]) => (
              <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1 text-[11px] text-slate-200">
                <I className="h-3 w-3" style={{ color: t.accentLight }} /> {label}
              </span>
            ))}
          </div>
          <p className="mx-auto mb-4 max-w-2xl text-center text-xs leading-relaxed text-slate-300">{t.text}</p>
          <div className="mx-auto max-w-md space-y-2">
            <Link href={t.action.href} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold text-white shadow-md hover:brightness-110" style={{ background: t.accent }}>
              <t.icon className="h-4 w-4" /> {t.action.label} <ArrowRight className="h-4 w-4" />
            </Link>
            {t.second && (
              <Link href={t.second.href} className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10">
                {t.second.label} <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
          <div className="mt-5 border-t border-white/10 pt-4 text-center">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Découvrir aussi</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {list.map((other, i) => i === index ? null : (
                <button key={other.id} type="button" onClick={() => setIndex(i)} className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] text-slate-300 hover:bg-white/15 hover:text-white">
                  {other.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
