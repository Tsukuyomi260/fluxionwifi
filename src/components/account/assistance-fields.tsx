"use client";

// Champs complémentaires du ticket d'assistance (installation, livraison, accès).

export type Extra = Record<string, string>;

interface Props {
  extra: Extra;
  set: (key: string, value: string) => void;
}

const control = "w-full rounded-xl border border-[#334155] bg-[#0F172A] px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none";
const box = "mt-5 rounded-xl border border-[#334155] bg-[#1E293B] p-4";

function Text({ extra, set, name, label, placeholder, type = "text" }: Props & { name: string; label: string; placeholder?: string; type?: string }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <input type={type} value={extra[name] ?? ""} onChange={(e) => set(name, e.target.value)} placeholder={placeholder} className={`${control} mt-1`} />
    </label>
  );
}

function Choice({ extra, set, name, label, options }: Props & { name: string; label: string; options: string[] }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <select value={extra[name] ?? options[0]} onChange={(e) => set(name, e.target.value)} className={`${control} mt-1`}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

export function InstallationFields(p: Props) {
  return (
    <div className={box}>
      <p className="mb-3 text-sm font-bold text-white">Votre installation</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Text {...p} name="siteAddress" label="Adresse du site" placeholder="Quartier, rue, ville" />
        <Text {...p} name="siteLandmark" label="Point de repère" placeholder="Ex. derrière la pharmacie, portail bleu" />
        <Choice {...p} name="mount" label="Où poser l'équipement ?" options={["Sur le toit", "Sur un pylône", "Sur un mât", "En façade", "Au sol / en intérieur", "Je ne sais pas encore"]} />
        <Choice {...p} name="hardware" label="Le matériel" options={["Je l'ai déjà", "À fournir par FLUXIONWIFI"]} />
        <Text {...p} name="date" label="Date souhaitée" type="date" />
        <Choice {...p} name="slot" label="Créneau" options={["Le matin", "L'après-midi", "Peu importe"]} />
        <Text {...p} name="contactName" label="Contact sur place (facultatif)" placeholder="Nom" />
        <Text {...p} name="contactPhone" label="Son téléphone" type="tel" placeholder="+243 …" />
      </div>
    </div>
  );
}

export function OrderFields({ delivery, ...p }: Props & { delivery: "retrait" | "livraison" }) {
  return (
    <div className="mt-3 space-y-3">
      {delivery === "livraison" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Text {...p} name="shipAddress" label="Adresse de livraison" placeholder="Quartier, rue, ville" />
          <Text {...p} name="shipLandmark" label="Point de repère" placeholder="Ex. face à l'école, maison jaune" />
        </div>
      )}
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={p.extra.withInstall === "oui"} onChange={(e) => p.set("withInstall", e.target.checked ? "oui" : "")} className="h-3.5 w-3.5 accent-amber-500" />
        Je souhaite aussi l&apos;installation de ce matériel
      </label>
      <Text {...p} name="orderNote" label="Une précision ? (facultatif)" placeholder="Ex. je passe récupérer samedi matin" />
    </div>
  );
}

export function RemoteAccessFields(p: Props) {
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <Text {...p} name="ultraviewer" label="ID UltraViewer" placeholder="123 456 789" />
      <Text {...p} name="anydesk" label="ID AnyDesk" placeholder="987 654 321" />
      <Text {...p} name="accountId" label="Votre identifiant FLUXIONWIFI" placeholder="Votre identifiant" />
      <Text {...p} name="otherRemote" label="Autre logiciel de prise en main" placeholder="TeamViewer, Chrome Remote Desktop…" />
    </div>
  );
}
