"use client";

// Couleur d'accent du VPN, au choix parmi six teintes, conservée dans le navigateur.

import { useStored } from "@/components/console/ui";

export const VPN_COLORS = [
  { name: "Turquoise", hex: "#17A2B8" },
  { name: "Bleu", hex: "#2B7FFF" },
  { name: "Vert", hex: "#16A34A" },
  { name: "Orange", hex: "#F97316" },
  { name: "Violet", hex: "#7C3AED" },
  { name: "Rouge", hex: "#E11D48" },
] as const;

export const VPN_ACCENT_KEY = "fluxion-vpn-accent";
export const useVpnAccent = () => useStored<string>(VPN_ACCENT_KEY, VPN_COLORS[0].hex);
