"use client";

import { Contact } from "lucide-react";
import { Card, PageTitle, Switch } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";

export default function ConsoleIdentificationPage() {
  const [on, setOn] = useStored("fluxion-identification", false);
  return (
    <div>
      <PageTitle>Identification des clients</PageTitle>
      <Card outline="#007bff" title={<><Contact className="h-4 w-4" /> Identification des clients</>}>
        <p className="mb-3 text-xs text-[#6c757d]">Chaque changement est enregistré aussitôt.</p>
        <Switch checked={on} onChange={setOn} label={<span className="text-xs">Activer l&apos;identification des clients</span>} />
        <p className="mt-3 text-xs text-[#6c757d]">Lorsque activée, les clients devront être enregistrés depuis la Page de Vente des Tickets (section « Gestion des Clients ») avant de pouvoir être servis. La fiche client comprend nom, téléphone et documents.</p>
      </Card>
    </div>
  );
}
