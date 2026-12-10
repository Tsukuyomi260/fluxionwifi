// Pièces communes aux affiches : textes, prix, cartes de tarifs, pied avec QR code.

import type { ReactNode } from "react";
import type { Part } from "@/lib/studio-content";
import { qrPath } from "@/lib/studio-qr";

export const W = 270;
export const H = 480;
export const BLACK = "Arial Black, Impact, sans-serif";
export const COND = "Impact, Haettenschweiler, 'Arial Narrow', sans-serif";
export const SERIF = "Georgia, 'Times New Roman', serif";
export const MONO = "'Courier New', monospace";
export const HAND = "'Segoe Print', 'Comic Sans MS', cursive";
export const SANS = "Arial, Helvetica, sans-serif";

export interface Ctx {
  uid: string;
  bg: string;
  c2: string;
  acc: string;
  brand: string;
  price: string;
  headline: string;
  brief: string;
  tariffs: { label: string; price: number }[];
  showCards: boolean;
  qr: string | null;
  caption: string;
  foot: string[];
  badge: string;
  mention: string;
  extras: string[];
  logo: string;
  picture: string;
  framed: boolean;
  has: (p: Part) => boolean;
  rnd: () => number;
}

export const fmt = (n: number | string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Générateur pseudo-aléatoire stable : le même style donne toujours le même dessin. */
export function seeded(seed: number) {
  let s = seed * 2654435761 + 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export function lum(hex: string) {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Texte lisible sur une couleur donnée. */
export const ink = (hex: string) => (lum(hex) > 0.6 ? "#111827" : "#ffffff");

export function wrap(value: string, max: number, lines: number): string[] {
  const out: string[] = [];
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.slice(0, lines);
}

/** Taille de police qui fait tenir `text` dans `width`. */
export const fit = (text: string, width: number, max: number, k = 0.6) => Math.max(6, Math.min(max, width / (Math.max(text.length, 1) * k)));

interface TxtProps {
  x: number;
  y: number;
  s: number;
  c: string;
  a?: "start" | "middle" | "end";
  f?: string;
  ls?: number;
  op?: number;
  st?: string;
  sw?: number;
  rot?: number;
  filter?: string;
  italic?: boolean;
  children: ReactNode;
}

export function Txt({ x, y, s, c, a = "middle", f = BLACK, ls, op, st, sw, rot, filter, italic, children }: TxtProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={s}
      fill={c}
      textAnchor={a}
      fontFamily={f}
      letterSpacing={ls}
      opacity={op}
      stroke={st}
      strokeWidth={st ? sw ?? 2 : undefined}
      strokeLinejoin="round"
      paintOrder={st ? "stroke" : undefined}
      fontStyle={italic ? "italic" : undefined}
      transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
      filter={filter}
    >
      {children}
    </text>
  );
}

/** Le prix principal, avec « FC » en exposant. */
export function Price({ c, x, y, s, col, a = "middle", f = COND, st, sw, cur, rot, filter }: { c: Ctx; x: number; y: number; s: number; col: string; a?: "start" | "middle" | "end"; f?: string; st?: string; sw?: number; cur?: string; rot?: number; filter?: string }) {
  return (
    <Txt x={x} y={y} s={s} c={col} a={a} f={f} st={st} sw={sw} rot={rot} filter={filter}>
      {c.price}
      <tspan fontSize={s * 0.32} dy={-s * 0.45} fill={cur ?? col}>FC</tspan>
    </Txt>
  );
}

export const Brand = ({ c, y, col, x = 135, a = "middle", s = 10.5, f = BLACK }: { c: Ctx; y: number; col: string; x?: number; a?: "start" | "middle" | "end"; s?: number; f?: string }) =>
  c.has("Nom du réseau") ? <Txt x={x} y={y} s={s} c={col} a={a} f={f} ls={2.5}>{c.brand.toUpperCase()}</Txt> : null;

export function Head({ c, x = 135, y, s, col, f = BLACK, up = false, max = 13, n = 2, lh, a = "middle", st, sw, filter, italic }: { c: Ctx; x?: number; y: number; s: number; col: string; f?: string; up?: boolean; max?: number; n?: number; lh?: number; a?: "start" | "middle" | "end"; st?: string; sw?: number; filter?: string; italic?: boolean }) {
  if (!c.has("Accroche")) return null;
  const lines = wrap(up ? c.headline.toUpperCase() : c.headline, max, n);
  return <g>{lines.map((l, i) => <Txt key={i} x={x} y={y + i * (lh ?? s)} s={s} c={col} a={a} f={f} st={st} sw={sw} filter={filter} italic={italic}>{l}</Txt>)}</g>;
}

export function Brief({ c, x = 135, y, col, max = 46, s = 7.5, a = "middle", f = SANS }: { c: Ctx; x?: number; y: number; col: string; max?: number; s?: number; a?: "start" | "middle" | "end"; f?: string }) {
  if (!c.has("Texte bref")) return null;
  return <g>{wrap(c.brief.toUpperCase(), max, 2).map((l, i) => <Txt key={i} x={x} y={y + i * (s + 3)} s={s} c={col} a={a} f={f}>{l}</Txt>)}</g>;
}

export function WifiMark({ x, y, r, col, sw }: { x: number; y: number; r: number; col: string; sw?: number }) {
  const arc = (k: number) => `M${x - r * k * 0.707} ${y - r * k * 0.707} A${r * k} ${r * k} 0 0 1 ${x + r * k * 0.707} ${y - r * k * 0.707}`;
  return (
    <g fill="none" stroke={col} strokeWidth={sw ?? r * 0.16} strokeLinecap="round">
      <path d={arc(1)} />
      <path d={arc(0.64)} />
      <path d={arc(0.3)} />
      <circle cx={x} cy={y} r={r * 0.09} fill={col} stroke="none" />
    </g>
  );
}

/** Pastille Wi-Fi, ou la photo dans un cadre quand elle est choisie. */
export function Icon({ c, x = 135, y, r = 17, fill, col, frame = "#fff" }: { c: Ctx; x?: number; y: number; r?: number; fill: string; col: string; frame?: string }) {
  if (c.framed) return <g><rect x={x - 66} y={y - 34} width={132} height={68} rx={6} fill={frame} /><image href={c.picture} x={x - 63} y={y - 31} width={126} height={62} preserveAspectRatio="xMidYMid slice" /></g>;
  return <g><circle cx={x} cy={y} r={r} fill={fill} /><WifiMark x={x} y={y + r * 0.35} r={r * 0.62} col={col} /></g>;
}

/** Cartes des forfaits (jusqu'à trois). */
export function Cards({ c, y, h = 54, fills, inks, rx = 4, st, f = COND, x0 = 16, w = 238, gap = 7 }: { c: Ctx; y: number; h?: number; fills: string[]; inks?: string[]; rx?: number; st?: string; f?: string; x0?: number; w?: number; gap?: number }) {
  if (!c.showCards || !c.has("Tarifs")) return null;
  const list = c.tariffs.slice(0, 3);
  const cw = (w - gap * (list.length - 1)) / list.length;
  return (
    <g>
      {list.map((t, i) => {
        const x = x0 + i * (cw + gap);
        const fill = fills[i % fills.length];
        const col = inks?.[i % inks.length] ?? ink(fill);
        const p = fmt(t.price);
        const ps = fit(`${p}  `, cw - 8, h * 0.56, 0.55);
        return (
          <g key={i}>
            <rect x={x} y={y} width={cw} height={h} rx={rx} fill={fill} stroke={st} strokeWidth={st ? 2.5 : undefined} />
            <Txt x={x + cw / 2} y={y + 12} s={Math.max(4.5, Math.min(7, (cw - 6) / (t.label.length * 0.62)))} c={col} f={SANS}>{t.label.toUpperCase()}</Txt>
            <Txt x={x + cw / 2} y={y + h - 9} s={ps} c={col} f={f}>{p}<tspan fontSize={ps * 0.4} dy={-ps * 0.45}>FC</tspan></Txt>
          </g>
        );
      })}
    </g>
  );
}

/** Les autres forfaits, en une ligne, sous un prix unique. */
export function Others({ c, y, col, x = 135, a = "middle" }: { c: Ctx; y: number; col: string; x?: number; a?: "start" | "middle" | "end" }) {
  if (!c.showCards || !c.has("Tarifs") || c.tariffs.length < 2) return null;
  const line = c.tariffs.slice(1, 3).map((t) => `${t.label} : ${fmt(t.price)} FC`).join("   ");
  return <Txt x={x} y={y} s={fit(line, 236, 8, 0.52)} c={col} a={a} f={SANS}>{line}</Txt>;
}

/** Étapes, paiement, lieux et services (densité « Flyer »). */
export function Extras({ c, y, col, max = 5, x = 135, a = "middle" }: { c: Ctx; y: number; col: string; max?: number; x?: number; a?: "start" | "middle" | "end" }) {
  return <g>{c.extras.slice(0, max).map((l, i) => <Txt key={i} x={x} y={y + i * 10} s={6.8} c={col} a={a} f={SANS}>{l.slice(0, 60)}</Txt>)}</g>;
}

/** Pied : légende, Wi-Fi et contact à gauche, QR code à droite, mention en bas. */
export function Footer({ c, y = 398, col, acc, panel, rx = 6, mention }: { c: Ctx; y?: number; col: string; acc: string; panel?: string; rx?: number; mention?: string }) {
  const lines = [...(c.qr ? [c.caption.toUpperCase()] : []), ...c.foot];
  const x = c.qr ? 18 : 135;
  return (
    <g>
      {panel && <rect x={10} y={y - 10} width={250} height={H - y + 2} rx={rx} fill={panel} />}
      {lines.map((l, i) => (
        <Txt key={i} x={x} y={y + 12 + i * 13} s={i === 0 && c.qr ? 7.5 : 8} c={i === 0 && c.qr ? acc : col} a={c.qr ? "start" : "middle"} f={BLACK}>{l.slice(0, 30)}</Txt>
      ))}
      {c.qr && (
        <g>
          <rect x={188} y={y} width={64} height={64} rx={3} fill="#fff" />
          <path d={qrPath(c.qr, 188, y, 64)} fill="#111" />
        </g>
      )}
      {c.mention && c.has("Mention FLUXIONWIFI") && <Txt x={135} y={475} s={5.5} c={mention ?? col} f={SANS} op={0.75}>{c.mention}</Txt>}
    </g>
  );
}

export function Badge({ c, x = 214, y = 96, fill, col, rot = 10 }: { c: Ctx; x?: number; y?: number; fill: string; col?: string; rot?: number }) {
  if (!c.badge || !c.has("Badge promo")) return null;
  const s = c.badge.length > 10 ? 7.5 : 10;
  const w = Math.max(56, c.badge.length * s * 0.7 + 18);
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - w / 2} y={y - 12} width={w} height={24} rx={12} fill={fill} />
      <Txt x={x} y={y + s * 0.36} s={s} c={col ?? ink(fill)}>{c.badge}</Txt>
    </g>
  );
}

