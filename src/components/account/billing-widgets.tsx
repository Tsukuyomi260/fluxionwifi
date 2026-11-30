"use client";

const RIGHTS = [
  { name: "Espaces interopérabilité", detail: "1 espace inclus + 5 packs achetés", used: 8, total: 8, unit: "routeurs enregistrés" },
  { name: "Espaces VPN", detail: "8 routeurs + 3 postes de travail", used: 11, total: 10, unit: "appareils pilotés" },
  { name: "Espaces antennes", detail: "2 offerts + 8 achetés", used: 10, total: 10, unit: "antennes déclarées" },
  { name: "Portails captifs", detail: "3 gratuits toujours disponibles", used: 0, total: 21, unit: "modèles premium acquis" },
];

// Chiffres d'exemple, remplacés par les droits réels au back-end.
export function RightsGauges({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {RIGHTS.map((r) => (
        <div key={r.name} className="rounded-xl border border-[#E8ECF1] bg-white p-4">
          <p className="font-semibold text-[#1A1D26]">{r.name}</p>
          <p className="text-xs text-[#6B7280]">{r.detail}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F1F3F7]">
            <div className={`h-full ${r.used >= r.total ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, (r.used / r.total) * 100)}%` }} />
          </div>
          <p className="mt-1 flex justify-between text-xs text-[#6B7280]"><span>{r.unit}</span><b className="text-[#1A1D26]">{r.used} / {r.total}</b></p>
          <button onClick={onAdd} className="mt-3 rounded-lg border border-[#D1D5DB] px-3 py-1.5 text-xs font-semibold text-[#374151] hover:bg-[#F5F7FA]">+ Ajouter / renouveler</button>
        </div>
      ))}
    </div>
  );
}

export function BillingTotals({ format }: { format: (n: number) => string }) {
  const tiles = [
    ["Total réglé (tous moyens)", format(147460), "bg-[#17307A]"],
    ["Réglé avec le solde", format(45591), "bg-emerald-500"],
    ["Réglé par Mobile Money", format(101869), "bg-cyan-600"],
    ["Opérations enregistrées", "56", "bg-amber-500"],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(([label, value, bg]) => (
        <div key={label} className={`rounded-xl p-4 text-center text-white ${bg}`}>
          <p className="text-xl font-bold">{value}</p>
          <p className="text-xs opacity-90">{label}</p>
        </div>
      ))}
    </div>
  );
}
