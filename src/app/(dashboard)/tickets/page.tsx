"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown, ArrowUp, CheckCircle2, ClipboardCheck, Copy, CreditCard, Eye, EyeOff, History, LayoutDashboard, LogIn, LogOut, Megaphone,
  MessageCircle, MoreHorizontal, Plus, Printer, Search, Share2, SlidersHorizontal, Smartphone, Tag, Ticket, Trash2, UserCheck, UserX, Users, X,
} from "lucide-react";
import { ConsoleStoreProvider, useConsoleStore, type TariffProfile } from "@/components/console/console-store";
import { usePartners } from "@/components/partners/use-partners";
import { PartnersManager } from "@/components/partners/partners-manager";
import { TicketVerifyModal } from "@/components/account/ticket-verify-modal";
import { useCurrency } from "@/hooks/use-currency";

type View = "sell" | "history" | "credit" | "messages";
interface Sale { code: string; profile: string; price: number; at: string; seller: string }

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

function printTickets(list: Sale[], currency: string) {
  const w = window.open("", "_blank", "width=480,height=640");
  if (!w) return;
  const boxes = list.map((t) => `<div class="b"><b>FLUXIONWIFI</b><div>${esc(t.profile)}</div><div class="c">${esc(t.code)}</div><div>${t.price.toLocaleString("fr-FR")} ${esc(currency)}</div></div>`).join("");
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Tickets</title><style>body{font-family:Arial;display:flex;flex-wrap:wrap;gap:8px;padding:8px}.b{border:2px dashed #2B7FFF;border-radius:8px;padding:10px;text-align:center;width:130px;font-size:12px}.c{font:700 20px monospace;margin:6px 0}</style>${boxes}<script>onload=function(){print()}<\/script>`);
  w.document.close();
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="max-h-[86vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#171A2B] p-5 text-white" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-amber-300">{title}</h3>
          <button aria-label="Fermer" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SalesPage() {
  const { currency } = useCurrency();
  const store = useConsoleStore();
  const { partners, createPartner, messages, sendMessage } = usePartners();
  const [admin, setAdmin] = useState(true);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<View>("sell");
  const [order, setOrder] = useState<string[]>([]);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [sales, setSales] = useState<Sale[]>([]);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [printFor, setPrintFor] = useState<TariffProfile | null>(null);
  const [qty, setQty] = useState(10);
  const [priceFor, setPriceFor] = useState<TariffProfile | null>(null);
  const [price, setPrice] = useState("");
  const [sellerName, setSellerName] = useState("");
  const [modal, setModal] = useState<null | "partners" | "newPartner" | "manage" | "plus" | "verify">(null);
  const [np, setNp] = useState({ name: "", password: "", creditLimit: 0, commission: 0 });
  const [to, setTo] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const fmt = (n: number) => `${n.toLocaleString("fr-FR")} ${currency}`;
  const rank = (id: string) => { const i = order.indexOf(id); return i === -1 ? store.profiles.findIndex((p) => p.id === id) : i; };
  const profiles = [...store.profiles].sort((a, b) => rank(a.id) - rank(b.id)).filter((p) => editing || !hidden[p.id]);

  function move(id: string, delta: number) {
    const ids = [...store.profiles].sort((a, b) => rank(a.id) - rank(b.id)).map((p) => p.id);
    const i = ids.indexOf(id);
    const j = i + delta;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setOrder(ids);
  }

  function makeSale(p: TariffProfile, seller: string): Sale | null {
    const user = store.suggestUser();
    const res = store.createSpecific(p.id, user, user);
    if (!res.ok) return null;
    return { code: res.ticket.user, profile: p.name, price: p.price, at: new Date().toLocaleString("fr-FR"), seller };
  }

  function sell(p: TariffProfile) {
    const s = makeSale(p, sellerName || "Administrateur");
    if (!s) return;
    setSales((l) => [s, ...l]);
    setReceipt(s);
  }

  function printLot() {
    if (!printFor) return;
    const lot: Sale[] = [];
    for (let i = 0; i < Math.min(Math.max(qty, 1), 100); i++) {
      const s = makeSale(printFor, "Impression");
      if (s) lot.push(s);
    }
    printTickets(lot, currency);
    setPrintFor(null);
  }

  async function copy(key: string, text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(null), 1500); } catch { /* indisponible */ }
  }

  const icon = "flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10";
  const field = "h-11 w-full rounded-lg border border-white/15 bg-[#0F1220] px-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none";
  const nav: [View | "plus", string, typeof Ticket][] = [["sell", "Vendre", Ticket], ["history", "Historique", History], ["credit", "Crédit", CreditCard], ["messages", "Messages", MessageCircle], ["plus", "Plus", MoreHorizontal]];

  return (
    <div className="-m-4 min-h-screen bg-gradient-to-b from-[#3A3A3F] via-[#25262B] to-[#101114] px-3 pb-28 pt-4 text-white lg:-m-6 lg:px-6">
      <div className="mx-auto max-w-5xl rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-xl font-bold text-amber-400">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white">{admin ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}</span>
            Vente de Tickets WiFi
          </h1>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" aria-label="Tableau de bord" className={icon}><LayoutDashboard className="h-4 w-4" /></Link>
            {admin ? (
              <button onClick={() => { setAdmin(false); setEditing(false); }} className="inline-flex h-9 items-center gap-2 rounded-full bg-red-600 px-3 text-sm font-semibold"><LogOut className="h-4 w-4" /><span className="hidden sm:inline">Déconnexion</span></button>
            ) : (
              <button onClick={() => setAdmin(true)} className="inline-flex h-9 items-center gap-2 rounded-full bg-amber-400 px-3 text-sm font-bold text-black"><LogIn className="h-4 w-4" /> Se connecter</button>
            )}
          </div>
        </div>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" /> {admin ? "Synchronisé" : "Mode visiteur"}
        </p>

        {admin && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3 text-sm">
            <span className="font-bold text-amber-300">Administrateur</span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs">Mode : Serveur RADIUS</span>
            <button onClick={() => setEditing((v) => !v)} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${editing ? "border-amber-400 text-amber-300" : "border-white/20"}`}>
              <SlidersHorizontal className="h-3.5 w-3.5" /> {editing ? "Terminer" : "Gérer les profils"}
            </button>
            <button onClick={() => setModal("partners")} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#2196F3] px-3 py-1.5 text-xs font-bold"><Users className="h-3.5 w-3.5" /> Gestion admin</button>
          </div>
        )}

        {view === "sell" && (
          <div className="mt-4 overflow-x-auto">
            {sellerName && <p className="mb-2 text-xs text-amber-300">Vente au nom de {sellerName} · <button className="underline" onClick={() => setSellerName("")}>annuler</button></p>}
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-amber-400">
                  <th className="p-2">Catégorie</th><th className="p-2">Prix ({currency})</th><th className="p-2">Restants</th><th className="p-2">Action</th>{editing && <th className="p-2">Admin</th>}
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id} className={`border-t border-white/10 ${hidden[p.id] ? "opacity-50" : ""}`}>
                    <td className="p-2 font-medium">{p.name}<span className="ml-2 rounded bg-violet-500/25 px-1.5 py-0.5 text-[10px] text-violet-200">Beta</span></td>
                    <td className="p-2">{p.price.toLocaleString("fr-FR")}</td>
                    <td className="p-2 text-violet-300">∞</td>
                    <td className="p-2">
                      <div className="flex flex-col gap-1.5 sm:flex-row">
                        <button onClick={() => sell(p)} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold hover:bg-emerald-600"><Ticket className="h-3.5 w-3.5" /> Vendre</button>
                        <button onClick={() => setPrintFor(p)} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2196F3] px-3 py-2 text-xs font-bold hover:bg-[#1976D2]"><Printer className="h-3.5 w-3.5" /> Imprimer</button>
                      </div>
                    </td>
                    {editing && (
                      <td className="p-2">
                        <div className="flex gap-1">
                          <button aria-label="Monter" className={icon} onClick={() => move(p.id, -1)}><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button aria-label="Descendre" className={icon} onClick={() => move(p.id, 1)}><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button aria-label="Modifier le prix" className={icon} onClick={() => { setPriceFor(p); setPrice(String(p.price)); }}><Tag className="h-3.5 w-3.5 text-sky-300" /></button>
                          <Link aria-label="Réglages du profil" href="/console/profiles" className={icon}><SlidersHorizontal className="h-3.5 w-3.5 text-violet-300" /></Link>
                          <Link aria-label="Ajouter du stock" href="/console/generate" className={icon}><Plus className="h-3.5 w-3.5 text-emerald-300" /></Link>
                          <button aria-label="Masquer ou afficher" className={icon} onClick={() => setHidden((h) => ({ ...h, [p.id]: !h[p.id] }))}>{hidden[p.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>
                          <button aria-label="Supprimer le profil" className={icon} onClick={() => { if (confirm(`Supprimer le profil « ${p.name} » ?`)) store.deleteProfile(p.id); }}><Trash2 className="h-3.5 w-3.5 text-red-400" /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {profiles.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-slate-400">Aucun profil : créez-en un dans la Console.</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {view === "history" && (
          <ul className="mt-4 divide-y divide-white/10 text-sm">
            {sales.length === 0 && <li className="py-6 text-center text-slate-400">Aucune vente dans cette session.</li>}
            {sales.map((s, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                <button onClick={() => setReceipt(s)} className="text-left"><span className="font-mono font-bold">{s.code}</span> · {s.profile}<span className="block text-xs text-slate-400">{s.at} · {s.seller}</span></button>
                <span className="font-semibold text-emerald-300">{fmt(s.price)}</span>
              </li>
            ))}
          </ul>
        )}

        {view === "credit" && (
          <ul className="mt-4 space-y-2 text-sm">
            {partners.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                <span className="font-semibold">{p.name}</span>
                <span className="text-amber-300">{fmt(p.creditUsed)} <span className="text-slate-400">/ {fmt(p.creditLimit)}</span></span>
              </li>
            ))}
            <li><button onClick={() => setModal("manage")} className="mt-2 w-full rounded-xl bg-amber-400 py-2.5 font-bold text-black">Gérer les partenaires (solder, journal…)</button></li>
          </ul>
        )}

        {view === "messages" && (
          <div className="mt-4 text-sm">
            <p className="mb-2 flex items-center gap-2 font-bold"><Megaphone className="h-4 w-4 text-amber-400" /> Messagerie revendeurs</p>
            <ul className="space-y-2">
              {partners.map((p) => {
                const last = [...messages].reverse().find((m) => m.partnerId === p.id);
                return (
                  <li key={p.id}>
                    <button onClick={() => setTo(p.id)} className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left hover:bg-white/10">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500 text-xs font-bold">{p.name.slice(0, 2).toUpperCase()}</span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold">{p.name}</span><span className="block truncate text-xs text-slate-400">{last ? last.body : "Aucun message"}</span></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 bg-[#17235C]">
        <ul className="mx-auto flex max-w-lg justify-around">
          {nav.map(([k, label, Icon]) => (
            <li key={k}>
              <button onClick={() => (k === "plus" ? setModal("plus") : setView(k))} className={`flex flex-col items-center gap-1 px-3 py-2.5 text-[11px] font-semibold ${view === k ? "text-amber-300" : "text-slate-300"}`}>
                <Icon className="h-5 w-5" /> {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {receipt && (
        <Modal title="Ticket" onClose={() => setReceipt(null)}>
          <div className="rounded-xl border-2 border-dashed border-emerald-400/60 p-4 text-center">
            <p className="text-xs text-slate-400">Utilisateur / mot de passe</p>
            <p className="font-mono text-3xl font-bold tracking-widest">{receipt.code}</p>
            <p className="mt-1 text-sm">{receipt.profile} · {fmt(receipt.price)}</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-semibold">
            <button onClick={() => copy("r", receipt.code)} className="flex flex-col items-center gap-1 rounded-xl bg-white/5 py-3">{copied === "r" ? <ClipboardCheck className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copier</button>
            <a target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Ticket WiFi ${receipt.profile} : ${receipt.code}`)}`} className="flex flex-col items-center gap-1 rounded-xl bg-white/5 py-3"><Share2 className="h-4 w-4" /> WhatsApp</a>
            <button onClick={() => printTickets([receipt], currency)} className="flex flex-col items-center gap-1 rounded-xl bg-white/5 py-3"><Printer className="h-4 w-4" /> Imprimer</button>
          </div>
        </Modal>
      )}

      {printFor && (
        <Modal title={`Imprimer : ${printFor.name}`} onClose={() => setPrintFor(null)}>
          <label className="text-sm text-slate-300">Nombre de tickets (100 max)</label>
          <input type="number" min={1} max={100} value={qty} onChange={(e) => setQty(Number(e.target.value))} className={`${field} mt-1`} />
          <button onClick={printLot} className="mt-4 h-11 w-full rounded-lg bg-[#2196F3] font-bold">Créer et imprimer</button>
        </Modal>
      )}

      {priceFor && (
        <Modal title={`Prix : ${priceFor.name}`} onClose={() => setPriceFor(null)}>
          <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className={field} />
          <button
            onClick={() => { const rest: Omit<TariffProfile, "id"> & { id?: string } = { ...priceFor, price: Number(price) || 0 }; delete rest.id; store.saveProfile(rest); setPriceFor(null); }}
            className="mt-4 h-11 w-full rounded-lg bg-emerald-500 font-bold"
          >
            Enregistrer
          </button>
        </Modal>
      )}

      {modal === "partners" && (
        <Modal title="Partenaires Vendeurs" onClose={() => setModal(null)}>
          <button onClick={() => setModal("newPartner")} className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 py-2.5 text-sm font-bold text-black"><Plus className="h-4 w-4" /> Créer un revendeur</button>
          <ul className="space-y-2">
            {partners.map((p) => (
              <li key={p.id} className="rounded-xl border border-white/10 p-3">
                <p className="text-sm font-bold">{p.name} {p.status === "blocked" && <span className="ml-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px]">Bloqué</span>}</p>
                <div className="mt-2 flex gap-2 text-xs font-bold">
                  <button disabled={p.status === "blocked"} onClick={() => { setSellerName(p.name); setView("sell"); setModal(null); }} className="rounded-lg bg-emerald-500 px-3 py-1.5 disabled:opacity-40">Vendre</button>
                  <button onClick={() => copy(p.id, `${window.location.origin}/vendeur/connexion?id=${p.loginId}`)} className="rounded-lg bg-[#2196F3] px-3 py-1.5">{copied === p.id ? "Copié" : "Lien"}</button>
                  <button onClick={() => setModal("manage")} className="rounded-lg bg-[#2196F3] px-3 py-1.5">Gérer</button>
                </div>
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {modal === "newPartner" && (
        <Modal title="Nouveau revendeur" onClose={() => setModal("partners")}>
          <form onSubmit={(e) => { e.preventDefault(); if (!np.name.trim()) return; createPartner(np); setNp({ name: "", password: "", creditLimit: 0, commission: 0 }); setModal("partners"); }} className="space-y-3 text-sm">
            <input required value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} placeholder="Nom du revendeur (identifiant)" className={field} />
            <input value={np.password} onChange={(e) => setNp({ ...np, password: e.target.value })} placeholder="Mot de passe du revendeur" className={field} />
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-400">Limite crédit ({currency})<input type="number" min={0} value={np.creditLimit} onChange={(e) => setNp({ ...np, creditLimit: Number(e.target.value) })} className={`${field} mt-1`} /></label>
              <label className="text-xs text-slate-400">Commission (%)<input type="number" min={0} max={100} value={np.commission} onChange={(e) => setNp({ ...np, commission: Number(e.target.value) })} className={`${field} mt-1`} /></label>
            </div>
            <button className="h-11 w-full rounded-lg bg-emerald-500 font-bold">Créer</button>
          </form>
        </Modal>
      )}

      {modal === "manage" && <PartnersManager onClose={() => setModal(null)} />}

      {to && (
        <Modal title={`Message à ${partners.find((p) => p.id === to)?.name ?? ""}`} onClose={() => setTo(null)}>
          <ul className="mb-3 max-h-52 space-y-1.5 overflow-y-auto text-sm">
            {messages.filter((m) => m.partnerId === to).map((m) => (
              <li key={m.id} className={`w-fit max-w-[85%] rounded-xl px-3 py-1.5 ${m.from === "owner" ? "ml-auto bg-violet-600" : "bg-white/10"}`}>{m.body}</li>
            ))}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { sendMessage(to, draft.trim()); setDraft(""); } }} className="flex gap-2">
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Votre message…" className={field} />
            <button className="rounded-lg bg-violet-600 px-4 text-sm font-bold">Envoyer</button>
          </form>
        </Modal>
      )}

      {modal === "plus" && (
        <Modal title="FLUXIONWIFI" onClose={() => setModal(null)}>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
            {([
              ["Clients", Users, () => { window.location.href = "/console/sessions"; }],
              ["Vérifier un ticket", Search, () => setModal("verify")],
              ["Gestion admin", Users, () => setModal("partners")],
              ["Application mobile", Smartphone, () => { window.location.href = "/console/downloads"; }],
              ["Tableau de bord", LayoutDashboard, () => { window.location.href = "/dashboard"; }],
              [admin ? "Déconnexion" : "Se connecter", admin ? LogOut : LogIn, () => { setAdmin(!admin); setEditing(false); setModal(null); }],
            ] as [string, typeof Users, () => void][]).map(([label, Icon, run]) => (
              <button key={label} onClick={run} className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2 py-3 hover:bg-white/10"><Icon className="h-5 w-5 text-amber-300" />{label}</button>
            ))}
          </div>
        </Modal>
      )}

      {modal === "verify" && <TicketVerifyModal onClose={() => setModal(null)} />}
    </div>
  );
}

export default function TicketsPage() {
  return (
    <ConsoleStoreProvider>
      <SalesPage />
    </ConsoleStoreProvider>
  );
}
