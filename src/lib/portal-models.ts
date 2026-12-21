// Modèles de portail captif : le générateur produit un vrai login.html MikroTik (variables $(…) du hotspot)
// et la même page, sans variables, pour l'aperçu téléphone.

import type { Plan } from "@/lib/captive-data";
import { planDetail } from "@/lib/captive-data";

export const SITE_URL = "https://www.fluxionwifi.com";

export interface PortalModel { id: string; name: string; desc: string; swatch: string }

export const PORTAL_CATALOG: PortalModel[] = [
  { id: "classique", name: "Classique FLUXIONWIFI", desc: "Fond orange, onglets Ticket / Compte, forfaits en vignettes.", swatch: "linear-gradient(135deg,#f97316,#c2410c)" },
  { id: "boutique", name: "Boutique sombre (modèle 19)", desc: "Cartes sombres façon fenêtres, interrupteur Voucher / Membre, tarifs, services et barre de navigation.", swatch: "linear-gradient(135deg,#0066cc,#003366)" },
  { id: "application", name: "Application claire (modèle 22)", desc: "Carte blanche arrondie, bandeau d'accueil, grille de menu et forfaits.", swatch: "linear-gradient(135deg,#3b5fff,#7c93ff)" },
  { id: "voucher-bleu", name: "Voucher bleu", desc: "Boîte bleue centrée : Voucher, Membre, QR code et tableau des forfaits.", swatch: "#3b5998" },
  { id: "voucher-degrade", name: "Voucher dégradé", desc: "Fond dégradé menthe-bleu, carte blanche et boutons dégradés.", swatch: "linear-gradient(90deg,#a6ffcb,#12d8fa,#1fa2ff)" },
  { id: "entreprise", name: "Entreprise (bandeau)", desc: "Barre de navigation, bandeau d'annonce et panneau de connexion.", swatch: "linear-gradient(135deg,#006eb5,#134170)" },
  { id: "onglets", name: "Onglets sobres", desc: "Entête texturé, onglets Voucher / Membre et tarifs en tableau.", swatch: "#008cca" },
];

export const PORTAL_MODELS = PORTAL_CATALOG.map((m) => m.name);
export const modelByName = (name: string) => PORTAL_CATALOG.find((m) => m.name === name) ?? PORTAL_CATALOG[0];

export interface PortalOptions { site: string; plans: Plan[]; phone?: string; message?: string; aggregator?: string; preview?: boolean }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const fc = (n: number) => `${n.toLocaleString("fr-FR")} FC`;
const pay = (p: Plan) => `${SITE_URL}/pay/VOTRE-IDENTIFIANT?plan=${encodeURIComponent(p.id)}`;

const BASE_CSS = "*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;font-size:14px}input,button{font:inherit}a{text-decoration:none}.fx-err{background:#dc2626;color:#fff;border-radius:8px;padding:8px 10px;margin:0 0 10px;font-size:13px}.fx-in{width:100%;display:block}.fx-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.fx-tabs button,.fx-tabs a{cursor:pointer;text-align:center}";

const JS = `var u=document.login.username,p=document.login.password;function tab(m){document.getElementById('bv').className=m?'':'on';document.getElementById('bm').className=m?'on':''}function voucher(){u.placeholder='Code du ticket';p.type='hidden';u.onkeyup=function(){p.value=u.value};tab(0);u.focus()}function member(){u.placeholder="Nom d'utilisateur";p.type='password';u.onkeyup=null;tab(1);u.focus()}voucher();`;

function chap(preview: boolean) {
  if (preview) return "";
  return `$(if chap-id)
<form name="sendin" action="$(link-login-only)" method="post"><input type="hidden" name="username"><input type="hidden" name="password"><input type="hidden" name="dst" value="$(link-orig)"><input type="hidden" name="popup" value="true"></form>
<script src="md5.js"></script>
<script>function doLogin(){document.sendin.username.value=document.login.username.value;document.sendin.password.value=hexMD5('$(chap-id)'+document.login.password.value+'$(chap-challenge)');document.sendin.submit();return false}</script>
$(endif)`;
}

