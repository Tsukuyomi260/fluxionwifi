"use client";

import Link from "next/link";
import { MessageSquare, Plus } from "lucide-react";
import { Card, PageTitle, Switch, btnClass } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";

export default function ConsoleSmsPage() {
  const [on, setOn] = useStored("fluxion-sms-on", false);
  return (
    <div>
      <PageTitle>Envoi du ticket par SMS</PageTitle>
      <Card outline="#007bff" title={<><MessageSquare className="h-4 w-4" /> Envoi du ticket par SMS</>}>
        <div className="space-y-2 text-xs text-[#495057]">
          <p>Le client reçoit ses identifiants par SMS juste après son achat, sans dépendre de la page qui reste ouverte. Si le ticket n&apos;est pas disponible tout de suite, l&apos;envoi est mis en attente et part dès qu&apos;il l&apos;est — y compris plusieurs minutes plus tard, au retour du paiement.</p>
          <p><b>Les SMS sont prélevés sur des crédits que vous rechargez ici</b>, pour vos ventes directes comme pour celles de vos revendeurs.</p>
        </div>
        <div className="mt-3"><Switch checked={on} onChange={setOn} label={<span className="text-xs">Activer l&apos;envoi du ticket par SMS</span>} /></div>
        {on && <Link href="/finance/billing" className={`${btnClass("primary")} mt-3`}><Plus className="h-3.5 w-3.5" /> Recharger mes crédits SMS</Link>}
      </Card>
    </div>
  );
}
