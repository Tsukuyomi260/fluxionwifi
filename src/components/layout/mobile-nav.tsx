"use client";

import Link from "next/link";
import { Receipt, Wifi, Download, Database, UsersRound } from "lucide-react";

// Barre du bas du tableau de bord (mobile).
const mobileNav = [
  { name: "Facturation", href: "/finance/billing", icon: Receipt },
  { name: "Portail", href: "/portal", icon: Wifi },
  { name: "Télécharger", href: "/console/downloads", icon: Download },
  { name: "Données", href: "/data", icon: Database },
  { name: "Comptes", href: "/account", icon: UsersRound },
];

export function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#101A30]">
      <ul className="flex justify-around">
        {mobileNav.map((item) => (
          <li key={item.name}>
            <Link href={item.href} className="flex flex-col items-center gap-1 px-2 py-2.5 text-[11px] font-medium text-slate-300 hover:text-white">
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
