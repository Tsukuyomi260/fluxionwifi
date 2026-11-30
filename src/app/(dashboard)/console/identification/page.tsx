"use client";

import { Card, Check, Title, useStored } from "@/components/console/ui";

export default function ConsoleIdentificationPage() {
  const [on, setOn] = useStored("fluxion-identification", false);
  return (
    <div className="space-y-5">
      <Title>Identification des clients</Title>
      <Card title="Identification des clients">
        <p className="mb-4 text-xs text-[#6B7280]">Chaque changement est enregistré aussitôt.</p>
        <Check checked={on} onChange={setOn}><b>Activer l&apos;identification des clients</b></Check>
        <p className="mt-3 rounded-lg border-l-4 border-amber-400 bg-amber-50 px-4 py-3 text-sm text-[#374151]">Une fois activée, les clients doivent être enregistrés depuis la page de vente des tickets avant de pouvoir être servis. La fiche client comprend le nom, le téléphone et les documents.</p>
      </Card>
    </div>
  );
}
