"use client";

// Sécurité du compte (bouton « Sécurité » de la page Mon compte).

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Btn, Card, PageTitle, input, labelClass } from "@/components/console/lte";

export default function SecurityPage() {
  const [note, setNote] = useState<string | null>(null);
  const [next, setNext] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (next.length < 8) return setMessage({ ok: false, text: "8 caractères au minimum." });
    if (next !== confirmation) return setMessage({ ok: false, text: "Les deux mots de passe sont différents." });
    setBusy(true);
    try {
      const { error } = await createClient().auth.updateUser({ password: next });
      if (error) throw error;
      setNext("");
      setConfirmation("");
      setMessage({ ok: true, text: "Mot de passe modifié." });
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : "Modification impossible." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/account" className="inline-flex items-center gap-1.5 text-sm text-[#007bff] hover:underline"><ArrowLeft className="h-4 w-4" /> Retour</Link>
      <PageTitle>Sécurité du compte</PageTitle>

      <Card title={<><ShieldCheck className="h-4 w-4" /> Double authentification</>}>
        <p className="mb-3 text-sm text-[#495057]">Un code à usage unique sera demandé à chaque connexion, en plus du mot de passe.</p>
        <Btn variant="primary" onClick={() => setNote("La double authentification sera activable avec le backend.")}>Activer</Btn>
        {note && <p role="status" className="mt-2 text-sm text-[#6c757d]">{note}</p>}
      </Card>

      <Card title="Changer le mot de passe">
        <form onSubmit={changePassword} className="space-y-3">
          <label className={labelClass}>Nouveau mot de passe<input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={`${input} mt-1 font-normal`} /></label>
          <label className={labelClass}>Confirmation<input type="password" autoComplete="new-password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className={`${input} mt-1 font-normal`} /></label>
          {message && <p role="status" className={`text-sm ${message.ok ? "text-emerald-700" : "text-red-600"}`}>{message.text}</p>}
          <Btn type="submit" variant="success" disabled={busy || !next}>Enregistrer</Btn>
        </form>
      </Card>
    </div>
  );
}
