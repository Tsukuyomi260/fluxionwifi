"use client";

import Link from "next/link";
import { Card, Check, Title, btn, useStored } from "@/components/console/ui";

export default function ConsoleSmsPage() {
  const [on, setOn] = useStored("fluxion-sms-on", false);
  return (
    <div className="space-y-5">
      <Title>Envoi du ticket par SMS</Title>
      <Card title="Envoi du ticket par SMS">
        <p className="text-sm leading-relaxed text-[#374151]">Le client reçoit ses identifiants par SMS juste après son achat, sans dépendre de la page qui reste ouverte. Si le ticket n&apos;est pas disponible tout de suite, l&apos;envoi est mis en attente et part dès qu&apos;il l&apos;est.</p>
        <p className="mt-2 text-sm text-[#374151]"><b>Les SMS sont prélevés sur des crédits que vous rechargez</b>, pour vos ventes directes comme pour celles de vos revendeurs.</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Check checked={on} onChange={setOn}>Activer l&apos;envoi du ticket par SMS</Check>
          <Link href="/finance/billing" className={`${btn} bg-[#2B7FFF] text-white`}>Recharger mes crédits SMS</Link>
        </div>
      </Card>
    </div>
  );
}
