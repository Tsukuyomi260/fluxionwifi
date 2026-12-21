"use client";

// Espace revendeur, « Plus » : messages, partage de l'espace, application et mot de passe.

import { useState } from "react";
import Link from "next/link";
import { Copy, Download, Lock, Mail, MessageCircle, MessageSquare, Share2 } from "lucide-react";
import { RESELLER } from "@/lib/reseller-data";

const section = "rounded-[14px] border border-[#E5E7EB] bg-white p-5";
const title = "flex items-center gap-2 font-semibold text-[#1A1D26]";
const field = "h-11 w-full rounded-xl border border-[#D1D5DB] px-4 text-sm focus:border-[#2B7FFF] focus:outline-none";

export function PlusExtras() {
  const [note, setNote] = useState("");
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const link = () => `${window.location.origin}/vendeur/connexion?id=${encodeURIComponent(RESELLER.loginId)}`;

  function share(prefix: string) {
    window.open(`${prefix}${encodeURIComponent(`Mon espace revendeur ${RESELLER.network} : ${link()}`)}`, "_blank", "noopener,noreferrer");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setNote("Lien copié.");
    } catch {
      setNote("Copie impossible sur ce navigateur.");
    }
  }

  return (
    <>
      <Link href="/vendeur/messages" className={`${section} ${title}`}><MessageSquare className="h-4 w-4 text-[#2B7FFF]" /> Messages du propriétaire</Link>

      <section className={section}>
        <h2 className={title}><Share2 className="h-4 w-4 text-[#2B7FFF]" /> Partager mon espace</h2>
        <p className="mt-1 text-sm text-[#6B7280]">Envoyez le lien de connexion sur votre téléphone ou à un collègue.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => share("https://wa.me/?text=")} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> WhatsApp</button>
          <button type="button" onClick={() => share("sms:?body=")} className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-bold text-white"><Mail className="h-4 w-4" /> SMS</button>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-800"><Copy className="h-4 w-4" /> Copier le lien</button>
        </div>
      </section>

      <section className={section}>
        <h2 className={title}><Download className="h-4 w-4 text-[#2B7FFF]" /> Application sur le téléphone</h2>
        <p className="mt-1 text-sm text-[#6B7280]">Une icône sur l&apos;écran d&apos;accueil qui ouvre directement vos ventes.</p>
        <button type="button" onClick={() => setNote("Ouvrez le menu de votre navigateur, puis « Ajouter à l'écran d'accueil ».")} className="mt-3 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white">Installer l&apos;application</button>
      </section>

      <section className={section}>
        <h2 className={title}><Lock className="h-4 w-4 text-[#2B7FFF]" /> Changer mon mot de passe</h2>
        <form onSubmit={(e) => { e.preventDefault(); setPasswords({ current: "", next: "" }); setNote("Le changement de mot de passe sera actif avec le serveur."); }} className="mt-3 space-y-2">
          <input required type="password" autoComplete="current-password" placeholder="Mot de passe actuel" aria-label="Mot de passe actuel" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} className={field} />
          <input required minLength={6} type="password" autoComplete="new-password" placeholder="Nouveau mot de passe (6 caractères min.)" aria-label="Nouveau mot de passe" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} className={field} />
          <button type="submit" className="w-full rounded-xl bg-[#F4C430] py-2.5 text-sm font-bold text-[#1B1B45]">Enregistrer</button>
        </form>
      </section>

      {note && <p role="status" className="rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-800">{note}</p>}
    </>
  );
}
