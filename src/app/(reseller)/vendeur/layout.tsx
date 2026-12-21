"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ticket, History, Wallet, BatteryCharging, Menu, LogOut } from "lucide-react";
import { ResellerProvider, useReseller } from "@/components/reseller/reseller-context";
import { RESELLER, formatCdf } from "@/lib/reseller-data";

const nav = [
  { href: "/vendeur", label: "Vendre", icon: Ticket },
  { href: "/vendeur/recharger", label: "Recharger", icon: BatteryCharging },
  { href: "/vendeur/historique", label: "Historique", icon: History },
  { href: "/vendeur/credit", label: "Crédit", icon: Wallet },
  { href: "/vendeur/plus", label: "Plus", icon: Menu },
];

function isActive(pathname: string, href: string) {
  return href === "/vendeur" ? pathname === "/vendeur" : pathname.startsWith(href);
}

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { creditUsed, available, sales } = useReseller();
  // La date du jour n'est connue qu'à l'affichage (pas au pré-rendu).
  const [today, setToday] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setToday(new Date().toDateString()), 0);
    return () => clearTimeout(id);
  }, []);
  const daySales = sales.filter((s) => today && new Date(s.at).toDateString() === today);
  const stats = [
    { label: "Ventes du jour", short: "Ventes", value: formatCdf(daySales.reduce((n, s) => n + s.price, 0)), sub: `${daySales.length} vente(s)` },
    { label: "Dû au fournisseur", short: "Dette", value: formatCdf(creditUsed), sub: "à reverser" },
    { label: "Crédit disponible", short: "Disponible", value: formatCdf(available), sub: "pour vendre" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1B1B45] via-[#17243F] to-[#0F3D3E]">
      {/* Barre latérale (grand écran) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-[#23408E] text-white lg:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" width={30} height={30} className="rounded-lg" />
          <span className="min-w-0 truncate text-base font-bold">{RESELLER.network}</span>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${isActive(pathname, n.href) ? "bg-[#F4C430] text-[#1B1B45]" : "text-blue-100 hover:bg-white/10"}`}>
              <n.icon className="h-5 w-5" />
              {n.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-60">
        <header className="mx-auto max-w-3xl px-4 pt-5">
          <div className="flex items-start justify-between gap-3 text-white">
            <div className="min-w-0">
              <p className="text-xs text-blue-200">Revendeur {RESELLER.network}</p>
              <p className="break-words text-xl font-extrabold leading-tight">{RESELLER.loginId}</p>
              <p className="text-sm text-blue-100">{RESELLER.name}</p>
            </div>
            <Link href="/vendeur/connexion" className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-3 py-2 text-xs font-semibold hover:bg-white/10">
              <LogOut className="h-4 w-4" /> Sortir
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="min-w-0 rounded-2xl border border-white/10 bg-white/10 px-2.5 py-2 sm:px-4 sm:py-3">
                <p className="truncate text-[11px] text-blue-200 sm:text-xs"><span className="sm:hidden">{s.short}</span><span className="hidden sm:inline">{s.label}</span></p>
                <p className="whitespace-nowrap text-[13px] font-extrabold text-[#F4C430] min-[400px]:text-base sm:text-lg">{s.value}</p>
                <p className="text-[11px] text-blue-200">{s.sub}</p>
              </div>
            ))}
          </div>
        </header>

        {/* Contenu sur panneau clair : toutes les pages restent lisibles. */}
        <main className="mx-auto max-w-3xl px-3 pb-28 pt-4 lg:pb-10">
          <div className="rounded-3xl bg-[#F5F7FA] p-4 text-[#1A1D26] shadow-xl">{children}</div>
        </main>
      </div>

      <nav className="fixed inset-x-2 bottom-2 z-30 flex justify-around rounded-2xl border border-white/10 bg-[#23408E] p-1.5 shadow-xl lg:hidden">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] font-semibold ${isActive(pathname, n.href) ? "bg-[#F4C430] text-[#1B1B45]" : "text-blue-100"}`}>
            <n.icon className="h-5 w-5" />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function ResellerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ResellerProvider>
      {pathname === "/vendeur/connexion" ? children : <Shell>{children}</Shell>}
    </ResellerProvider>
  );
}
