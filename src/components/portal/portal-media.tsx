"use client";

// Images et son du portail captif (onglet Visuel).

import { useState } from "react";
import { ImagePlus, Music, Play, RotateCcw, Upload } from "lucide-react";
import { useStored } from "@/components/console/ui";

const SLOTS = ["Logo", "Image de fond", "Bannière"];

const SOUNDS: [string, string, string][] = [
  ["none", "Aucun son", "Le plus léger"],
  ["default", "Musique par défaut", "Fond musical court"],
  ["voice", "Annonce vocale", "Bibliothèque d'annonces"],
  ["mine", "Ma musique", "Déposez votre fichier"],
];

const VOICES: [string, string][] = [
  ["Bienvenue", "Bienvenue sur notre réseau WiFi. Saisissez le code de votre ticket pour vous connecter."],
  ["Achat de ticket", "Pas de ticket ? Achetez-le directement depuis cette page par Mobile Money."],
  ["Assistance", "Besoin d'aide ? Contactez le numéro affiché sur cette page."],
];

export function PortalMedia() {
  const [files, setFiles] = useState<Record<string, string>>({});
  const [sound, setSound] = useStored("fluxion-portal-sound", "none");
  const [voice, setVoice] = useStored("fluxion-portal-voice", VOICES[0][0]);
  const [music, setMusic] = useState("");

  function listen(text: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    window.speechSynthesis.speak(u);
  }

  const ghost = "inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#334155] px-3 py-2 text-xs font-semibold text-gray-200 hover:bg-white/5";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">Images du portail</h3>
          <button type="button" onClick={() => setFiles({})} className={ghost}><RotateCcw className="h-3.5 w-3.5" /> Réinitialiser</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {SLOTS.map((slot) => (
            <label key={slot} className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#334155] p-2 text-center text-xs text-gray-300 hover:border-amber-400">
              <ImagePlus className="h-5 w-5 text-amber-400" />
              {slot}
              <span className="w-full truncate text-[11px] text-gray-500">{files[slot] ?? "Choisir une image"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setFiles({ ...files, [slot]: e.target.files?.[0]?.name ?? "" })} />
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">Son du portail</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {SOUNDS.map(([key, label, desc]) => (
            <button key={key} type="button" onClick={() => setSound(key)} aria-pressed={sound === key} className={`rounded-xl border p-3 text-left ${sound === key ? "border-amber-400 bg-amber-400/10" : "border-[#334155]"}`}>
              <span className="flex items-center gap-2 text-xs font-bold text-white"><Music className="h-3.5 w-3.5 text-amber-400" /> {label}</span>
              <span className="text-[11px] text-gray-400">{desc}</span>
            </button>
          ))}
        </div>
        {sound === "voice" && (
          <ul className="space-y-2">
            {VOICES.map(([name, text]) => (
              <li key={name} className="flex flex-wrap items-center gap-2 rounded-xl border border-[#334155] p-3 text-xs text-gray-200">
                <span className="min-w-0 flex-1"><b className="block text-white">{name}</b><span className="text-gray-400">{text}</span></span>
                <button type="button" onClick={() => listen(text)} className={ghost}><Play className="h-3.5 w-3.5" /> Écouter</button>
                <button type="button" onClick={() => setVoice(name)} className={voice === name ? "rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-black" : ghost}>{voice === name ? "Choisie" : "Choisir"}</button>
              </li>
            ))}
            <li className="text-[11px] text-gray-500">L&apos;écoute utilise la voix de votre appareil.</li>
          </ul>
        )}
        {sound === "mine" && (
          <label className={`${ghost} w-full cursor-pointer`}>
            <Upload className="h-3.5 w-3.5" /> {music || "Déposer ma musique"}
            <input type="file" accept="audio/*" className="hidden" onChange={(e) => setMusic(e.target.files?.[0]?.name ?? "")} />
          </label>
        )}
      </div>
    </div>
  );
}
