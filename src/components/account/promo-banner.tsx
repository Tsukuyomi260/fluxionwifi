"use client";

import { useEffect, useState } from "react";
import { Gift } from "lucide-react";
import { PROMO } from "@/lib/promo";

export function PromoBanner({ onUse }: { onUse: (code: string) => void }) {
  const [show, setShow] = useState(false);

  // La date est lue côté navigateur : le prérendu n'a pas le droit de la connaître.
  useEffect(() => {
    const id = setTimeout(() => setShow(PROMO.active && new Date() <= new Date(`${PROMO.endsOn}T23:59:59`)), 0);
    return () => clearTimeout(id);
  }, []);

  if (!show) return null;
  const end = PROMO.endsOn.split("-").reverse().join("/");

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-gradient-to-r from-[#7F1D1D] via-[#B91C1C] to-[#D97706] px-4 py-3 text-white">
      <Gift className="h-5 w-5 shrink-0" />
      <p className="min-w-0 flex-1 text-[13px] font-bold">
        {PROMO.title} — code <span className="rounded bg-white px-2 py-0.5 text-[#B91C1C]">{PROMO.code}</span> : −{PROMO.discount} % jusqu&apos;au {end}
      </p>
      <button type="button" onClick={() => onUse(PROMO.code)} className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#7F1D1D] hover:bg-amber-50">Utiliser le code</button>
    </div>
  );
}
