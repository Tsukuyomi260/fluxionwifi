"use client";

import { useState } from "react";
import { Printer, RefreshCw } from "lucide-react";
import { useConsoleStore } from "@/components/console/console-store";
import { FitWidth } from "@/components/console/fit";
import { Btn, Card, PageTitle, input, labelClass } from "@/components/console/lte";
import { useStored } from "@/components/console/ui";
import { useCurrency } from "@/hooks/use-currency";
import { DEFAULT_VOUCHER, VOUCHER_KEY, printVouchers, voucherHtml } from "@/lib/voucher";

export default function PrintPage() {
  const { profiles, tickets, lots, markPrinted } = useConsoleStore();
  const { currency } = useCurrency();
  const [voucher] = useStored(VOUCHER_KEY, DEFAULT_VOUCHER);
  const [picked, setPicked] = useState("");
  const [quantity, setQuantity] = useState("0");
  const [perLine, setPerLine] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [url, setUrl] = useState("Connectez-vous au WiFi puis saisissez le code");
  const [lot, setLot] = useState("");
  const [order, setOrder] = useState("recent");
  const [preview, setPreview] = useState<{ html: string; ids: string[] } | null>(null);
  const [message, setMessage] = useState("");

  const profileId = picked || profiles[0]?.id || "";
  const stock = tickets.filter((t) => t.profileId === profileId && t.state === "neuf");
  const lotList = lots.filter((l) => l.profileId === profileId && stock.some((t) => t.lotId === l.id));

  function build() {
    const profile = profiles.find((p) => p.id === profileId);
    let list = stock.filter((t) => !lot || t.lotId === lot);
    if (order === "recent") list = [...list].reverse();
    const limit = Number(quantity) || 0;
    if (limit > 0) list = list.slice(0, limit);
    if (!profile || !list.length) {
      setPreview(null);
      return setMessage("Aucun ticket neuf à imprimer pour ce choix.");
    }
    setMessage("");
    const settings = { ...voucher, network: name ?? voucher.network, perLine: perLine || voucher.perLine };
    const price = `${profile.price.toLocaleString("fr-FR")} ${voucher.currency || currency}`;
    setPreview({
      ids: list.map((t) => t.id),
      html: voucherHtml(list.map((t) => ({ user: t.user, password: t.password, plan: profile.name, price, seller: lots.find((l) => l.id === t.lotId)?.seller ?? "" })), settings, url),
    });
  }

  const label = `${labelClass} !text-xs`;

  return (
    <div className="space-y-3">
      <PageTitle>Impression rapide</PageTitle>
      <Card header="success" title={<><Printer className="h-4 w-4" /> Impression rapide des vouchers</>}>
        <FitWidth width={780}>
          <div className="grid grid-cols-3 gap-3">
            <label className={label}>Profil
              <select className={`${input} mt-1 font-normal`} value={profileId} onChange={(e) => { setPicked(e.target.value); setLot(""); }}>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className={label}>Quantité (0 = tout)<input type="number" min={0} className={`${input} mt-1 font-normal`} value={quantity} onChange={(e) => setQuantity(e.target.value)} /></label>
            <label className={label}>Vouchers par ligne
              <select className={`${input} mt-1 font-normal`} value={perLine || voucher.perLine} onChange={(e) => setPerLine(e.target.value)}>{["2", "3", "4", "5"].map((n) => <option key={n}>{n}</option>)}</select>
            </label>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className={label}>Nom commercial (en-tête voucher)<input className={`${input} mt-1 font-normal`} value={name ?? voucher.network} onChange={(e) => setName(e.target.value)} /></label>
            <label className={label}>URL / instruction du portail<input className={`${input} mt-1 font-normal`} value={url} onChange={(e) => setUrl(e.target.value)} /></label>
          </div>
          <div className="mt-3 grid grid-cols-[1.7fr_1fr_1.3fr] items-end gap-3">
            <label className={label}>Lot (date de création) <span className="font-normal text-[#6c757d]">— façon Mikhmon</span>
              <select className={`${input} mt-1 font-normal`} value={lot} onChange={(e) => setLot(e.target.value)}>
                <option value="">Tous les lots ({lotList.length})</option>
                {lotList.map((l) => <option key={l.id} value={l.id}>{l.createdAt.slice(0, 10)} · {stock.filter((t) => t.lotId === l.id).length} ticket(s)</option>)}
              </select>
            </label>
            <label className={label}>Ordre
              <select className={`${input} mt-1 font-normal`} value={order} onChange={(e) => setOrder(e.target.value)}><option value="recent">Plus récents d&apos;abord</option><option value="old">Plus anciens d&apos;abord</option></select>
            </label>
            <Btn variant="o-secondary" size="md" onClick={() => { setLot(""); setMessage(`${lotList.length} lot(s) chargé(s) pour ce profil.`); }}><RefreshCw className="h-4 w-4" /> Charger les lots du profil</Btn>
          </div>
          <Btn variant="success" size="md" className="mt-3" onClick={build}><Printer className="h-4 w-4" /> Générer l&apos;aperçu d&apos;impression</Btn>
          {message && <p className="mt-2 text-xs text-[#6c757d]">{message}</p>}
        </FitWidth>
      </Card>

      {preview && (
        <Card title={`Aperçu (${preview.ids.length} ticket(s))`} tools={<Btn variant="success" onClick={() => { markPrinted(preview.ids); printVouchers(preview.html); }}><Printer className="h-3.5 w-3.5" /> Imprimer</Btn>}>
          <iframe title="Aperçu d'impression" srcDoc={preview.html} className="h-[420px] w-full border border-[#dee2e6] bg-white" />
        </Card>
      )}
    </div>
  );
}
