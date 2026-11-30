"use client";

import { useState } from "react";
import { Lock, RefreshCw, ShieldCheck, User } from "lucide-react";

type CharKey = "digits" | "lower" | "upper" | "symbols";
const SETS: Record<CharKey, { label: string; chars: string }> = {
  digits: { label: "Chiffres", chars: "23456789" },
  lower: { label: "Minuscules", chars: "abcdefghjkmnpqrstuvwxyz" },
  upper: { label: "Majuscules", chars: "ABCDEFGHJKLMNPQRSTUVWXYZ" },
  symbols: { label: "Symboles", chars: "@#%+=" },
};

interface Part { prefix: string; suffix: string; length: number; sets: CharKey[] }

function sample(p: Part, seed: number): string {
  const pool = p.sets.map((k) => SETS[k].chars).join("") || SETS.upper.chars;
  let x = seed * 7919 + 13;
  let out = "";
  for (let i = 0; i < Math.min(Math.max(p.length, 1), 16); i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    out += pool[Math.floor(x / 65536) % pool.length];
  }
  return p.prefix + out + p.suffix;
}

const field = "h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm text-[#1A1D26] focus:border-violet-500 focus:outline-none";

function PartForm({ title, icon: Icon, value, onChange, symbols }: { title: string; icon: typeof User; value: Part; onChange: (p: Part) => void; symbols?: boolean }) {
  const keys = (Object.keys(SETS) as CharKey[]).filter((k) => symbols || k !== "symbols");
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm font-bold text-[#1A1D26]"><Icon className="h-4 w-4 text-violet-600" /> {title}</p>
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs text-[#6B7280]">Préfixe<input value={value.prefix} onChange={(e) => onChange({ ...value, prefix: e.target.value })} className={`${field} mt-1`} /></label>
        <label className="text-xs text-[#6B7280]">Suffixe<input value={value.suffix} onChange={(e) => onChange({ ...value, suffix: e.target.value })} className={`${field} mt-1`} /></label>
        <label className="text-xs text-[#6B7280]">Longueur<input type="number" min={1} max={16} value={value.length} onChange={(e) => onChange({ ...value, length: Number(e.target.value) })} className={`${field} mt-1`} /></label>
      </div>
      <div className="flex flex-wrap gap-2">
        {keys.map((k) => (
          <label key={k} className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${value.sets.includes(k) ? "border-violet-500 bg-violet-50 text-violet-700" : "border-[#E5E7EB] bg-white text-[#374151]"}`}>
            <input type="checkbox" checked={value.sets.includes(k)} onChange={(e) => onChange({ ...value, sets: e.target.checked ? [...value.sets, k] : value.sets.filter((x) => x !== k) })} className="accent-violet-600" />
            {SETS[k].label}
          </label>
        ))}
      </div>
    </div>
  );
}

export function AdvancedIdentifiers({ userEqPass }: { userEqPass: boolean }) {
  const [antiDuplicate, setAntiDuplicate] = useState(true);
  const [user, setUser] = useState<Part>({ prefix: "", suffix: "", length: 5, sets: ["upper"] });
  const [pass, setPass] = useState<Part>({ prefix: "", suffix: "", length: 4, sets: ["digits"] });
  const [seed, setSeed] = useState(1);

  return (
    <div className="space-y-5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
      <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-amber-900"><ShieldCheck className="h-4 w-4" /> Anti-doublon</p>
          <p className="mt-1 text-xs text-amber-800">Le routeur vérifie que chaque ticket n&apos;existe pas déjà. En cas de doublon, il le régénère jusqu&apos;à atteindre la quantité demandée (10 tentatives au plus).</p>
        </div>
        <button type="button" role="switch" aria-checked={antiDuplicate} aria-label="Anti-doublon" onClick={() => setAntiDuplicate(!antiDuplicate)} className={`relative h-5 w-10 shrink-0 rounded-full ${antiDuplicate ? "bg-violet-600" : "bg-[#D1D5DB]"}`}>
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${antiDuplicate ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </div>

      <PartForm title="Nom d'utilisateur" icon={User} value={user} onChange={setUser} />
      {userEqPass ? <p className="text-xs text-[#6B7280]">Le mot de passe est identique au nom d&apos;utilisateur.</p> : <PartForm title="Mot de passe" icon={Lock} value={pass} onChange={setPass} symbols />}

      <div>
        <div className="mb-1.5 flex items-center gap-3 text-xs text-[#6B7280]">
          Aperçu
          <button type="button" onClick={() => setSeed(seed + 1)} className="inline-flex items-center gap-1 font-semibold text-violet-600"><RefreshCw className="h-3 w-3" /> Rafraîchir</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2].map((i) => {
            const u = sample(user, seed * 10 + i);
            return <span key={i} className="rounded bg-violet-50 px-2 py-1 font-mono text-xs text-violet-700">{u}{userEqPass ? "" : ` / ${sample(pass, seed * 37 + i)}`}</span>;
          })}
        </div>
      </div>
    </div>
  );
}