function loginForm(o: PortalOptions, button = "Se connecter", withQr = true) {
  const action = o.preview ? `action="#" onsubmit="return false"` : `action="$(link-login-only)" method="post" $(if chap-id) onsubmit="return doLogin()" $(endif)`;
  const hidden = o.preview ? "" : `<input type="hidden" name="dst" value="$(link-orig)"><input type="hidden" name="popup" value="true">`;
  const error = o.preview ? "" : `$(if error)<div class="fx-err">$(error)</div>$(endif)`;
  const trial = o.preview ? "" : `$(if trial == 'yes')<p class="fx-trial"><a href="$(link-login-only)?dst=$(link-orig-esc)&amp;username=T-$(mac-esc)">Essai gratuit</a></p>$(endif)`;
  return `<div class="fx-tabs"><button type="button" id="bv" class="on" onclick="voucher()">Voucher</button><button type="button" id="bm" onclick="member()">Membre</button>${withQr ? `<a href="${SITE_URL}/scan" target="_blank" rel="noopener">QR code</a>` : ""}</div>
${error}<form autocomplete="off" name="login" ${action}>${hidden}<input class="fx-in" name="username" type="text" value="${o.preview ? "" : "$(username)"}"><input class="fx-in" name="password" type="hidden" placeholder="Mot de passe"><button class="fx-btn" type="submit">${button}</button></form>${trial}`;
}

const planCards = (o: PortalOptions) =>
  `<div class="fx-plans">${o.plans.filter((p) => p.shown).map((p) => `<div class="fx-plan"><b>${esc(p.name)}</b><span>${esc(planDetail(p))}</span><strong>${fc(p.price)}</strong><a class="fx-buy" href="${pay(p)}" target="_blank" rel="noopener">Acheter</a></div>`).join("")}</div>`;

const planTable = (o: PortalOptions) =>
  `<table class="fx-table"><tr><th>Forfait</th><th>Durée</th><th>Prix</th></tr>${o.plans.filter((p) => p.shown).map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(planDetail(p))}</td><td><a href="${pay(p)}" target="_blank" rel="noopener">${fc(p.price)}</a></td></tr>`).join("")}</table>`;

const contact = (o: PortalOptions) => (o.phone || o.message ? `<p class="fx-contact">${o.phone ? `Paiement et assistance : ${esc(o.phone)}` : ""}${o.phone && o.message ? "<br>" : ""}${o.message ? esc(o.message) : ""}</p>` : "");

type Layout = (o: PortalOptions) => { css: string; body: string };

const LAYOUTS: Record<string, Layout> = {
  classique: (o) => ({
    css: "body{background:linear-gradient(#f97316,#c2410c);min-height:100vh;padding:20px 14px}.w{max-width:400px;margin:auto}h1{color:#fff;text-align:center;font-size:22px;margin:6px 0 14px}.card{background:#fff;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 8px 24px rgba(0,0,0,.18)}.fx-tabs{background:#f1f5f9;padding:4px;border-radius:10px;margin-bottom:12px}.fx-tabs button,.fx-tabs a{border:0;background:none;padding:9px 4px;border-radius:8px;font-weight:700;color:#475569}.fx-tabs .on{background:#f97316;color:#fff}.fx-in{border:1px solid #cbd5e1;border-radius:10px;padding:11px;margin-bottom:10px}.fx-btn{width:100%;border:0;border-radius:10px;background:#f97316;color:#fff;font-weight:700;padding:12px}.fx-plans{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.fx-plan{border:1px solid #e2e8f0;border-radius:12px;padding:10px;text-align:center;display:flex;flex-direction:column;gap:3px}.fx-plan span{font-size:12px;color:#64748b}.fx-plan strong{color:#c2410c}.fx-buy{background:#fff7ed;color:#c2410c;border-radius:8px;padding:6px;font-weight:700;margin-top:4px}h2{font-size:15px;margin:0 0 10px;text-align:center}.fx-contact{color:#fff;text-align:center;font-size:12px}",
    body: `<div class="w"><h1>${esc(o.site)}</h1><div class="card">${loginForm(o)}</div><div class="card"><h2>Acheter un forfait par Mobile Money</h2>${planCards(o)}</div>${contact(o)}</div>`,
  }),

  boutique: (o) => ({
    css: "body{background:linear-gradient(135deg,#0066cc,#003366);min-height:100vh;padding:18px 14px 90px;color:#fff}.w{max-width:420px;margin:auto}.mac{background:rgba(34,38,49,.84);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:16px 18px 18px;margin-bottom:14px;box-shadow:0 12px 40px rgba(0,0,0,.25)}.dots{display:flex;gap:6px;margin-bottom:12px}.dots i{width:11px;height:11px;border-radius:50%;background:#ff5f56}.dots i:nth-child(2){background:#ffbd2e}.dots i:nth-child(3){background:#27c93f}h1{font-size:20px;text-align:center;margin:4px 0}.sub{text-align:center;color:#cbd5e1;font-size:13px;margin:0 0 14px}.fx-tabs{background:rgba(255,255,255,.08);border-radius:999px;padding:3px;margin-bottom:12px}.fx-tabs button,.fx-tabs a{border:0;background:none;color:#cbd5e1;padding:8px 4px;border-radius:999px;font-weight:600}.fx-tabs .on{background:#1d6bf3;color:#fff}.fx-in{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:10px;padding:11px;margin-bottom:10px}.fx-in::placeholder{color:#94a3b8}.fx-btn{width:100%;border:0;border-radius:10px;background:#1d6bf3;color:#fff;font-weight:700;padding:12px}.tk{display:block;text-align:center;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:10px;padding:10px;margin-top:10px}.fx-plans{display:grid;gap:10px}.fx-plan{background:rgba(255,255,255,.07);border-radius:12px;padding:12px;display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center}.fx-plan span{color:#94a3b8;font-size:12px}.fx-plan strong{grid-column:2;grid-row:1;font-size:17px}.fx-buy{grid-column:2;grid-row:2;background:#1d6bf3;color:#fff;border-radius:8px;padding:6px 14px;text-align:center;font-weight:700}h2{font-size:16px;margin:0 0 12px;text-align:center}.sv{display:grid;gap:8px}.sv div{background:rgba(255,255,255,.07);border-radius:10px;padding:10px}.sv small{display:block;color:#94a3b8}.dock{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:4px;background:rgba(34,38,49,.92);border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:6px}.dock a{color:#fff;padding:8px 14px;border-radius:10px;font-size:13px;font-weight:600}.dock a:first-child{background:#1d6bf3}.fx-contact{text-align:center;font-size:12px;color:#cbd5e1}",
    body: `<div class="w"><div class="mac" id="top"><div class="dots"><i></i><i></i><i></i></div><h1>Bienvenue sur ${esc(o.site)}</h1><p class="sub">Entrez votre ticket pour continuer</p>${loginForm(o, "Connexion", false)}<a class="tk" href="${SITE_URL}/ticket" target="_blank" rel="noopener">Récupérer un ticket</a></div>
