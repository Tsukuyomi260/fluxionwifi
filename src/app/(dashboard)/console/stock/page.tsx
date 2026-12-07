"use client";

import { useMemo, useState } from "react";
import { Boxes, Layers, Printer, Search, Trash2 } from "lucide-react";
import { useConsoleStore, type TicketState } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, inputSm, tableClass, td, th } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";
import { useCurrency } from "@/hooks/use-currency";
import { DEFAULT_VOUCHER, VOUCHER_KEY, printVouchers, voucherHtml } from "@/lib/voucher";

const STATE: Record<TicketState, { t: string; c: string }> = {
  neuf: { t: "neuf", c: "bg-[#e9ecef] text-[#212529]" },
  actif: { t: "actif", c: "bg-[#28a745] text-white" },
  epuise: { t: "épuisé", c: "bg-[#dc3545] text-white" },
};

export default function StockPage() {
  const { profiles, lots, tickets, clearLot, clearProfile, deleteTickets, markPrinted } = useConsoleStore();
  const { currency } = useCurrency();
  const [voucher] = useStored(VOUCHER_KEY, DEFAULT_VOUCHER);
  const [profileId, setProfileId] = useState(profiles[0]?.id ?? "");
  const [loadedId, setLoadedId] = useState("");
  const [lotId, setLotId] = useState("all");
  const [order, setOrder] = useState<"recent" | "old">("recent");
  const [selected, setSelected] = useState<string[]>([]);

  const profile = profiles.find((p) => p.id === loadedId);
  const profileLots = lots.filter((l) => l.profileId === loadedId);

  const rows = useMemo(() => {
    if (!loadedId) return [];
    const r = tickets.filter((t) => t.profileId === loadedId && (lotId === "all" || t.lotId === lotId));
    return order === "old" ? [...r].reverse() : r;
  }, [tickets, loadedId, lotId, order]);

  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const createdAt = (id: string) => {
    const d = lots.find((l) => l.id === id)?.createdAt;
    return d ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(2, 4)} ${d.slice(11, 16)}` : "—";
  };

  function print() {
    const list = selected.length ? rows.filter((r) => selected.includes(r.id)) : rows;
    const price = `${(profile?.price ?? 0).toLocaleString("fr-FR")} ${voucher.currency || currency}`;
    markPrinted(list.map((r) => r.id));
    printVouchers(voucherHtml(list.map((t) => ({ user: t.user, password: t.password, plan: profile?.name ?? "", price, seller: lots.find((l) => l.id === t.lotId)?.seller ?? "" })), voucher));
  }

  return (
    <div>
      <PageTitle>Stock / Utilisateurs</PageTitle>
      <Card title={<><Boxes className="h-4 w-4" /> Stock par profil</>} bodyClass="">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#dee2e6] p-2.5">
          <label className="text-[13px] font-bold">Profil :</label>
          <select aria-label="Profil" className={`${inputSm} w-44`} value={profileId} onChange={(e) => setProfileId(e.target.value)}>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <Btn variant="success" disabled={!profileId} onClick={() => { setLoadedId(profileId); setLotId("all"); setSelected([]); }}><Search className="h-3.5 w-3.5" /> Charger</Btn>
          <label className="text-[13px] font-bold">Lot :</label>
          <select aria-label="Lot" className={`${inputSm} w-40`} value={lotId} onChange={(e) => { setLotId(e.target.value); setSelected([]); }}>
            <option value="all">Tous les lots</option>
            {profileLots.map((l) => <option key={l.id} value={l.id}>{createdAt(l.id)} · {l.count}</option>)}
          </select>
          <select aria-label="Ordre" className={inputSm} value={order} onChange={(e) => setOrder(e.target.value as "recent" | "old")}>
            <option value="recent">Plus récents</option>
            <option value="old">Plus anciens</option>
          </select>
          <Btn variant="o-secondary" disabled={!rows.length} onClick={print}><Printer className="h-3.5 w-3.5" /> Imprimer</Btn>
          <Btn variant="o-warning" title="Supprimer uniquement le lot sélectionné" disabled={lotId === "all"} onClick={() => { if (confirm("Vider ce lot ?")) { clearLot(lotId); setLotId("all"); } }}><Layers className="h-3.5 w-3.5" /> Vider ce lot</Btn>
          <Btn variant="o-danger" disabled={!loadedId} onClick={() => { if (confirm("Vider tous les tickets de ce profil ?")) clearProfile(loadedId); }}><Trash2 className="h-3.5 w-3.5" /> Vider ce profil</Btn>
        </div>

        <FitWidth width={720}>
          <div className="max-h-[56vh] overflow-auto">
            <table className={tableClass}>
              <thead className="sticky top-0 bg-white">
                <tr>
                  <th className={th}><input type="checkbox" aria-label="Tout sélectionner" checked={allSelected} onChange={() => setSelected(allSelected ? [] : rows.map((r) => r.id))} /></th>
                  {["Utilisateur", "Mot de passe", "Prix", "Statut", "Imprimé", "Créé le"].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {!loadedId && <tr><td colSpan={7} className="py-6 text-center text-[#6c757d]">Choisissez un profil puis « Charger ».</td></tr>}
                {loadedId && rows.length === 0 && <tr><td colSpan={7} className="py-6 text-center text-[#6c757d]">Aucun ticket pour ce profil.</td></tr>}
                {rows.map((t) => (
                  <tr key={t.id} className="hover:bg-[#f8f9fa]">
                    <td className={td}><input type="checkbox" aria-label={`Sélectionner ${t.user}`} checked={selected.includes(t.id)} onChange={() => setSelected((s) => (s.includes(t.id) ? s.filter((x) => x !== t.id) : [...s, t.id]))} /></td>
                    <td className={`${td} font-mono font-bold`}>{t.user}</td>
                    <td className={`${td} font-mono`}>{t.password}</td>
                    <td className={td}>{profile ? `${profile.price.toLocaleString("fr-FR")} ${currency}` : "—"}</td>
                    <td className={td}><span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${STATE[t.state].c}`}>{STATE[t.state].t}</span></td>
                    <td className={td}>{t.printed ? "oui" : "non"}</td>
                    <td className={td}>{createdAt(t.lotId)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FitWidth>

        <div className="flex justify-end border-t border-[#dee2e6] p-2.5">
          <Btn variant="o-danger" disabled={!selected.length} onClick={() => { if (confirm(`Supprimer ${selected.length} ticket(s) ?`)) { deleteTickets(selected); setSelected([]); } }}><Trash2 className="h-3.5 w-3.5" /> Supprimer la sélection</Btn>
        </div>
      </Card>
    </div>
  );
}
