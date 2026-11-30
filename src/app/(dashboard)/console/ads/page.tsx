"use client";

import { Card, Check, Title, field, useStored } from "@/components/console/ui";

export default function ConsoleAdsPage() {
  const [cfg, setCfg] = useStored("fluxion-ads", { on: false, source: "mix", text: "", offer: false, minutes: "10", cap: "50", speed: "normal" });
  const set = (patch: Partial<typeof cfg>) => setCfg({ ...cfg, ...patch });
  return (
    <div className="space-y-5">
      <Title>Publicité</Title>
      <div className="grid grid-cols-3 gap-3">
        {["Aujourd'hui", "7 jours", "30 jours"].map((p) => (
          <div key={p} className="rounded-xl border border-[#E5E7EB] bg-white p-4">
            <p className="text-xs uppercase text-[#6B7280]">{p}</p><p className="text-xl font-bold text-[#1A1D26]">0</p><p className="text-xs text-[#9CA3AF]">0 consultation · 0 clic</p>
          </div>
        ))}
      </div>
      <Card title="Publicité sur votre portail">
        <div className="space-y-3">
          <Check checked={cfg.on} onChange={(v) => set({ on: v })}>Activer la publicité dynamique (bannière et annonce)</Check>
          <select value={cfg.source} onChange={(e) => set({ source: e.target.value })} className={field}>
            <option value="platform">Annonces FLUXIONWIFI</option>
            <option value="mix">Mixte (FLUXIONWIFI et la vôtre)</option>
            <option value="own">Votre annonce seulement</option>
          </select>
          <textarea value={cfg.text} onChange={(e) => set({ text: e.target.value })} rows={3} placeholder="Texte de votre annonce" className={`${field} h-auto py-2`} />
        </div>
      </Card>
      <Card title="Minutes d'Internet offertes">
        <p className="mb-3 text-sm text-[#374151]">Le client regarde l&apos;annonce jusqu&apos;au bout et reçoit quelques minutes gratuites. Un seul ticket par téléphone et par jour.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Check checked={cfg.offer} onChange={(v) => set({ offer: v })}>Offrir</Check>
          <select aria-label="Durée" value={cfg.minutes} onChange={(e) => set({ minutes: e.target.value })} className={`${field} w-32`}>{["5", "10", "15", "30"].map((m) => <option key={m} value={m}>{m} min</option>)}</select>
          <select aria-label="Quota" value={cfg.cap} onChange={(e) => set({ cap: e.target.value })} className={`${field} w-40`}>{["20", "50", "100"].map((m) => <option key={m} value={m}>{m} Mo au plus</option>)}</select>
          <select aria-label="Débit" value={cfg.speed} onChange={(e) => set({ speed: e.target.value })} className={`${field} w-40`}><option value="normal">Débit normal</option><option value="slow">Débit réduit</option></select>
        </div>
      </Card>
    </div>
  );
}
