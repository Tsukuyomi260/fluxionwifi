"use client";

// Gestion des demandes clients : validation des clients qui s'identifient sur le portail.

import { useState } from "react";
import Link from "next/link";
import { Check, FileText, Pencil, Trash2, X } from "lucide-react";
import { Btn, Card, PageTitle, input } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";

type Status = "pending" | "approved" | "rejected";

interface Request {
  id: string;
  name: string;
  at: string;
  phone: string;
  idNumber: string;
  email: string;
  document: string;
  status: Status;
}

// Données de démonstration (remplacées par la base au back-end).
const DEMO: Request[] = [
  { id: "d1", name: "Client exemple A", at: "05/12/2026 10:14", phone: "+243 000 000 001", idNumber: "ID-0001", email: "client.a@exemple.com", document: "Carte d'électeur", status: "pending" },
  { id: "d2", name: "Client exemple B", at: "28/11/2026 17:42", phone: "+243 000 000 002", idNumber: "ID-0002", email: "client.b@exemple.com", document: "Carte d'identité", status: "approved" },
];

const TABS: [Status, string][] = [["pending", "En Attente"], ["approved", "Approuvés"], ["rejected", "Rejetés"]];

export default function CustomerRequestsPage() {
  const [list, setList] = useStored<Request[]>("fluxion-customer-requests", DEMO);
  const [tab, setTab] = useState<Status>("pending");
  const [editing, setEditing] = useState<Request | null>(null);
  const shown = list.filter((r) => r.status === tab);
  const setStatus = (id: string, status: Status) => setList(list.map((r) => (r.id === id ? { ...r, status } : r)));

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle>Gestion des Demandes Clients</PageTitle>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {TABS.map(([key, label]) => (
          <Btn key={key} variant={tab === key ? "primary" : "light"} aria-pressed={tab === key} onClick={() => setTab(key)}>
            {label} <span className="rounded bg-black/10 px-1.5 text-[11px] font-bold">{list.filter((r) => r.status === key).length}</span>
          </Btn>
        ))}
        <Link href="/account" className="ml-auto text-sm text-[#007bff] hover:underline">Retour à Mon compte</Link>
      </div>

      {shown.length === 0 && <Card><p className="text-center text-sm text-[#6c757d]">Aucune demande dans cette catégorie.</p></Card>}
      <div className="space-y-3">
        {shown.map((r) => (
          <Card key={r.id} title={r.name} tools={<span className="text-xs text-[#6c757d]">{r.at}</span>}>
            <dl className="grid gap-1 text-[13px] text-[#212529] sm:grid-cols-3">
              <div><dt className="inline font-bold">Tél : </dt><dd className="inline">{r.phone}</dd></div>
              <div><dt className="inline font-bold">N° d&apos;identité : </dt><dd className="inline">{r.idNumber}</dd></div>
              <div><dt className="inline font-bold">Email : </dt><dd className="inline break-all">{r.email}</dd></div>
            </dl>
            <p className="mt-3 flex items-center gap-2 text-[13px]"><b>Documents :</b> <span className="inline-flex items-center gap-1 rounded border border-[#ced4da] px-2 py-1"><FileText className="h-3.5 w-3.5" /> {r.document}</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {r.status === "pending" && (
                <>
                  <Btn variant="success" onClick={() => setStatus(r.id, "approved")}><Check className="h-3.5 w-3.5" /> Approuver</Btn>
                  <Btn variant="o-danger" onClick={() => setStatus(r.id, "rejected")}><X className="h-3.5 w-3.5" /> Rejeter</Btn>
                </>
              )}
              <Btn variant="o-primary" onClick={() => setEditing(r)}><Pencil className="h-3.5 w-3.5" /> Modifier</Btn>
              <Btn variant="o-danger" onClick={() => { if (confirm(`Supprimer la demande de ${r.name} ?`)) setList(list.filter((x) => x.id !== r.id)); }}><Trash2 className="h-3.5 w-3.5" /> Supprimer</Btn>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={() => setEditing(null)}>
          <form
            className="w-full max-w-sm space-y-3 rounded bg-white p-4"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); setList(list.map((x) => (x.id === editing.id ? editing : x))); setEditing(null); }}
          >
            <p className="font-bold text-[#212529]">Modifier la demande</p>
            {([["name", "Nom"], ["phone", "Téléphone"], ["idNumber", "N° d'identité"], ["email", "Email"]] as const).map(([key, label]) => (
              <label key={key} className="block text-xs font-bold text-[#212529]">
                {label}
                <input value={editing[key]} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} className={`${input} mt-1 font-normal`} />
              </label>
            ))}
            <div className="flex justify-end gap-2">
              <Btn onClick={() => setEditing(null)}>Annuler</Btn>
              <Btn type="submit" variant="primary">Enregistrer</Btn>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
