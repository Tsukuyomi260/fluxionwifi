"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ScrollProgressBar } from "@/components/layout/scroll-progress-bar";
import { QuickActionsFab } from "@/components/layout/quick-actions-fab";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // La barre "FLUXIONWIFI", la barre du bas et les boutons flottants restent sur le tableau de bord.
  const pathname = usePathname();
  const home = pathname === "/dashboard";
  // Ces écrans ont leur propre navigation (menu, barre du bas ou bouton de retour).
  const ownNav = pathname === "/tickets" || pathname.startsWith("/console") || pathname === "/vpn" || pathname === "/finance/balance";
  const main = useRef<HTMLElement>(null);

  // Chaque page s'ouvre en haut, quelle que soit la position quittée.
  useEffect(() => {
    main.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F5F7FA]">
      <ScrollProgressBar />
      {home && (
        <div className="lg:hidden">
          <Header onMenuToggle={() => {}} />
        </div>
      )}
      <main ref={main} className={`flex-1 overflow-y-auto px-4 lg:px-6 ${home ? "pt-20 pb-20 lg:pt-6 lg:pb-8" : "pt-4 pb-4 lg:pt-6 lg:pb-8"}`}>
        {children}
      </main>
      {home ? (
        <>
          <MobileNav />
          <QuickActionsFab />
        </>
      ) : ownNav ? null : (
        <Link
          href="/dashboard"
          aria-label="Retour au tableau de bord"
          className="fixed bottom-4 left-3 z-40 inline-flex items-center gap-2 rounded-full bg-[#0B1E4D] px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg ring-1 ring-white/20 hover:bg-[#17307A]"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span className="hidden sm:inline">Tableau de bord</span>
        </Link>
      )}
    </div>
  );
}
