"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, ImagePlus, Lightbulb, Maximize2, Minimize2, Send, X } from "lucide-react";
import { SUPPORT_WHATSAPP } from "@/lib/support";

// Raccourcis de l'assistant : chaque question ouvre la page qui y répond.
const SUGGESTIONS: [string, string][] = [
  ["Quel est mon solde disponible ?", "/finance/balance"],
  ["Résume mes ventes des dernières 24h", "/sellers"],
  ["Je veux vendre un ticket", "/tickets"],
  ["Créer un nouveau profil tarifaire", "/console/profiles"],
  ["Générer du stock de tickets", "/console/generate"],
  ["Quel est mon mode d'intégration actif ?", "/integration"],
  ["Je veux renouveler mon abonnement", "/finance/billing"],
  ["Un client dit avoir payé sans recevoir son ticket", "/console/journal"],
  ["État de mon réseau VPN", "/vpn"],
  ["Ouvrir MikHmon en ligne", "/console/tunnel"],
  ["Ajouter un routeur en accès distant (VPN)", "/vpn"],
  ["Ajouter un routeur à MikHmon", "/console/tunnel"],
  ["Donne-moi le script Walled Garden", "/portal"],
  ["Le script d'interopérabilité RADIUS", "/interop"],
  ["Le script de publication de mon portail", "/portal"],
  ["Piloter un ordinateur à distance", "/vpn"],
  ["Montre-moi la configuration de mon portail", "/portal"],
  ["Remplir et enregistrer la configuration de mon portail", "/portal"],
  ["Change le nom de mon réseau Wi-Fi", "/portal"],
  ["Mettre à jour le numéro de contact du portail", "/portal"],
  ["Change les couleurs de mon portail", "/portal"],
  ["Active le programme de fidélité", "/console/loyalty"],
  ["Quel agrégateur de paiement choisir ?", "/portal"],
  ["Enregistrer la version de RouterOS de mes routeurs", "/integration"],
  ["Publier mon portail captif", "/integration"],
  ["Télécharger mon portail", "/console/downloads"],
  ["Intégrer FLUXIONWIFI dans mon propre portail", "/console/downloads"],
];

export function AssistantPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [full, setFull] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const file = useRef<HTMLInputElement>(null);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    window.open(`${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text.trim())}`, "_blank", "noopener,noreferrer");
    setText("");
  }

  return (
    <div className={`fixed z-[75] flex flex-col overflow-hidden border border-[#2D3A63] bg-[#16213E] text-slate-100 shadow-2xl ${full ? "inset-0" : "bottom-20 right-2 h-[70vh] w-[min(380px,calc(100vw-1rem))] rounded-2xl lg:bottom-8 lg:right-3"}`} role="dialog" aria-label="Assistant FLUXION">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <Bot className="h-5 w-5 text-sky-300" />
        <h3 className="mr-auto text-sm font-bold">Assistant FLUXION</h3>
        <button type="button" onClick={() => setFull(!full)} aria-label="Plein écran" title="Plein écran" className="rounded-lg p-1.5 hover:bg-white/10">{full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        <button type="button" onClick={onClose} aria-label="Fermer" className="rounded-lg p-1.5 hover:bg-white/10"><X className="h-4 w-4" /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <p className="mb-3 rounded-xl bg-white/5 p-3 text-xs leading-relaxed">Bonjour. Choisissez une question pour aller directement à la bonne page, ou écrivez au support.</p>
        {showSuggestions && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTIONS.map(([q, href]) => (
              <button key={q} type="button" onClick={() => { onClose(); router.push(href); }} className="rounded-full border border-white/15 px-3 py-1.5 text-left text-xs hover:bg-white/10">{q}</button>
            ))}
          </div>
        )}
        {image && <p className="mt-3 text-[11px] text-amber-300">Image choisie : {image}. Joignez-la dans la discussion WhatsApp après l&apos;envoi.</p>}
      </div>

      <form onSubmit={send} className="flex items-center gap-1.5 border-t border-white/10 p-2">
        <button type="button" aria-pressed={showSuggestions} onClick={() => setShowSuggestions(!showSuggestions)} aria-label="Suggestions" title="Suggestions" className="rounded-lg p-2 hover:bg-white/10"><Lightbulb className="h-4 w-4 text-amber-300" /></button>
        <button type="button" onClick={() => file.current?.click()} aria-label="Joindre une image" title="Joindre une image" className="rounded-lg p-2 hover:bg-white/10"><ImagePlus className="h-4 w-4" /></button>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => setImage(e.target.files?.[0]?.name ?? "")} />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Votre message…" aria-label="Votre message" className="h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0F172A] px-3 text-sm placeholder:text-slate-500 focus:border-sky-400 focus:outline-none" />
        <button aria-label="Envoyer" className="rounded-lg bg-sky-500 p-2 text-white hover:bg-sky-600"><Send className="h-4 w-4" /></button>
      </form>
    </div>
  );
}
