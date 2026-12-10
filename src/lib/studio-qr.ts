// Vrai QR code des affiches du Studio.

import QRCode from "qrcode";
import type { StudioContent } from "./studio-content";

/** Adresse encodée dans le QR, ou null si elle manque ou reste incomplète. */
export function qrUrl(c: Pick<StudioContent, "qrTarget" | "link" | "phone">): string | null {
  if (c.qrTarget === "Lien perso") {
    const link = c.link.trim();
    if (!link) return null;
    return /^(https?|mailto|tel):/i.test(link) ? link : `https://${link}`;
  }
  // WhatsApp exige l'indicatif du pays : un numéro local donnerait un lien faux.
  const phone = c.phone.replace(/[^\d+]/g, "");
  const match = /^(?:\+|00)([1-9]\d{7,14})$/.exec(phone);
  return match ? `https://wa.me/${match[1]}` : null;
}

/** Tracé SVG des modules noirs dans un carré blanc de côté `box`, marge de 4 modules comprise. */
export function qrPath(value: string, x: number, y: number, box: number): string {
  const { size, data } = QRCode.create(value, { errorCorrectionLevel: "M" }).modules;
  const unit = box / (size + 8);
  const n = (v: number) => Number(v.toFixed(3));
  let d = "";
  for (let i = 0; i < data.length; i++) {
    if (!data[i]) continue;
    d += `M${n(x + unit * (4 + (i % size)))} ${n(y + unit * (4 + Math.floor(i / size)))}h${n(unit)}v${n(unit)}h${-n(unit)}z`;
  }
  return d;
}
