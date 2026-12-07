"use client";

import { LogOut } from "lucide-react";
import { logout } from "@/app/(auth)/actions";

export function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <form action={logout} className={className}>
      <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-500 px-3 text-xs font-semibold text-white hover:bg-red-600">
        <LogOut className="h-3.5 w-3.5" /> Déconnexion
      </button>
    </form>
  );
}
