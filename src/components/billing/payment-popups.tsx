"use client";

// Paiements : retrouver un paiement, reçu et déblocage d'espaces.

import { AGGREGATORS, DEFAULT_AGGREGATOR } from "@/lib/payments";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Code, CopyButton, Popup, popField, popGhost, popLabel, popPrimary } from "@/components/ui/popup";
import { useCurrency } from "@/hooks/use-currency";
import { SUPPORT_WHATSAPP } from "@/lib/support";

const METHODS = {
  "Code de récupération": { help: "Le code noté avant de payer", placeholder: "ex. K7QM" },
  "Numéro payeur": { help: "Le numéro Mobile Money débité", placeholder: "+243 …" },
  "Référence": { help: "L'identifiant reçu par SMS", placeholder: "Ex. 1234567 ou ABCD1234" },
};
type Method = keyof typeof METHODS;

export function RecoverPayment({ onClose }: { onClose: () => void }) {
  const [method, setMethod] = useState<Method>("Code de récupération");
  const [value, setValue] = useState("");
  const [aggregator, setAggregator] = useState(DEFAULT_AGGREGATOR);

  function check(e: React.FormEvent) {
    e.preventDefault();
    const text = `Paiement non activé. ${method} : ${value.trim()} (${aggregator}).`;
    window.open(`${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Popup title="Retrouver un paiement" onClose={onClose}>
      <p className="text-xs text-slate-400">Vous avez payé mais le service n&apos;est pas activé ? La vérification passe par le support tant que le serveur n&apos;est pas branché.</p>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(METHODS) as Method[]).map((m) => <button key={m} type="button" onClick={() => { setMethod(m); setValue(""); }} className={method === m ? popPrimary : popGhost}>{m}</button>)}
      </div>
      <form onSubmit={check} className="space-y-3">
        <label className={popLabel}>{method}
          <input required value={value} onChange={(e) => setValue(e.target.value)} placeholder={METHODS[method].placeholder} className={`${popField} mt-1 font-normal`} />
          <span className="mt-1 block font-normal text-slate-400">{METHODS[method].help}</span>
        </label>
        <label className={popLabel}>Agrégateur utilisé
          <select value={aggregator} onChange={(e) => setAggregator(e.target.value)} className={`${popField} mt-1 font-normal`}>{AGGREGATORS.map((a) => <option key={a.name}>{a.name}</option>)}</select>
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={popGhost}>Fermer</button>
          <button type="submit" className={popPrimary}>Vérifier</button>
        </div>
      </form>
    </Popup>
  );
}

export function ReceiptPopup({ lines, onClose }: { lines: [string, string][]; onClose: () => void }) {
  const text = lines.map(([k, v]) => `${k} : ${v}`).join("\n");
  return (
    <Popup title="Reçu" onClose={onClose}>
      <Code>{text}</Code>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className={popGhost}>Fermer</button>
        <CopyButton text={text} />
      </div>
    </Popup>
  );
}

function Stepper({ label, value, onChange, unit = "" }: { label: string; value: number; onChange: (n: number) => void; unit?: string }) {
  const set = (n: number) => onChange(Math.min(100, Math.max(1, n || 1)));
  return (
    <div className="flex items-center gap-2">
      <span className="mr-auto text-sm">{label}</span>
      <button type="button" aria-label="Moins" onClick={() => set(value - 1)} className={popGhost}><Minus className="h-3.5 w-3.5" /></button>
      <input type="number" aria-label={label} value={value} onChange={(e) => set(Number(e.target.value))} className={`${popField} !w-20 text-center`} />
      <button type="button" aria-label="Plus" onClick={() => set(value + 1)} className={popGhost}><Plus className="h-3.5 w-3.5" /></button>
      {unit && <span className="text-xs text-slate-400">{unit}</span>}
    </div>
  );
}

export function UnlockSpaces({ unitPrice, onClose }: { unitPrice: number; onClose: () => void }) {
  const { format } = useCurrency();
  const [duration, setDuration] = useState<"Mensuel" | "Annuel" | "Sur mesure">("Mensuel");
  const [custom, setCustom] = useState(3);
  const [spaces, setSpaces] = useState(1);
  const [method, setMethod] = useState("Mobile Money");
  const [note, setNote] = useState("");
  const [recover, setRecover] = useState(false);
  const months = duration === "Mensuel" ? 1 : duration === "Annuel" ? 12 : custom;

  return (
    <Popup title="Débloquer des espaces" onClose={onClose}>
      <p className="text-xs text-slate-400">Choisissez un pack.</p>
      <div className="flex gap-1.5">
        {(["Mensuel", "Annuel", "Sur mesure"] as const).map((d) => <button key={d} type="button" onClick={() => setDuration(d)} className={duration === d ? popPrimary : popGhost}>{d}</button>)}
      </div>
      {duration === "Sur mesure" && <Stepper label="Durée" value={custom} onChange={setCustom} unit="mois" />}
      <Stepper label="Combien d'espaces ?" value={spaces} onChange={setSpaces} />
      <p className="flex justify-between text-sm"><span>Total</span><b className="text-lg text-emerald-300">{format(unitPrice * spaces * months)}</b></p>
      <div className="flex gap-1.5">
        {["Solde", "Mobile Money"].map((m) => <button key={m} type="button" onClick={() => setMethod(m)} className={method === m ? popPrimary : popGhost}>{m}</button>)}
      </div>
      <button type="button" onClick={() => setNote(`Le paiement par ${method} sera actif avec Mobile Money.`)} className={`${popPrimary} w-full`}>Payer</button>
      {note && <p role="status" className="text-xs text-amber-300">{note}</p>}
      <button type="button" onClick={() => setRecover(true)} className="text-xs text-sky-300 underline">Payé mais pas activé ?</button>
      {recover && <RecoverPayment onClose={() => setRecover(false)} />}
    </Popup>
  );
}