<div class="mac" id="tarifs"><div class="dots"><i></i><i></i><i></i></div><h2>Nos tarifs WiFi</h2>${planCards(o)}</div>
<div class="mac" id="services"><div class="dots"><i></i><i></i><i></i></div><h2>Nos services</h2><div class="sv"><div>Connexion haut débit<small>Rapide et stable partout sur le site.</small></div><div>Assistance<small>Une équipe pour vous aider à tout moment.</small></div><div>Paiement mobile<small>Achetez vos accès par Mobile Money.</small></div></div></div>${contact(o)}</div>
<nav class="dock"><a href="#top">Ticket</a><a href="#tarifs">Tarifs</a><a href="#services">Services</a></nav>`,
  }),

  application: (o) => ({
    css: "body{background:#f1f4fa;min-height:100vh;padding:18px 12px;color:#1e2235}.w{max-width:360px;margin:auto;background:#fff;border-radius:22px;padding:20px 16px;box-shadow:0 6px 28px rgba(59,95,255,.14)}.loc small{color:#8a8fa8;display:block}.loc b{font-size:17px}.ban{margin:14px 0;border-radius:16px;padding:20px 16px;background:linear-gradient(135deg,#3b5fff,#7c93ff);color:#fff;font-weight:700;font-size:17px}.ban small{display:block;font-weight:400;opacity:.85;margin-top:4px}.fx-tabs{background:#f1f4fa;border-radius:12px;padding:4px;margin-bottom:12px}.fx-tabs button,.fx-tabs a{border:0;background:none;padding:9px 4px;border-radius:9px;font-weight:600;color:#6b7194}.fx-tabs .on{background:#fff;color:#3b5fff;box-shadow:0 1px 6px rgba(59,95,255,.2)}.fx-in{background:#f1f4fa;border:0;border-radius:12px;padding:13px;margin-bottom:10px}.fx-btn{width:100%;border:0;border-radius:12px;background:#3b5fff;color:#fff;font-weight:700;padding:13px}.menu{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:18px 0}.menu a{background:#eef1ff;color:#3b5fff;border-radius:14px;padding:12px 2px;text-align:center;font-size:11px;font-weight:700}h2{font-size:16px;margin:16px 0 10px}.fx-plans{display:grid;gap:8px}.fx-plan{border:1px solid #e6e9f5;border-radius:14px;padding:12px;display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center}.fx-plan span{color:#8a8fa8;font-size:12px}.fx-plan strong{grid-column:2;grid-row:1;color:#3b5fff}.fx-buy{grid-column:2;grid-row:2;background:#3b5fff;color:#fff;border-radius:9px;padding:5px 12px;font-weight:700;text-align:center}.fx-contact{background:#3b5fff;color:#fff;border-radius:16px;padding:14px;text-align:center;font-size:13px}",
    body: `<div class="w"><div class="loc"><small>Bienvenue</small><b>${esc(o.site)}</b></div><div class="ban">Wi-Fi rapide et sécurisé<small>Connectez-vous avec votre ticket</small></div>${loginForm(o, "Se connecter", false)}<div class="menu"><a href="#tarifs">Tarifs</a><a href="${SITE_URL}/scan" target="_blank" rel="noopener">Scan QR</a><a href="#tarifs">Annonce</a><a href="${SITE_URL}/ticket" target="_blank" rel="noopener">Ticket</a></div><h2 id="tarifs">Nos forfaits</h2>${planCards(o)}<br>${contact(o)}</div>`,
  }),

  "voucher-bleu": (o) => ({
    css: "body{background:#f3f4f6;min-height:100vh;padding:18px 12px}.main{background:#3b5998;color:#f2f2f2;max-width:330px;margin:6% auto 14px;border-radius:6px;padding:12px;text-align:center}.brand{font-size:26px;margin:8px 0 14px;padding-bottom:6px;border-bottom:2px solid #fff;font-weight:700}.fx-tabs{margin-bottom:12px;gap:6px}.fx-tabs button,.fx-tabs a{background:#d9d9d9;color:#3b5998;border:0;border-radius:4px;padding:8px 2px;font-weight:700;font-size:12px}.fx-tabs .on{background:#fff}.fx-in{border:0;border-radius:3px;height:36px;padding:0 8px;text-align:center;margin-bottom:8px}.fx-btn{width:100%;height:40px;border:0;border-radius:3px;background:linear-gradient(#d9d9d9,#e6e6e6,#d9d9d9);color:#595959;font-weight:700}.fx-table{width:100%;border-collapse:collapse;margin-top:16px}.fx-table th,.fx-table td{border-bottom:1px solid rgba(255,255,255,.25);padding:7px 3px;text-align:center;font-size:13px}.fx-table a{color:#fff;font-weight:700;text-decoration:underline}.fx-contact{color:#fff;font-size:12px}.foot{text-align:center;color:#374151;font-size:12px}",
    body: `<div class="main"><div class="brand">${esc(o.site)}</div>${loginForm(o)}<p style="font-weight:700;margin:16px 0 0">Forfaits Internet</p>${planTable(o)}${contact(o)}</div><p class="foot">Copyright &copy; ${esc(o.site)}</p>`,
  }),

  "voucher-degrade": (o) => ({
    css: "body{background:linear-gradient(to right,#a6ffcb,#12d8fa,#1fa2ff);min-height:100vh;padding:18px 12px}.main{background:#fff;max-width:340px;margin:5% auto 14px;border-radius:14px;padding:16px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.12)}.brand{font-size:24px;font-weight:800;color:#0b8fb8;margin:4px 0 12px}.fx-tabs{margin-bottom:12px;gap:6px}.fx-tabs button,.fx-tabs a{border:0;border-radius:8px;background:#e8f7fb;color:#0b8fb8;padding:8px 2px;font-weight:700;font-size:12px}.fx-tabs .on{background:linear-gradient(to right,#92fe9d,#00c9ff);color:#fff}.fx-in{border:1px solid #cfe9f1;border-radius:8px;height:40px;padding:0 10px;text-align:center;margin-bottom:8px}.fx-btn{width:100%;height:42px;border:0;border-radius:8px;background:linear-gradient(to right,#92fe9d,#00c9ff);color:#fff;font-weight:800}.fx-table{width:100%;border-collapse:collapse;margin-top:14px}.fx-table th{background:#e8f7fb;color:#0b8fb8}.fx-table th,.fx-table td{padding:7px 4px;border-bottom:1px solid #e5eef2;font-size:13px}.fx-table a{color:#0b8fb8;font-weight:700}.fx-contact{font-size:12px;color:#475569}.foot{text-align:center;font-size:12px;color:#0b4a62}",
    body: `<div class="main"><div class="brand">${esc(o.site)}</div>${loginForm(o)}<p style="font-weight:700;margin:16px 0 0">Forfaits Internet</p>${planTable(o)}${contact(o)}</div><p class="foot">Copyright &copy; ${esc(o.site)}</p>`,
  }),

  entreprise: (o) => ({
    css: "body{background:#006eb5;color:#fff;min-height:100vh}.nav{background:#134170;padding:10px 14px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}.nav b{font-size:17px;margin-right:auto}.nav a{color:#cfe6f7;font-size:13px}.wrap{max-width:900px;margin:auto;padding:16px 14px;display:grid;gap:16px;grid-template-columns:1fr}@media(min-width:760px){.wrap{grid-template-columns:1.4fr 1fr}}h1{font-size:24px;margin:6px 0}.lead{font-style:italic;opacity:.85;margin:0 0 12px}.ban{border-radius:8px;background:linear-gradient(135deg,#0a4a7a,#1d8fe0);padding:34px 18px;font-weight:700;font-size:18px}.panel{background:#fff;color:#14487a;border-radius:8px;padding:14px;align-self:start}.panel h3{margin:0 0 10px;font-size:16px}.fx-tabs{gap:5px;margin-bottom:12px}.fx-tabs button,.fx-tabs a{border:0;border-radius:4px;background:#e6f0f8;color:#14487a;padding:8px 2px;font-weight:700;font-size:12px}.fx-tabs .on{background:#006eb5;color:#fff}.fx-in{border:1px solid #b6cfe2;border-radius:4px;height:40px;padding:0 10px;margin-bottom:8px}.fx-btn{width:100%;height:42px;border:0;border-radius:4px;background:#006eb5;color:#fff;font-weight:700}.fx-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;grid-column:1/-1}.fx-plan{background:#134170;border-radius:8px;padding:12px;text-align:center;display:flex;flex-direction:column;gap:3px}.fx-plan span{font-size:12px;opacity:.75}.fx-buy{background:#fff;color:#006eb5;border-radius:4px;padding:6px;font-weight:700;margin-top:4px}.fx-contact{grid-column:1/-1;text-align:center;font-size:12px}",
    body: `<div class="nav"><b>${esc(o.site)}</b><a href="#f">Forfaits Internet</a><a href="#f">Nos services</a><a href="#f">Contact</a></div><div class="wrap"><div><h1>Bienvenue sur ${esc(o.site)}</h1><p class="lead">Surfez avec du haut débit</p><div class="ban">Connexion rapide, partout sur le site</div></div><div class="panel"><h3>Connexion</h3>${loginForm(o, "Se connecter", false)}</div><h2 id="f" style="grid-column:1/-1;margin:4px 0 0;font-size:17px">Forfaits Internet</h2>${planCards(o)}${contact(o)}</div>`,
  }),

  onglets: (o) => ({
    css: "body{background:#3d4241;min-height:100vh;padding:0 0 20px}.head{background:#008cca;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 6px,transparent 6px 12px);color:#fff;text-align:center;padding:22px 12px;font-size:22px;font-weight:700}.box{background:#fff;max-width:340px;margin:16px auto;border-radius:6px;padding:14px;text-align:center}.fx-tabs{gap:0;margin-bottom:14px;border:1px solid #008cca;border-radius:6px;overflow:hidden}.fx-tabs button,.fx-tabs a{border:0;background:#fff;color:#008cca;padding:9px 2px;font-weight:700}.fx-tabs .on{background:#008cca;color:#fff}.fx-in{border:1px solid #ccd;border-radius:4px;height:42px;padding:0 10px;text-align:center;margin-bottom:8px}.fx-btn{width:100%;height:42px;border:0;border-radius:4px;background:#008cca;color:#fff;font-weight:700}.fx-table{width:100%;border-collapse:collapse;margin-top:6px}.fx-table th{background:#008cca;color:#fff}.fx-table th,.fx-table td{padding:7px 4px;border-bottom:1px solid #e5e7eb;font-size:13px}.fx-table a{color:#008cca;font-weight:700}.fx-contact{color:#555;font-size:12px}",
    body: `<div class="head">${esc(o.site)}</div><div class="box">${loginForm(o)}</div><div class="box"><b>Nos forfaits</b>${planTable(o)}${contact(o)}</div>`,
  }),
};

/** Page de connexion complète du modèle choisi. */
export function portalHtml(modelName: string, o: PortalOptions): string {
  const m = modelByName(modelName);
  const { css, body } = LAYOUTS[m.id](o);
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.site)} - Connexion</title>
<style>${BASE_CSS}${css}</style></head>
<body${o.aggregator ? ` data-agregateur="${esc(o.aggregator.toLowerCase())}"` : ""}>
${chap(!!o.preview)}
${body}
<script>${JS}</script>
</body></html>`;
}

/** Fichiers à copier avec login.html dans le dossier du hotspot. */
export const ALOGIN_HTML = `<html><head><title>Connexion en cours…</title><meta http-equiv="refresh" content="0; url=$(link-redirect)"></head><body>$(if popup == 'true')<script>if(window.opener){window.close()}</script>$(endif)</body></html>`;