export const Logo = ({ c }: { c: Ctx }) => (c.logo && c.has("Logo") ? <image href={c.logo} x={14} y={12} width={28} height={28} /> : null);

/** Filtre de lueur pour les néons. */
export const Glow = ({ id, d = 3 }: { id: string; d?: number }) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation={d} result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

/** Mise en page commune : marque, accroche, pastille, cartes de tarifs, pied. */
export function Std({ c, col, acc, f = BLACK, up = true, hs = 28, cards, cardInks, cardRx, cardSt, iconFill, iconCol, panel, headSt, headSw, headFilter, headCol, brandCol, italic, headY = 84 }: {
  c: Ctx; col: string; acc: string; f?: string; up?: boolean; hs?: number; cards?: string[]; cardInks?: string[]; cardRx?: number; cardSt?: string;
  iconFill?: string; iconCol?: string; panel?: string; headSt?: string; headSw?: number; headFilter?: string; headCol?: string; brandCol?: string; italic?: boolean; headY?: number;
}) {
  const n = c.has("Accroche") ? wrap(c.headline, 13, 2).length : 0;
  const briefY = headY + n * hs + (n ? 4 : -10);
  const iconY = Math.max(194, briefY + 34);
  return (
    <g>
      <Brand c={c} y={44} col={brandCol ?? acc} />
      <Head c={c} y={headY} s={hs} col={headCol ?? col} f={f} up={up} st={headSt} sw={headSw} filter={headFilter} italic={italic} />
      <Brief c={c} y={briefY} col={col} />
      <Icon c={c} y={iconY} fill={iconFill ?? acc} col={iconCol ?? ink(iconFill ?? acc)} />
      <Cards c={c} y={Math.max(232, iconY + 38)} fills={cards ?? [acc, col]} inks={cardInks} rx={cardRx} st={cardSt} />
      <Extras c={c} y={302} col={col} max={7} />
      <Footer c={c} col={col} acc={acc} panel={panel} />
      <Badge c={c} fill={acc} x={222} y={iconY - 10} />
    </g>
  );
}
