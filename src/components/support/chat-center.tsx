"use client";

// Centre de support client : discussions reçues du portail et réponses.

import { useState } from "react";
import { ArrowLeft, MessageCircle, Send, Settings, Trash2 } from "lucide-react";
import { Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";
import { useStored } from "@/components/console/ui";

interface Chat { id: string; name: string; messages: { mine: boolean; text: string }[] }

function NotificationSettings({ onClose }: { onClose: () => void }) {
  const [settings, setSettings] = useStored("fluxion-chat-notify", { name: "", email: "" });
  return (
    <Popup title="Paramètres de Notification" onClose={onClose}>
      <p className="text-xs text-slate-400">Qui répond aux clients et où recevoir l&apos;alerte d&apos;un nouveau message.</p>
      <form onSubmit={(e) => { e.preventDefault(); onClose(); }} className="space-y-3">
        <label className={popLabel}>Nom de l&apos;administrateur pour la réponse
          <input value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} placeholder="Ex: Support MonWiFi" className={`${popField} mt-1 font-normal`} />
        </label>
        <label className={popLabel}>Email de réception des notifications
          <input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} placeholder="Ex: contact@monwifi.com" className={`${popField} mt-1 font-normal`} />
        </label>
        <button type="submit" className={`${popPrimary} w-full`}>Enregistrer les paramètres</button>
      </form>
    </Popup>
  );
}

export function ChatCenter({ onClose }: { onClose: () => void }) {
  const [chats, setChats] = useStored<Chat[]>("fluxion-support-chats", []);
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [reply, setReply] = useState("");
  const [settings, setSettings] = useState(false);
  const chat = chats.find((c) => c.id === selected);
  const list = chats.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!chat || !reply.trim()) return;
    setChats(chats.map((c) => (c.id === chat.id ? { ...c, messages: [...c.messages, { mine: true, text: reply.trim() }] } : c)));
    setReply("");
  }

  return (
    <Popup title="Centre de Support Client" onClose={onClose} wide>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-slate-400">{chats.length === 0 ? "Aucun nouveau message" : `${chats.length} discussion(s)`}</p>
        <button type="button" onClick={onClose} className={popGhost}>Fermer</button>
      </div>
      <div className="grid min-h-[360px] gap-3 md:grid-cols-[240px_1fr]">
        <div className={`rounded-xl border border-white/10 p-2 ${chat ? "hidden md:block" : ""}`}>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-bold">Discussions</h4>
            <span className="flex gap-1">
              <button type="button" aria-label="Paramètres de notification" title="Paramètres de notification" onClick={() => setSettings(true)} className="rounded-lg p-1.5 hover:bg-white/10"><Settings className="h-4 w-4" /></button>
              <button type="button" aria-label="Tout effacer" title="Tout effacer" disabled={chats.length === 0} onClick={() => { if (confirm("Effacer toutes les discussions ?")) { setChats([]); setSelected(null); } }} className="rounded-lg p-1.5 hover:bg-white/10 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
            </span>
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une discussion..." className={popField} />
          {list.length === 0 ? (
            <p className="px-2 py-8 text-center text-xs text-slate-400"><b className="block text-slate-200">Aucune discussion</b>Les messages des clients apparaîtront ici.</p>
          ) : (
            list.map((c) => <button key={c.id} type="button" onClick={() => setSelected(c.id)} className={`mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm ${selected === c.id ? "bg-sky-500/20" : "hover:bg-white/5"}`}>{c.name}</button>)
          )}
        </div>
        <div className={`flex flex-col rounded-xl border border-white/10 p-3 ${chat ? "" : "hidden md:flex"}`}>
          {!chat ? (
            <div className="m-auto text-center text-sm text-slate-400">
              <MessageCircle className="mx-auto mb-2 h-8 w-8" />
              <b className="block text-slate-200">Sélectionnez une discussion</b>
              Choisissez une conversation dans la liste pour répondre.
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center gap-2">
                <button type="button" onClick={() => setSelected(null)} className={popGhost}><ArrowLeft className="h-4 w-4" /> Retour</button>
                <p className="text-sm font-bold">{chat.name}</p>
                <span className="ml-auto text-[11px] text-emerald-400">Connecté</span>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto">
                {chat.messages.map((m, i) => <p key={i} className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.mine ? "ml-auto bg-sky-500" : "bg-white/10"}`}>{m.text}</p>)}
              </div>
              <form onSubmit={send} className="mt-2 flex items-end gap-2">
                <textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Tapez votre réponse..." className={popField} />
                <button type="submit" aria-label="Envoyer" className={popPrimary}><Send className="h-4 w-4" /></button>
              </form>
            </>
          )}
        </div>
      </div>
      {settings && <NotificationSettings onClose={() => setSettings(false)} />}
    </Popup>
  );
}
