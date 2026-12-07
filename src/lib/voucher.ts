// Réglages et impression des tickets (vouchers).

export interface VoucherSettings {
  network: string;
  instruction: number;
  status: string;
  custom: string;
  num: boolean;
  plan: boolean;
  help: boolean;
  seller: boolean;
  currency: string; // vide = devise du compte
  perLine: string;
}

export const VOUCHER_KEY = "fluxion-voucher-v2";

export const DEFAULT_VOUCHER: VoucherSettings = {
  network: "FLUXIONWIFI", instruction: 0, status: "", custom: "", num: true, plan: true, help: true, seller: true, currency: "", perLine: "3",
};

export const INSTRUCTIONS = [
  "Suivi : 2.2.2.2 (adresse universelle, courte)",
  "Suivi (courte, recommandée)",
  "Temps restant : tapez 2.2.2.2 (version longue)",
  "Temps restant (version longue)",
  "Suivre sa connexion",
  "Question courte",
  "Connexion + déconnexion",
  "Classique (sans la page de statut)",
  "Texte personnalisé…",
];

export function instructionText(v: VoucherSettings): string {
  const page = `${v.status || "192.168.88.1"}/status`;
  return [
    "Suivi : 2.2.2.2",
    `Suivi : ${page}`,
    "Temps restant : tapez 2.2.2.2 dans votre navigateur",
    `Temps restant : tapez ${page} dans votre navigateur`,
    `Suivre sa connexion : ${page}`,
    `Combien reste-t-il ? ${page}`,
    `Connexion et déconnexion : ${page}`,
    "Connectez-vous au WiFi puis saisissez le code",
    v.custom || "Votre texte",
  ][v.instruction] ?? "";
}

export interface PrintItem { user: string; password: string; plan: string; price: string; seller: string }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

export function voucherHtml(items: PrintItem[], v: VoucherSettings, footer = instructionText(v)): string {
  const cards = items.map((t, i) => `<div class="t">
<div class="h">${esc(v.network)}${v.num ? `<span>N° ${i + 1}</span>` : ""}</div>
${t.user === t.password ? `<div class="c">${esc(t.user)}</div>` : `<div class="c">${esc(t.user)}</div><div class="p">Mot de passe : <b>${esc(t.password)}</b></div>`}
${v.plan ? `<div class="f">${esc(t.plan)} · ${esc(t.price)}</div>` : ""}
${v.help ? `<div class="i">${esc(footer)}</div>` : ""}
${v.seller && t.seller ? `<div class="i">Vendu par ${esc(t.seller)}</div>` : ""}
</div>`).join("");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Tickets ${esc(v.network)}</title><style>
body{font-family:Arial,sans-serif;margin:6mm;color:#000}
.g{display:grid;grid-template-columns:repeat(${Number(v.perLine) || 3},1fr);gap:3mm}
.t{border:1px dashed #000;padding:2mm;text-align:center;break-inside:avoid}
.h{display:flex;justify-content:space-between;gap:2mm;font-size:10px;font-weight:bold;border-bottom:1px solid #000;padding-bottom:1mm}
.c{font:bold 18px monospace;margin-top:2mm}.p,.f{font-size:11px;margin-top:1mm}.i{font-size:9px;margin-top:1mm}
</style></head><body><div class="g">${cards}</div></body></html>`;
}

/** Imprime les tickets seuls, sans le reste de la page. */
export function printVouchers(html: string) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 60_000);
  };
  frame.srcdoc = html;
  document.body.appendChild(frame);
}
