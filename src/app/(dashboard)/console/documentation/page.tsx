"use client";

// Documentation : installation du portail captif, paiements, tickets, revendeurs et dépannage.

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Check, Copy, Download } from "lucide-react";
import { SITE_URL } from "@/lib/portal-models";

const WALLED = `/ip hotspot walled-garden
add dst-host=www.fluxionwifi.com comment="FLUXIONWIFI"
add dst-host=*.fluxionwifi.com comment="FLUXIONWIFI"
# Ajoutez ici le domaine de votre agrégateur de paiement
# (Money Fusion, FlexPay, Fondeka, SebPay ou Moneroo) :
# add dst-host=*.domaine-de-votre-agregateur.com`;

function Code({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="my-2">
      <pre className="overflow-x-auto rounded-lg bg-[#0f172a] p-3 text-xs leading-relaxed text-emerald-300">{text}</pre>
      <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* indisponible */ } }} className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-[#2B7FFF] px-2.5 py-1 text-xs font-medium text-[#2B7FFF] hover:bg-[#EBF2FF]">
        {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {done ? "Copié" : "Copier"}
      </button>
    </div>
  );
}

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "debut", title: "1. Avant de commencer",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Un routeur MikroTik relié à Internet, accessible avec Winbox.</li>
        <li>Un compte FLUXIONWIFI avec au moins un routeur ajouté (page Interopérabilité ou VPN).</li>
        <li>Facultatif : MikHmon, si vous gérez déjà vos tickets avec lui. Ses tickets continuent de fonctionner.</li>
      </ul>
    ),
  },
  {
    id: "installer", title: "2. Installer le portail sur le routeur",
    body: (
      <ol className="list-decimal space-y-1.5 pl-5">
        <li>Dans <Link href="/console/downloads" className="font-medium text-[#2B7FFF] underline">Téléchargements</Link>, ouvrez « Portails captifs », choisissez un modèle, prévisualisez-le, puis téléchargez <b>login.html</b> et <b>alogin.html</b>.</li>
        <li>Dans Winbox, ouvrez <b>Files</b> et créez un dossier <b>fluxion</b>. Glissez-y les deux fichiers.</li>
        <li>Copiez aussi les fichiers du dossier <b>hotspot</b> d&apos;origine du routeur (md5.js, logout.html, status.html, error.html, rlogin.html…) dans <b>fluxion</b>.</li>
        <li>Ouvrez <b>IP &gt; Hotspot &gt; Server Profiles</b>, double-cliquez sur le profil utilisé, puis dans <b>HTML Directory</b> écrivez <b>fluxion</b>. Validez par OK.</li>
        <li>Connectez un téléphone au Wi-Fi : la page du portail doit s&apos;ouvrir toute seule. Si ce n&apos;est pas le cas, vérifiez le <b>DNS Name</b> du hotspot (IP &gt; Hotspot &gt; Server Profiles, onglet Login).</li>
      </ol>
    ),
  },
  {
    id: "zone-libre", title: "3. Zone libre (Walled Garden) : la cause n°1 des paiements qui échouent",
    body: (
      <>
        <p>Tant que le client n&apos;est pas connecté, le routeur bloque tout. Il faut donc autoriser FLUXIONWIFI et votre agrégateur de paiement, sinon le bouton « Acheter » reste blanc ou tourne sans fin. Collez ceci dans <b>New Terminal</b> :</p>
        <Code text={WALLED} />
        <p className="text-sm text-slate-500">Vérifiez ensuite dans <b>IP &gt; Hotspot &gt; Walled Garden</b> que les lignes apparaissent.</p>
      </>
    ),
  },
  {
    id: "paiement", title: "4. Brancher le paiement Mobile Money",
    body: (
      <ol className="list-decimal space-y-1.5 pl-5">
        <li>Choisissez l&apos;agrégateur dans la page du portail (Money Fusion par défaut ; FlexPay, Fondeka, SebPay et Moneroo sont aussi proposés).</li>
        <li>Enregistrez vos clés dans les variables d&apos;environnement sécurisées de FLUXIONWIFI. Ne les collez jamais dans le fichier login.html ni dans une conversation.</li>
        <li>Faites un achat test de petite valeur avec votre propre numéro. Le ticket doit apparaître dans « Paiements ».</li>
        <li>Les liens « Acheter » du portail pointent vers <b>{SITE_URL}/pay/VOTRE-IDENTIFIANT</b> : remplacez VOTRE-IDENTIFIANT par l&apos;identifiant affiché sur votre compte avant de téléverser le fichier.</li>
      </ol>
    ),
  },
  {
    id: "delai", title: "5. Délai du solde après un paiement",
    body: <p>Après un paiement, le solde peut mettre jusqu&apos;à 72 heures à arriver sur votre compte, le temps que l&apos;opérateur Mobile Money confirme le règlement. Le ticket du client, lui, est livré tout de suite.</p>,
  },
  {
    id: "tickets", title: "6. Tickets : créer, importer, imprimer, purger",
    body: (
      <ul className="list-disc space-y-1.5 pl-5">
        <li><b>Créer</b> : page Tickets, choisissez le forfait et la quantité.</li>
        <li><b>Importer depuis MikHmon</b> : exportez la liste des utilisateurs du hotspot, puis importez-la dans Administration des tickets.</li>
        <li><b>Imprimer</b> : trois styles sont proposés, <b>Classique</b> (cadre en pointillés), <b>Jeton</b> (rond, double anneau) et <b>Carte</b> (bandeau de couleur). Le style se choisit au moment d&apos;imprimer, depuis l&apos;espace revendeur.</li>
        <li><b>Purger</b> : supprime les tickets expirés pour alléger le routeur. L&apos;action est définitive, exportez d&apos;abord si besoin.</li>
      </ul>
    ),
  },
  {
    id: "revendeurs", title: "7. Revendeurs",
    body: (
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Créez un revendeur depuis la page Revendeurs, avec son taux de commission.</li>
        <li>Il vend ou imprime des tickets depuis son espace ; sa dette augmente du coût net, commission déjà déduite.</li>
        <li>Il recharge son crédit par Mobile Money ou chez vous, puis suit son historique.</li>
        <li>Plusieurs revendeurs peuvent travailler sur le même routeur : chacun voit ses propres ventes.</li>
      </ul>
    ),
  },
  {
    id: "faq", title: "8. Questions fréquentes",
    body: (
      <dl className="space-y-3">
        {[
          ["La page de connexion ne s'ouvre pas.", "Vérifiez le dossier HTML Directory du profil hotspot, puis que login.html est bien à la racine de ce dossier."],
          ["Le client paie mais ne reçoit pas son ticket.", "Contrôlez d'abord la zone libre (section 3), puis la liste « Paiements » : un paiement en attente se valide à la main."],
          ["Les tickets MikHmon ne passent plus.", "Le portail FLUXIONWIFI garde le mode Voucher : le code saisi sert de nom d'utilisateur et de mot de passe, comme dans MikHmon."],
          ["Le téléphone affiche la page tronquée.", "Utilisez un modèle clair adapté au mobile (Application claire, Voucher dégradé) et vérifiez l'aperçu téléphone dans le VPN."],
        ].map(([q, a]) => (
          <div key={q}><dt className="font-bold text-[#1A1D26]">{q}</dt><dd className="text-slate-600">{a}</dd></div>
        ))}
      </dl>
    ),
  },
];

export default function DocumentationPage() {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto flex items-center gap-2 text-2xl font-bold text-[#1A1D26]"><BookOpen className="h-6 w-6" /> Documentation</h1>
        <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-2 rounded-md bg-[#2B7FFF] px-3 text-sm font-medium text-white hover:bg-[#1A6BE6] print:hidden"><Download className="h-4 w-4" /> Enregistrer en PDF</button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Sommaire" className="h-fit rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm print:hidden lg:sticky lg:top-4">
          {SECTIONS.map((s) => <a key={s.id} href={`#${s.id}`} className="block rounded-md px-2 py-1.5 text-[#374151] hover:bg-[#EBF2FF] hover:text-[#2B7FFF]">{s.title}</a>)}
        </nav>
        <div className="space-y-4">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-4 rounded-xl border border-[#E5E7EB] bg-white p-5 text-sm leading-relaxed text-[#374151]">
              <h2 className="mb-3 text-lg font-bold text-[#1A1D26]">{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
