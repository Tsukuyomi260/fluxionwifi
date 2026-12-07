"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3, CircleUser, ClipboardList, Cog, Download, Gauge, Gift, IdCard, Key, Layers, LogOut, Megaphone, Menu, MessageSquare, Package,
  Printer, RefreshCw, Repeat, Route, SignalHigh, Star, Ticket, Users, Wifi,
} from "lucide-react";
import { logout } from "@/app/(auth)/actions";
import { ConsoleStoreProvider, useConsoleStore } from "@/components/console/console-store";
import { DEMO_CONSOLE_ROUTERS, DEMO_SESSIONS } from "@/lib/console-demo";

type Item = { label: string; href: string; icon: React.ComponentType<{ className?: string }>; badge?: number; accent?: string };

// Même arborescence, dans le même ordre, que la console EVISIONS.
const SECTIONS: { label: string | null; items: Item[] }[] = [
  { label: null, items: [{ label: "Tableau de bord", href: "/console", icon: Gauge }] },
  {
    label: "HOTSPOT",
    items: [
      { label: "Profils tarifaires", href: "/console/profiles", icon: Layers },
      { label: "Générer des tickets", href: "/console/generate", icon: Ticket },
      { label: "Stock / Utilisateurs", href: "/console/stock", icon: Users },
      { label: "Tickets en ligne", href: "/console/online", icon: SignalHigh, badge: DEMO_SESSIONS.length },
      { label: "Sessions & conso", href: "/console/sessions", icon: Wifi },
    ],
  },
  { label: "INVENTAIRE", items: [{ label: "Inventaire", href: "/console/inventory", icon: ClipboardList }] },
  {
    label: "RÉSEAU",
    items: [
      { label: "Routeurs", href: "/console/routers", icon: Route },
      { label: "Routeurs indépendants", href: "/console/independent", icon: Star, accent: "text-[#fd7e14]" },
      { label: "Tunnel MikHmon VPN", href: "/console/tunnel", icon: Key, accent: "text-[#a78bfa]" },
      { label: "Coordinateur de mode", href: "/console/mode", icon: Repeat },
    ],
  },
  { label: "IMPRESSION", items: [{ label: "Impression rapide", href: "/console/print", icon: Printer }] },
  { label: "CLIENTS", items: [{ label: "Journal des clients", href: "/console/journal", icon: BarChart3 }] },
  {
    label: "PORTAIL CAPTIF",
    items: [
      { label: "Ticket SMS", href: "/console/sms", icon: MessageSquare },
      { label: "Fidélité", href: "/console/loyalty", icon: Gift },
      { label: "Identification", href: "/console/identification", icon: IdCard },
      { label: "Publicité", href: "/console/ads", icon: Megaphone },
      { label: "Téléchargements", href: "/console/downloads", icon: Download },
    ],
  },
  { label: "PARAMÈTRES", items: [{ label: "Configuration tickets", href: "/console/settings", icon: Cog }] },
];

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { scope, setScope } = useConsoleStore();
  const [open, setOpen] = useState(false); // menu mobile
  const [collapsed, setCollapsed] = useState(false); // menu replié sur ordinateur
  const [version, setVersion] = useState(0);
  const [spin, setSpin] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  // Chaque écran s'ouvre en haut de page.
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [pathname]);

  function refreshAll() {
    setSpin(true);
    setVersion((v) => v + 1);
    setTimeout(() => setSpin(false), 700);
  }

  function toggleMenu() {
    if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed((c) => !c);
    else setOpen((o) => !o);
  }

  return (
    <div className="fixed inset-0 z-[45] flex bg-[#f4f6f9] text-[#212529]">
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[250px] shrink-0 overflow-y-auto bg-[#343a40] text-[#c2c7d0] shadow-lg transition-transform lg:static lg:z-auto ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:hidden" : "lg:translate-x-0"}`}
      >
        <div className="border-b border-[#4b545c] px-4 py-3 text-[19px] text-white">
          <b className="font-semibold">FLUXION</b> <span className="font-light text-[#34d399]">CONSOLE</span>
        </div>
        <nav className="px-2 py-2">
          {SECTIONS.map((section, si) => (
            <div key={si}>
              {section.label && <p className="px-3 pb-1 pt-3 text-[13px] uppercase text-[#d0d4db]">{section.label}</p>}
              {section.items.map((item) => {
                const active = item.href === "/console" ? pathname === "/console" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`mb-0.5 flex items-center gap-2.5 rounded px-3 py-2 text-[14px] ${active ? "bg-[#007bff] text-white" : `hover:bg-white/10 hover:text-white ${item.accent ?? ""}`}`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.badge ? <span className="ml-auto rounded bg-[#28a745] px-1.5 py-0.5 text-[10px] font-bold text-white">{item.badge}</span> : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div ref={scroller} className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="sticky top-0 z-30 flex h-[56px] shrink-0 items-center gap-3 bg-[#11875b] px-3 text-white">
          <button type="button" onClick={toggleMenu} aria-label="Menu" className="rounded p-1.5 hover:bg-white/10"><Menu className="h-5 w-5" /></button>
          <Link href="/dashboard" className="hidden text-[15px] hover:underline sm:inline">Tableau de bord</Link>
          <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
            <Route className="hidden h-4 w-4 shrink-0 sm:block" />
            <select value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Routeur affiché" className="h-[31px] w-[130px] min-w-0 rounded border border-white/30 bg-[#0d6e4a] px-2 text-[13px] font-semibold text-white sm:w-[280px]">
              <option value="">Tous les routeurs (global)</option>
              {DEMO_CONSOLE_ROUTERS.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
            <Link href="/account" className="flex shrink-0 items-center gap-1.5 text-[13px] font-semibold"><CircleUser className="h-4 w-4" /> <span className="hidden sm:inline">FLUXIONWIFI</span></Link>
            <button type="button" onClick={refreshAll} aria-label="Actualiser la console" title="Actualiser" className="rounded p-1.5 hover:bg-white/10"><RefreshCw className={`h-4 w-4 ${spin ? "animate-spin" : ""}`} /></button>
            <form action={logout}>
              <button aria-label="Déconnexion" title="Déconnexion" className="rounded p-1.5 hover:bg-white/10"><LogOut className="h-4 w-4" /></button>
            </form>
          </div>
        </header>

        <main key={version} className="flex-1 p-3 lg:p-4">{children}</main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#dee2e6] bg-white px-4 py-3 text-[13px] text-[#869099]">
          <span><b>FLUXIONWIFI</b> — Console FreeRADIUS.</span>
          <span className="flex items-center gap-1"><Package className="hidden h-3.5 w-3.5" />Backend : <code className="text-[#e83e8c]">https://fluxionwifi.com</code></span>
        </footer>
      </div>
    </div>
  );
}

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConsoleStoreProvider>
      <Shell>{children}</Shell>
    </ConsoleStoreProvider>
  );
}
