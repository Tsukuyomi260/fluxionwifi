"use client";

import { useState } from "react";
import Link from "next/link";
import { Cog, Dices, Eye, Printer, Ticket, UserPlus, Zap } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { describeFormat } from "@/components/console/code-settings";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, btnClass, hint, input, labelClass, tableClass, td, th } from "@/components/console/lte";
import { INITIAL_PARTNERS } from "@/lib/partners-data";

type Note = { ok: boolean; text: string } | null;

const Alert = ({ note }: { note: Note }) =>
  note ? <p className={`rounded px-3 py-2 text-[13px] ${note.ok ? "bg-[#d4edda] text-[#155724]" : "bg-[#f8d7da] text-[#721c24]"}`}>{note.text}</p> : null;

export default function GeneratePage() {
  const { profiles, settings, lastLot, generate, createSpecific, suggestUser } = useConsoleStore();
  const [profileId, setProfileId] = useState(profiles[0]?.id ?? "");
  const [seller, setSeller] = useState("Moi (admin)");
  const [quantity, setQuantity] = useState(10);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [note, setNote] = useState<Note>(null);
  const [spNote, setSpNote] = useState<Note>(null);

  function create(e: React.FormEvent) {
    e.preventDefault();
    if (!profileId) return setNote({ ok: false, text: "Choisissez un profil." });
    if (quantity < 1 || quantity > 1000) return setNote({ ok: false, text: "La quantité doit être comprise entre 1 et 1000." });
    const lot = generate(profileId, quantity, seller);
    if (lot) setNote({ ok: true, text: `${lot.count} ticket(s) créé(s).` });
  }

  function createOne(e: React.FormEvent) {
    e.preventDefault();
    if (!profileId) return setSpNote({ ok: false, text: "Choisissez un profil." });
    const res = createSpecific(profileId, user, pass);
    if (!res.ok) return setSpNote({ ok: false, text: res.error });
    setSpNote({ ok: true, text: `Ticket « ${res.ticket.user} » créé.` });
    setUser("");
    setPass("");
  }

  return (
    <div>
      <PageTitle>Générer des tickets</PageTitle>
      <FitWidth width={780}>
        <div className="grid grid-cols-2 items-start gap-3">
          <div className="space-y-3">
            <Card header="success" title={<><Ticket className="h-4 w-4" /> Générer des tickets</>}>
              <form onSubmit={create} className="space-y-3">
                <Alert note={note} />
                <div>
                  <label className={labelClass} htmlFor="g-profile">Profil</label>
                  <select id="g-profile" className={input} value={profileId} onChange={(e) => setProfileId(e.target.value)}>
                    {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="g-seller">Vendeur affiché sur le ticket <span className="font-normal text-[#6c757d]">(« Vendu par »)</span></label>
                  <select id="g-seller" className={input} value={seller} onChange={(e) => setSeller(e.target.value)}>
                    <option>Moi (admin)</option>
                    {INITIAL_PARTNERS.map((p) => <option key={p.id} value={p.name}>{p.name} · {p.commission}%</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="g-qty">Quantité</label>
                  <input id="g-qty" type="number" min={1} max={1000} className={input} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
                </div>
                <div>
                  <p className={labelClass}>Format des codes</p>
                  <div className="flex items-center justify-between gap-3 rounded border border-[#ced4da] p-2">
                    <p className="text-xs text-[#6c757d]">{describeFormat(settings)}</p>
                    <Link href="/console/settings" className={btnClass("o-secondary")}><Cog className="h-3.5 w-3.5" /> Configurer</Link>
                  </div>
                </div>
                <button className={`${btnClass("success", "md")} w-full`}><Zap className="h-4 w-4" /> Créer les tickets</button>
              </form>
            </Card>

            <Card outline="#17a2b8" title={<><UserPlus className="h-4 w-4" /> Créer un ticket spécifique</>}>
              <form onSubmit={createOne} className="space-y-3">
                <p className={hint}>Crée <b>un seul ticket</b> avec des identifiants choisis. Utilise le <b>profil</b> et le <b>vendeur</b> sélectionnés ci-dessus (ticket destiné à l&apos;impression). Laissez le mot de passe vide pour un code unique (voucher : utilisateur = mot de passe).</p>
                <Alert note={spNote} />
                <div>
                  <label className={labelClass} htmlFor="sp-user">Nom d&apos;utilisateur <span className="text-[#dc3545]">*</span></label>
                  <input id="sp-user" className={input} placeholder="ex. EMMA001" value={user} onChange={(e) => setUser(e.target.value)} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="sp-pass">Mot de passe <span className="font-normal text-[#6c757d]">(optionnel)</span></label>
                  <input id="sp-pass" className={input} placeholder="laisser vide = voucher" value={pass} onChange={(e) => setPass(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Btn size="md" variant="o-secondary" onClick={() => setUser(suggestUser())}><Dices className="h-4 w-4" /> Suggérer</Btn>
                  <button className={`${btnClass("info", "md")} flex-1`}><UserPlus className="h-4 w-4" /> Créer ce ticket</button>
                </div>
              </form>
            </Card>
          </div>

          <Card title={<><Eye className="h-4 w-4" /> Aperçu du dernier lot</>} tools={lastLot && <Link href="/console/print" className={btnClass("o-secondary")}><Printer className="h-3.5 w-3.5" /> Imprimer</Link>} bodyClass="max-h-[70vh] overflow-auto">
            <table className={tableClass}>
              <thead><tr><th className={th}>#</th><th className={th}>Utilisateur</th><th className={th}>Mot de passe</th></tr></thead>
              <tbody>
                {!lastLot && <tr><td colSpan={3} className="bg-[#e9ecef] py-4 text-center text-[#6c757d]">Aucun lot généré.</td></tr>}
                {lastLot?.tickets.slice(0, 100).map((t, i) => <tr key={t.id}><td className={td}>{i + 1}</td><td className={`${td} font-mono`}>{t.user}</td><td className={`${td} font-mono`}>{t.password}</td></tr>)}
              </tbody>
            </table>
          </Card>
        </div>
      </FitWidth>
    </div>
  );
}
