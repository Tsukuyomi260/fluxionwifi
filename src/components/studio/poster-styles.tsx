// Les 46 styles d'affiche. Chaque style donne la couleur de fond et le dessin.

import type { ReactNode } from "react";
import {
  BLACK, Badge, Brand, Brief, COND, Cards, type Ctx, Extras, Footer, Glow, H, HAND, Head, Icon, Others, Price, SANS, SERIF, Std, Txt, W, WifiMark, fit, ink, lum, wrap,
} from "./poster-kit";

// Valeurs arrondies : le serveur et le navigateur ne calculent pas cos/sin au même dernier chiffre (écart d'hydratation).
const cos = (a: number) => +Math.cos(a).toFixed(4);
const sin = (a: number) => +Math.sin(a).toFixed(4);

export interface PosterStyle { base?: (c: Ctx) => string; draw: (c: Ctx) => ReactNode }

const DARK = "#070A18";
const dots = (c: Ctx, n: number, cols: string[], rmax = 1.6, area = { x: 0, y: 0, w: W, h: H }) =>
  Array.from({ length: n }, (_, i) => <circle key={i} cx={area.x + c.rnd() * area.w} cy={area.y + c.rnd() * area.h} r={0.3 + c.rnd() * rmax} fill={cols[i % cols.length]} opacity={0.3 + c.rnd() * 0.7} />);
const priceSize = (c: Ctx, width: number, max: number, k = 0.5) => fit(`${c.price}F`, width, max, k);

/* ───────────── Prix géant ───────────── */

const geant: PosterStyle = {
  draw: (c) => {
    const s = priceSize(c, 262, 150, 0.47);
    const low = ink(c.c2);
    return (
      <g>
        <rect y={262} width={W} height={H - 262} fill={c.c2} />
        <Brand c={c} y={40} col={ink(c.bg)} />
        <Txt x={252} y={84} s={30} c={c.acc} a="end" f={COND}>FC</Txt>
        <Txt x={135} y={236} s={s} c={ink(c.bg)} f={COND}>{c.price}</Txt>
        <Brief c={c} x={18} y={284} col={c.acc === c.c2 ? low : c.acc} a="start" />
        <Head c={c} x={18} y={318} s={26} col={low} a="start" max={12} />
        <Others c={c} y={376} col={low} x={18} a="start" />
        <Footer c={c} col={low} acc={c.acc} />
        <Badge c={c} y={120} fill={c.acc} />
      </g>
    );
  },
};

const diagonale: PosterStyle = {
  draw: (c) => {
    const low = ink(c.c2);
    return (
      <g>
        <polygon points={`0,250 ${W},176 ${W},${H} 0,${H}`} fill={c.c2} />
        <Brand c={c} y={44} col={ink(c.bg)} />
        <Price c={c} x={135} y={178} s={priceSize(c, 230, 96)} col="#fff" st="#111" sw={4} cur={c.acc} rot={-8} />
        <Brief c={c} y={262} col={low} />
        <Head c={c} y={300} s={30} col={low} />
        <Others c={c} y={378} col={low} />
        <Footer c={c} col={low} acc={c.acc} />
        <Badge c={c} fill={c.acc} />
      </g>
    );
  },
};

const vertical: PosterStyle = {
  draw: (c) => {
    const right = ink(c.bg);
    return (
      <g>
        <rect width={96} height={H} fill={c.c2} />
        <Txt x={80} y={460} s={fit(c.price, 380, 84, 0.5)} c={ink(c.c2)} a="start" f={COND} rot={-90}>{c.price}</Txt>
        <Txt x={48} y={44} s={22} c={c.acc} f={COND}>FC</Txt>
        <Brand c={c} x={183} y={40} col={c.acc} s={8.5} />
        <Head c={c} x={108} y={84} s={26} col={right} a="start" max={8} n={3} />
        <Brief c={c} x={108} y={176} col={right} a="start" max={30} s={6.5} />
        <Icon c={c} x={183} y={222} fill={c.acc} col={ink(c.acc)} />
        <Others c={c} x={108} y={262} col={right} a="start" />
        <Extras c={c} x={108} y={282} col={right} a="start" max={4} />
        {c.qr && <Footer c={{ ...c, foot: [], caption: "" }} y={318} col={right} acc={c.acc} />}
        {[c.qr ? c.caption.toUpperCase() : "", ...c.foot].filter(Boolean).map((l, i) => <Txt key={i} x={108} y={400 + i * 12} s={7} c={i === 0 && c.qr ? c.acc : right} a="start">{l.slice(0, 24)}</Txt>)}
      </g>
    );
  },
};

const trio: PosterStyle = {
  draw: (c) => (
    <g>
      <Brand c={c} y={40} col={c.acc} />
      <Head c={c} y={82} s={30} col={ink(c.bg)} />
      <Brief c={c} y={136} col={ink(c.bg)} />
      <Cards c={{ ...c, showCards: true }} y={156} h={92} fills={[c.acc, c.c2, "#ffffff"]} />
      <Icon c={c} y={286} r={15} fill={c.acc} col={ink(c.acc)} />
      <Extras c={c} y={318} col={ink(c.bg)} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} y={146} />
    </g>
  ),
};

const escalier: PosterStyle = {
  draw: (c) => {
    const list = (c.has("Tarifs") ? c.tariffs : c.tariffs.slice(0, 1)).slice(0, 3);
    const cw = 238 / list.length - 6;
    return (
      <g>
        <Brand c={c} y={40} col={c.acc} />
        <Head c={c} y={80} s={28} col={ink(c.bg)} />
        <Brief c={c} y={132} col={ink(c.bg)} />
        {list.map((t, i) => {
          const h = 70 + i * 40;
          const x = 16 + i * (cw + 6);
          const fill = [c.c2, c.acc, "#ffffff"][i];
          const p = `${t.price}`.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
          const s = fit(`${p}F`, cw - 8, 30, 0.52);
          return (
            <g key={i}>
              <rect x={x} y={370 - h} width={cw} height={h} rx={4} fill={fill} />
              <Txt x={x + cw / 2} y={370 - h + 14} s={6.5} c={ink(fill)} f={SANS}>{t.label.toUpperCase().slice(0, 18)}</Txt>
              <Txt x={x + cw / 2} y={370 - h + 18 + s} s={s} c={ink(fill)} f={COND}>{p}<tspan fontSize={s * 0.4} dy={-s * 0.45}>FC</tspan></Txt>
            </g>
          );
        })}
        <Footer c={c} col={ink(c.bg)} acc={c.acc} />
        <Badge c={c} fill={c.acc} y={150} />
      </g>
    );
  },
};

const pastille: PosterStyle = {
  draw: (c) => (
    <g>
      {[150, 128, 106].map((r, i) => <circle key={r} cx={135} cy={176} r={r} fill="none" stroke={c.c2} strokeWidth={3} opacity={0.25 + i * 0.2} />)}
      <circle cx={135} cy={176} r={84} fill={c.c2} />
      <Brand c={c} y={40} col={ink(c.bg)} />
      <Price c={c} x={135} y={196} s={priceSize(c, 140, 62)} col={ink(c.c2)} cur={c.acc} />
      <Brief c={c} y={282} col={ink(c.bg)} />
      <Head c={c} y={316} s={28} col={ink(c.bg)} />
      <Others c={c} y={384} col={ink(c.bg)} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} x={210} y={96} />
    </g>
  ),
};

const soldes: PosterStyle = {
  draw: (c) => (
    <g>
      <defs>
        <pattern id={`${c.uid}-st`} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width={11} height={22} fill={c.c2} opacity={0.35} /></pattern>
      </defs>
      <rect width={W} height={250} fill={`url(#${c.uid}-st)`} />
      <path d={`M0 250 ${Array.from({ length: 28 }, (_, i) => `L${i * 10 + 5} ${i % 2 ? 250 : 242}`).join(" ")} L${W} 250 V${H} H0Z`} fill="#fff" />
      <Brand c={c} y={40} col={ink(c.bg)} />
      <Price c={c} x={139} y={184} s={priceSize(c, 230, 100)} col="#111" />
      <Price c={c} x={135} y={180} s={priceSize(c, 230, 100)} col="#FACC15" />
      <Brief c={c} y={274} col="#374151" />
      <Head c={c} y={308} s={30} col={c.bg} up />
      <Others c={c} y={378} col="#111827" />
      <Footer c={c} col="#111827" acc={c.bg} />
      <Badge c={c} fill="#FACC15" col="#111" />
    </g>
  ),
};

const rayures: PosterStyle = {
  draw: (c) => (
    <g>
      <defs><pattern id={`${c.uid}-ry`} width={24} height={24} patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width={12} height={24} fill={c.c2} /></pattern></defs>
      <rect width={W} height={H} fill={`url(#${c.uid}-ry)`} />
      <rect x={26} y={78} width={218} height={124} fill="#fff" stroke="#111" strokeWidth={7} />
      <Brand c={c} y={44} col="#fff" />
      <Price c={c} x={135} y={170} s={priceSize(c, 190, 80)} col="#111" cur={c.bg} />
      <rect x={0} y={220} width={W} height={162} fill="#111" opacity={0.88} />
      <Brief c={c} y={242} col="#fff" />
      <Head c={c} y={278} s={30} col="#fff" up />
      <Others c={c} y={362} col="#fff" />
      <Footer c={c} col="#111827" acc={c.bg} panel="#fff" />
      <Badge c={c} fill={c.acc} />
    </g>
  ),
};

const damier: PosterStyle = {
  draw: (c) => (
    <g>
      <defs><pattern id={`${c.uid}-dm`} width={44} height={44} patternUnits="userSpaceOnUse"><rect width={22} height={22} fill={c.c2} /><rect x={22} y={22} width={22} height={22} fill={c.c2} /></pattern></defs>
      <rect width={W} height={H} fill={`url(#${c.uid}-dm)`} />
      <rect x={36} y={72} width={198} height={140} fill="#fff" />
      <Brand c={c} y={94} col={c.bg} />
      <Price c={c} x={135} y={182} s={priceSize(c, 180, 76)} col={c.bg} cur={c.acc} />
      <rect y={228} width={W} height={150} fill={c.bg} />
      <Brief c={c} y={250} col={ink(c.bg)} />
      <Head c={c} y={284} s={30} col={ink(c.bg)} up />
      <Others c={c} y={364} col={ink(c.bg)} />
      <Footer c={c} col="#111827" acc={c.bg} panel="#fff" />
      <Badge c={c} fill={c.acc} y={60} />
    </g>
  ),
};

const ruban: PosterStyle = {
  draw: (c) => (
    <g>
      <polygon points="0,138 18,158 0,178" fill="#000" opacity={0.25} />
      <polygon points={`-10,122 ${W + 10},98 ${W + 10},178 -10,202`} fill={c.c2} />
      <polygon points={`-10,202 22,196 6,222`} fill="#000" opacity={0.35} />
      <polygon points={`${W + 10},98 ${W - 22},104 ${W - 6},78`} fill="#000" opacity={0.35} />
      <Brand c={c} y={44} col={ink(c.bg)} />
      <Price c={c} x={135} y={172} s={priceSize(c, 220, 70)} col={ink(c.c2)} cur={c.acc} rot={-5} />
      <Brief c={c} y={240} col={ink(c.bg)} />
      <Head c={c} y={276} s={30} col={ink(c.bg)} />
      <Others c={c} y={350} col={ink(c.bg)} />
      <Extras c={c} y={362} col={ink(c.bg)} max={2} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} y={70} />
    </g>
  ),
};

const fleche: PosterStyle = {
  draw: (c) => (
    <g>
      <Brand c={c} y={40} col={c.acc} />
      <Head c={c} y={78} s={28} col={ink(c.bg)} />
      <polygon points="58,142 212,142 212,262 252,262 135,372 18,262 58,262" fill={c.c2} stroke="#111" strokeWidth={3} />
      <Brief c={c} y={166} col={ink(c.c2)} max={34} />
      <Price c={c} x={135} y={240} s={priceSize(c, 150, 64)} col={ink(c.c2)} cur={c.acc} />
      <Others c={c} y={290} col={ink(c.c2)} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} y={140} x={220} />
    </g>
  ),
};

/* ───────────── Enseigne peinte ───────────── */

const enseigne: PosterStyle = {
  base: () => "#FACC15",
  draw: (c) => (
    <g>
      <rect x={10} y={10} width={250} height={460} rx={6} fill="none" stroke="#111" strokeWidth={5} />
      <rect x={18} y={20} width={150} height={28} fill="#111" />
      <Brand c={c} x={93} y={39} col="#fff" s={9.5} />
      <circle cx={96} cy={140} r={58} fill={c.c2} stroke="#111" strokeWidth={4} />
      <rect x={150} y={84} width={56} height={92} rx={8} fill={c.acc} stroke="#111" strokeWidth={4} transform="rotate(12 178 130)" />
      <WifiMark x={96} y={152} r={30} col={ink(c.c2)} />
      <g transform="skewX(-8)"><Head c={c} x={170} y={248} s={30} col="#111" up st="#fff" sw={4} /></g>
      <circle cx={212} cy={318} r={38} fill={c.acc} stroke="#111" strokeWidth={4} />
      <Txt x={212} y={326} s={fit(c.price, 64, 24, 0.5)} c={ink(c.acc)} f={COND}>{c.price}</Txt>
      <Brief c={c} x={20} y={300} col="#111" a="start" max={22} />
      <Footer c={c} col="#111" acc="#111" />
      <Badge c={c} fill="#111" x={214} y={200} />
    </g>
  ),
};

const etiquette: PosterStyle = {
  draw: (c) => (
    <g>
      <line x1={135} y1={30} x2={214} y2={146} stroke={ink(c.bg)} strokeWidth={1.5} />
      <polygon points="36,92 196,92 240,150 196,208 36,208" fill="#fff" stroke="#111" strokeWidth={4} />
      <circle cx={214} cy={150} r={7} fill={c.bg} stroke="#111" strokeWidth={2} />
      {[[46, 102], [46, 198], [186, 102], [186, 198]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={3} fill="#6B7280" />)}
      <Brand c={c} y={44} col={ink(c.bg)} />
      <Price c={c} x={118} y={172} s={priceSize(c, 150, 62)} col="#111" cur={c.acc} />
      <Brief c={c} y={240} col={ink(c.bg)} />
      <Head c={c} y={276} s={30} col={ink(c.bg)} up />
      <Others c={c} y={360} col={ink(c.bg)} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} y={72} />
    </g>
  ),
};

const tampon: PosterStyle = {
  base: () => "#C9A26B",
  draw: (raw) => {
    // Encre du tampon : foncée pour rester lisible sur le kraft.
    const c = { ...raw, bg: lum(raw.bg) > 0.4 ? "#7F1D1D" : raw.bg };
    return (
    <g>
      {dots(c, 260, ["#8B6A3E", "#E3C79A"], 1.2)}
      <g transform="rotate(-12 135 160)" opacity={0.88}>
        <circle cx={135} cy={160} r={86} fill="none" stroke={c.bg} strokeWidth={6} />
        <circle cx={135} cy={160} r={74} fill="none" stroke={c.bg} strokeWidth={2} />
        <Brand c={c} y={124} col={c.bg} s={9} />
        <Price c={c} x={135} y={180} s={priceSize(c, 128, 52)} col={c.bg} />
      </g>
      <Brief c={c} y={276} col="#3B2A12" />
      <Head c={c} y={310} s={32} col={c.bg} f={COND} up />
      <Others c={c} y={376} col="#3B2A12" />
      <Footer c={c} col="#2A1E0D" acc={c.bg} />
      <Badge c={c} fill={c.bg} y={64} />
    </g>
    );
  },
};

const bulle: PosterStyle = {
  draw: (c) => (
    <g>
      <defs><pattern id={`${c.uid}-bd`} width={10} height={10} patternUnits="userSpaceOnUse"><circle cx={5} cy={5} r={2.2} fill={c.c2} opacity={0.5} /></pattern></defs>
      <rect width={W} height={H} fill={`url(#${c.uid}-bd)`} />
      <path d="M135 82 C 230 82 250 120 250 160 C 250 210 200 238 135 238 C 118 238 104 236 92 232 L 52 262 L 64 222 C 32 206 20 186 20 160 C 20 118 48 82 135 82 Z" fill="#fff" stroke="#111" strokeWidth={4} />
      <Brand c={c} y={44} col={ink(c.bg)} />
      <Price c={c} x={135} y={182} s={priceSize(c, 180, 66)} col="#111" cur={c.bg} />
      <Brief c={c} y={286} col={ink(c.bg)} />
      <Head c={c} y={318} s={30} col="#fff" up st="#111" sw={5} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} y={70} />
    </g>
  ),
};

const affichette: PosterStyle = {
  draw: (c) => (
    <g>
      <g transform="rotate(-2 135 200)">
        <rect x={22} y={42} width={226} height={330} fill="#FDE047" />
        <rect x={10} y={32} width={56} height={18} fill="#fff" opacity={0.55} transform="rotate(-30 38 41)" />
        <rect x={204} y={32} width={56} height={18} fill="#fff" opacity={0.55} transform="rotate(30 232 41)" />
        <Brand c={c} y={78} col="#1F2937" f={HAND} />
        <Price c={c} x={135} y={150} s={priceSize(c, 190, 64, 0.55)} col="#DC2626" f={HAND} />
        <Head c={c} y={210} s={28} col="#111" f={HAND} max={14} />
        <Brief c={c} y={276} col="#1F2937" f={HAND} />
        <Others c={c} y={312} col="#1F2937" />
        <Extras c={c} y={330} col="#1F2937" max={3} />
      </g>
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill="#DC2626" col="#fff" y={60} />
    </g>
  ),
};

const sticker: PosterStyle = {
  draw: (c) => (
    <g>
      <g transform="rotate(4 135 190)">
        <rect x={28} y={66} width={214} height={262} rx={34} fill={c.c2} stroke="#fff" strokeWidth={9} />
        {[[46, 84], [224, 84], [46, 310], [224, 310]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.5} fill="#fff" opacity={0.8} />)}
        <Price c={c} x={135} y={164} s={priceSize(c, 180, 70)} col={ink(c.c2)} cur={c.acc} />
        <Head c={c} y={216} s={28} col={ink(c.c2)} up />
        <Brief c={c} y={290} col={ink(c.c2)} max={38} />
      </g>
      <Brand c={c} y={44} col={ink(c.bg)} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.acc} y={62} />
    </g>
  ),
};

/* ───────────── Lumière profonde ───────────── */

const nuit: PosterStyle = {
  base: () => DARK,
  draw: (c) => (
    <g>
      <defs>
        <Glow id={`${c.uid}-g`} d={4} />
        <radialGradient id={`${c.uid}-rf`} cx="50%" cy="0%" r="70%"><stop offset="0%" stopColor={c.acc} stopOpacity={0.45} /><stop offset="100%" stopColor={c.acc} stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={135} cy={262} rx={110} ry={26} fill={`url(#${c.uid}-rf)`} />
      <circle cx={135} cy={160} r={72} fill="none" stroke={c.acc} strokeWidth={5} filter={`url(#${c.uid}-g)`} />
      <g filter={`url(#${c.uid}-g)`}><WifiMark x={135} y={180} r={42} col={c.acc} /></g>
      <Brand c={c} y={50} col="#fff" s={12} />
      <Price c={c} x={135} y={312} s={priceSize(c, 220, 44)} col={c.acc} filter={`url(#${c.uid}-g)`} />
      <Head c={c} y={346} s={16} col="#fff" max={24} n={1} />
      <Brief c={c} y={364} col="#CBD5E1" />
      <Footer c={c} col="#fff" acc={c.acc} />
      <Badge c={c} fill={c.acc} />
    </g>
  ),
};

const signal: PosterStyle = {
  base: () => DARK,
  draw: (c) => (
    <g>
      <defs><Glow id={`${c.uid}-g`} /></defs>
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={56 + i * 34} y={200 - (i + 1) * 22} width={22} height={(i + 1) * 22} rx={3} fill={i === 4 ? c.acc : "none"} stroke={c.acc} strokeWidth={2.5} opacity={0.45 + i * 0.13} filter={`url(#${c.uid}-g)`} />)}
      <Brand c={c} y={44} col={c.acc} />
      <Price c={c} x={135} y={262} s={priceSize(c, 200, 58)} col="#fff" cur={c.acc} filter={`url(#${c.uid}-g)`} />
      <Head c={c} y={300} s={26} col="#fff" />
      <Brief c={c} y={360} col="#CBD5E1" />
      <Footer c={c} col="#fff" acc={c.acc} />
      <Badge c={c} fill={c.acc} />
    </g>
  ),
};

const chrono: PosterStyle = {
  base: () => DARK,
  draw: (c) => (
    <g>
      <defs><Glow id={`${c.uid}-g`} /></defs>
      <circle cx={135} cy={170} r={86} fill="none" stroke={c.acc} strokeWidth={4} filter={`url(#${c.uid}-g)`} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <line key={i} x1={135 + sin(a) * 74} y1={170 - cos(a) * 74} x2={135 + sin(a) * 82} y2={170 - cos(a) * 82} stroke={c.acc} strokeWidth={i % 3 ? 1.5 : 3} />;
      })}
      <Txt x={135} y={140} s={8} c="#CBD5E1" f={SANS}>{(c.tariffs[0]?.label ?? "").toUpperCase().slice(0, 24)}</Txt>
      <Price c={c} x={135} y={196} s={priceSize(c, 130, 50)} col="#fff" cur={c.acc} filter={`url(#${c.uid}-g)`} />
      <Brand c={c} y={44} col={c.acc} />
      <Head c={c} y={300} s={26} col="#fff" />
      <Brief c={c} y={360} col="#CBD5E1" />
      <Footer c={c} col="#fff" acc={c.acc} />
      <Badge c={c} fill={c.acc} y={70} />
    </g>
  ),
};

const motif: PosterStyle = {
  base: () => DARK,
  draw: (c) => {
    const s = priceSize(c, 120, 34);
    return (
      <g>
        <defs><Glow id={`${c.uid}-g`} /></defs>
        {Array.from({ length: 12 }, (_, i) => (i === 5 ? null : <Txt key={i} x={70 + (i % 2) * 130} y={86 + Math.floor(i / 2) * 44} s={s} c="none" st={c.c2} sw={0.8} f={COND} op={0.5}>{c.price}</Txt>))}
        <Txt x={200} y={86 + 2 * 44} s={s} c={c.acc} f={COND} filter={`url(#${c.uid}-g)`}>{c.price}</Txt>
        <Brand c={c} y={44} col={c.acc} />
        <Head c={c} y={350} s={22} col="#fff" max={20} n={1} />
        <Brief c={c} y={372} col="#CBD5E1" />
        <Footer c={c} col="#fff" acc={c.acc} />
        <Badge c={c} fill={c.acc} />
      </g>
    );
  },
};

/* ───────────── Devant le titre ───────────── */

const devant: PosterStyle = {
  draw: (c) => {
    const word = (c.headline.split(/\s+/)[0] || c.brand).toUpperCase();
    return (
      <g>
        <defs><linearGradient id={`${c.uid}-rim`} x1="0" x2="1"><stop offset="0" stopColor={c.acc} /><stop offset="1" stopColor="#fff" /></linearGradient></defs>
        <Txt x={135} y={176} s={fit(word, 260, 120, 0.62)} c={c.c2} f={BLACK}>{word}</Txt>
        {c.picture ? (
          <image href={c.picture} x={55} y={96} width={160} height={220} preserveAspectRatio="xMidYMax slice" />
        ) : (
          <g fill="#111" stroke={`url(#${c.uid}-rim)`} strokeWidth={3}>
            <circle cx={135} cy={150} r={38} />
            <path d="M58 316 C 60 236 96 204 135 204 C 174 204 210 236 212 316 Z" />
          </g>
        )}
        <Brand c={c} y={44} col={ink(c.bg)} />
        <rect x={16} y={320} width={124} height={40} rx={20} fill={c.acc} />
        <Price c={c} x={78} y={348} s={fit(`${c.price}F`, 104, 26, 0.5)} col={ink(c.acc)} />
        <Head c={c} x={150} y={336} s={12} col={ink(c.bg)} a="start" max={18} />
        <Footer c={c} col={ink(c.bg)} acc={c.acc} />
        <Badge c={c} fill={c.acc} y={70} />
      </g>
    );
  },
};

const une: PosterStyle = {
  draw: (c) => (
    <g>
      <Txt x={135} y={70} s={fit(c.brand, 240, 46, 0.62)} c={ink(c.bg)} f={SERIF}>{c.brand.toUpperCase()}</Txt>
      <line x1={18} y1={82} x2={252} y2={82} stroke={ink(c.bg)} strokeWidth={1} />
      <Txt x={18} y={96} s={6.5} c={ink(c.bg)} a="start" f={SANS}>N° 1 · LE WI-FI DU QUARTIER</Txt>
      <Head c={c} y={170} s={40} col={ink(c.bg)} f={SERIF} italic max={11} />
      <Brief c={c} x={18} y={268} col={ink(c.bg)} a="start" max={28} />
      <circle cx={206} cy={284} r={42} fill={c.acc} />
      <Price c={c} x={206} y={292} s={fit(`${c.price}F`, 70, 26, 0.5)} col={ink(c.acc)} />
      <Others c={c} x={18} y={318} col={ink(c.bg)} a="start" />
      <Extras c={c} x={18} y={336} col={ink(c.bg)} a="start" max={4} />
      <Footer c={c} col={ink(c.bg)} acc={c.acc} />
      <Badge c={c} fill={c.c2} x={60} y={124} rot={-8} />
    </g>
  ),
};

const duotone: PosterStyle = {
  base: (c) => c.c2,
  draw: (c) => (
    <g>
      <defs>
        <filter id={`${c.uid}-dt`}><feColorMatrix type="saturate" values="0" /></filter>
        <linearGradient id={`${c.uid}-dg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.bg} stopOpacity={0.15} /><stop offset="1" stopColor={c.bg} stopOpacity={0.9} /></linearGradient>
      </defs>
      {c.picture ? <image href={c.picture} width={W} height={300} preserveAspectRatio="xMidYMid slice" filter={`url(#${c.uid}-dt)`} /> : Array.from({ length: 6 }, (_, i) => <circle key={i} cx={40 + i * 40} cy={120 + (i % 3) * 50} r={60 - i * 5} fill={c.bg} opacity={0.18} />)}
      <rect width={W} height={300} fill={`url(#${c.uid}-dg)`} style={{ mixBlendMode: "multiply" }} />
      <Brand c={c} y={44} col={ink(c.c2)} />
      <Price c={c} x={135} y={220} s={priceSize(c, 230, 92)} col="#fff" cur={c.acc} />
      <Brief c={c} y={262} col={ink(c.c2)} />
      <Head c={c} y={300} s={30} col={ink(c.c2)} />
      <Others c={c} y={376} col={ink(c.c2)} />
      <Footer c={c} col={ink(c.c2)} acc={c.acc} />
      <Badge c={c} fill={c.acc} />
    </g>
  ),
};

/* ───────────── Familles d'ambiance ───────────── */

const aurore: PosterStyle = {
  base: () => "#0B1026",
  draw: (c) => (
    <g>
      <defs><filter id={`${c.uid}-bl`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={34} /></filter></defs>
      <g filter={`url(#${c.uid}-bl)`}>
        <circle cx={60} cy={110} r={90} fill={c.bg} />
        <circle cx={220} cy={200} r={100} fill={c.c2} />
        <circle cx={100} cy={380} r={90} fill={c.acc} />
      </g>
      <rect x={12} y={60} width={246} height={316} rx={16} fill="#fff" opacity={0.12} stroke="#fff" strokeOpacity={0.3} />
      <Std c={c} col="#fff" acc={c.acc} cards={["#ffffff", c.acc]} cardInks={["#111827", ink(c.acc)]} />
    </g>
  ),
};

const particules: PosterStyle = {
  base: () => DARK,
  draw: (c) => (
    <g>
      {dots(c, 520, [c.acc, c.c2, "#fff"], 1.4)}
      <Std c={c} col="#fff" acc={c.acc} cards={[c.acc, c.c2]} iconFill="none" iconCol={c.acc} />
    </g>
  ),
};

const ticket: PosterStyle = {
  base: () => "#141018",
  draw: (c) => (
    <g>
      <defs>
        <linearGradient id={`${c.uid}-gd`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6E27A" /><stop offset="0.45" stopColor="#D4A93C" /><stop offset="0.7" stopColor="#FFF3B0" /><stop offset="1" stopColor="#B8862B" /></linearGradient>
        <linearGradient id={`${c.uid}-ho`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ff7eb3" stopOpacity={0.25} /><stop offset="0.5" stopColor="#7afcff" stopOpacity={0.25} /><stop offset="1" stopColor="#feff9c" stopOpacity={0.25} /></linearGradient>
      </defs>
      <rect x={14} y={30} width={242} height={420} rx={12} fill={`url(#${c.uid}-gd)`} />
      <rect x={14} y={120} width={242} height={26} fill={`url(#${c.uid}-ho)`} />
      <circle cx={14} cy={226} r={12} fill="#141018" />
      <circle cx={256} cy={226} r={12} fill="#141018" />
      <line x1={30} y1={226} x2={240} y2={226} stroke="#7A5A12" strokeDasharray="4 4" />
      <Std c={c} col="#3B2A05" acc="#7A5A12" cards={["#3B2A05", "#7A5A12"]} cardInks={["#F6E27A", "#FFF3B0"]} iconFill="#3B2A05" iconCol="#F6E27A" />
    </g>
  ),
};

const neon: PosterStyle = {
  base: () => "#2A1410",
  draw: (c) => (
    <g>
      <defs>
        <pattern id={`${c.uid}-bk`} width={40} height={20} patternUnits="userSpaceOnUse"><rect width={40} height={20} fill="#3A1C15" /><path d="M0 0H40M0 10H40M0 20H40M20 0V10M0 10V20M40 10V20" stroke="#1E0D09" strokeWidth={1.5} /></pattern>
        <Glow id={`${c.uid}-g`} d={3} />
      </defs>
      <rect width={W} height={H} fill={`url(#${c.uid}-bk)`} />
      <Std c={c} col="#fff" acc={c.acc} headCol="#fff" headSt={c.acc} headSw={1.5} headFilter={`url(#${c.uid}-g)`} cards={["#111", "#111"]} cardInks={[c.acc, "#fff"]} cardSt={c.acc} panel="#120807" />
    </g>
  ),
};

const trame: PosterStyle = {
  draw: (c) => (
    <g>
      {Array.from({ length: 21 * 36 }, (_, i) => {
        const x = (i % 21) * 13 + 4;
        const y = Math.floor(i / 21) * 13 + 4;
        const d = Math.hypot(x - 135, y - 200) / 260;
        return <circle key={i} cx={x} cy={y} r={Math.max(0.4, 5 * (1 - d))} fill={c.c2} opacity={0.55} />;
      })}
      <Std c={c} col={ink(c.bg)} acc={c.acc} panel={c.bg} />
    </g>
  ),
};

const flux: PosterStyle = {
  base: () => "#0A0D1F",
  draw: (c) => (
    <g>
      {Array.from({ length: 46 }, (_, i) => {
        const y0 = 20 + i * 10;
        const a = 40 + c.rnd() * 60;
        return <path key={i} d={`M-10 ${y0} C 80 ${y0 - a}, 180 ${y0 + a}, 280 ${y0 - a / 2}`} fill="none" stroke={i % 3 ? c.c2 : c.acc} strokeWidth={0.8} opacity={0.35} />;
      })}
      <Std c={c} col="#fff" acc={c.acc} cards={[c.acc, c.c2]} />
    </g>
  ),
};

const kente: PosterStyle = {
  draw: (c) => {
    const cols = [c.c2, c.acc, "#111111", "#FACC15", "#15803D"];
    return (
      <g>
        {Array.from({ length: 24 }, (_, row) => Array.from({ length: 9 }, (_, col) => {
          const fill = cols[(row + col * 2) % cols.length];
          return <rect key={`${row}-${col}`} x={col * 30} y={row * 20} width={30} height={20} fill={fill} opacity={(row + col) % 2 ? 0.95 : 0.7} />;
        }))}
        {Array.from({ length: 24 }, (_, row) => <rect key={row} x={0} y={row * 20 + 8} width={W} height={3} fill="#fff" opacity={0.25} />)}
        <rect x={14} y={56} width={242} height={330} rx={8} fill="#111" opacity={0.86} />
        <Std c={c} col="#fff" acc="#FACC15" cards={["#FACC15", c.c2]} />
      </g>
    );
  },
};

const isometrique: PosterStyle = {
  base: () => "#0B1A3A",
  draw: (c) => {
    const cube = (x: number, y: number, h: number, k: number) => (
      <g key={k} opacity={0.6}>
        <polygon points={`${x},${y} ${x + 14},${y - 8} ${x + 28},${y} ${x + 14},${y + 8}`} fill={c.c2} />
        <polygon points={`${x},${y} ${x + 14},${y + 8} ${x + 14},${y + 8 + h} ${x},${y + h}`} fill={c.c2} opacity={0.6} />
        <polygon points={`${x + 28},${y} ${x + 14},${y + 8} ${x + 14},${y + 8 + h} ${x + 28},${y + h}`} fill={c.c2} opacity={0.35} />
      </g>
    );
    return (
      <g>
        {Array.from({ length: 16 }, (_, i) => cube(10 + (i % 8) * 32 + (Math.floor(i / 8) % 2) * 16, 318 + Math.floor(i / 8) * 20 - c.rnd() * 10, 8 + c.rnd() * 20, i))}
        <rect x={232} y={300} width={6} height={60} fill={c.acc} />
        {[12, 22, 32].map((r) => <path key={r} d={`M${235 - r} ${300 - r * 0.3} A${r} ${r} 0 0 1 ${235 + r} ${300 - r * 0.3}`} fill="none" stroke={c.acc} strokeWidth={2} opacity={0.7} />)}
        <Std c={c} col="#fff" acc={c.acc} cards={[c.acc, c.c2]} panel="#0B1A3A" />
      </g>
    );
  },
};

const extrude: PosterStyle = {
  draw: (c) => {
    const lines = wrap(c.headline.toUpperCase(), 11, 2);
    return (
      <g>
        <Brand c={c} y={44} col={c.acc} />
        {c.has("Accroche") && lines.map((l, i) => (
          <g key={i}>
            {Array.from({ length: 8 }, (_, k) => <Txt key={k} x={135 + 8 - k} y={92 + i * 36 + 8 - k} s={32} c={c.c2}>{l}</Txt>)}
            <Txt x={135} y={92 + i * 36} s={32} c="#fff" st="#111" sw={1}>{l}</Txt>
          </g>
        ))}
        <Brief c={c} y={92 + lines.length * 36} col={ink(c.bg)} />
        <Icon c={c} y={200} fill={c.acc} col={ink(c.acc)} />
        <Cards c={c} y={236} fills={[c.acc, c.c2]} />
        <Extras c={c} y={304} col={ink(c.bg)} max={7} />
        <Footer c={c} col={ink(c.bg)} acc={c.acc} />
        <Badge c={c} fill={c.acc} x={222} y={180} />
      </g>
    );
  },
};

const synthwave: PosterStyle = {
  base: () => "#1A0B2E",
  draw: (c) => (
    <g>
      <defs>
        <linearGradient id={`${c.uid}-sun`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FDE047" /><stop offset="1" stopColor="#EC4899" /></linearGradient>
        <linearGradient id={`${c.uid}-chr`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#A5F3FC" /><stop offset="0.52" stopColor="#7C3AED" /><stop offset="1" stopColor="#F0ABFC" /></linearGradient>
      </defs>
      <circle cx={135} cy={250} r={86} fill={`url(#${c.uid}-sun)`} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40} y={262 + i * 14} width={190} height={3 + i * 1.5} fill="#1A0B2E" />)}
      <rect y={300} width={W} height={180} fill="#1A0B2E" />
      {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={135} y1={300} x2={-200 + i * 56} y2={H} stroke="#EC4899" strokeWidth={1} opacity={0.6} />)}
      {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1={0} y1={300 + i * i * 4} x2={W} y2={300 + i * i * 4} stroke="#EC4899" strokeWidth={1} opacity={0.6} />)}
      <Std c={c} col="#fff" acc="#F0ABFC" headCol={`url(#${c.uid}-chr)`} cards={["#EC4899", "#7C3AED"]} iconFill="#EC4899" panel="#1A0B2E" />
    </g>
  ),
};

const ondes: PosterStyle = {
  draw: (c) => (
    <g>
      {Array.from({ length: 30 }, (_, i) => <circle key={`a${i}`} cx={60} cy={120} r={8 + i * 12} fill="none" stroke={c.c2} strokeWidth={1.4} opacity={0.5} />)}
      {Array.from({ length: 30 }, (_, i) => <circle key={`b${i}`} cx={220} cy={330} r={8 + i * 12} fill="none" stroke={c.acc} strokeWidth={1.4} opacity={0.45} />)}
      <Std c={c} col={ink(c.bg)} acc={c.acc} panel={c.bg} />
    </g>
  ),
};

const luxe: PosterStyle = {
  base: () => "#0A0A0A",
  draw: (c) => (
    <g>
      <defs><linearGradient id={`${c.uid}-au`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6E27A" /><stop offset="0.5" stopColor="#C9972F" /><stop offset="1" stopColor="#FFF3B0" /></linearGradient></defs>
      {Array.from({ length: 19 }, (_, i) => { const a = Math.PI * (i / 18); return <line key={i} x1={135} y1={H} x2={135 - cos(a) * 520} y2={H - sin(a) * 520} stroke="#C9972F" strokeWidth={1} opacity={0.35} />; })}
      <rect x={12} y={12} width={246} height={456} fill="none" stroke="#C9972F" strokeWidth={1.5} />
      <rect x={18} y={18} width={234} height={444} fill="none" stroke="#C9972F" strokeWidth={0.6} />
      <Std c={c} col="#F5E9C8" acc="#E2C26A" f={SERIF} up={false} headCol={`url(#${c.uid}-au)`} cards={["#0A0A0A", "#0A0A0A"]} cardInks={["#E2C26A", "#F5E9C8"]} cardSt="#C9972F" iconFill="none" iconCol="#E2C26A" />
    </g>
  ),
};

const papier: PosterStyle = {
  draw: (c) => (
    <g>
      <defs><filter id={`${c.uid}-sh`}><feDropShadow dx={0} dy={-3} stdDeviation={4} floodOpacity={0.3} /></filter></defs>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0 ${200 + i * 60} C 70 ${170 + i * 60}, 160 ${240 + i * 60}, ${W} ${190 + i * 60} V${H} H0Z`} fill={[c.c2, c.acc, c.c2, "#ffffff"][i]} opacity={0.85} filter={`url(#${c.uid}-sh)`} />
      ))}
      <Std c={c} col={ink(c.bg)} acc={c.acc} panel="#ffffff" />
    </g>
  ),
};

const topo: PosterStyle = {
  draw: (c) => (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const r = 14 + i * 16;
        const pts = Array.from({ length: 24 }, (_, k) => {
          const a = (k / 24) * Math.PI * 2;
          const w = r * (1 + 0.12 * sin(a * 3 + i * 0.6));
          return `${135 + cos(a) * w},${210 + sin(a) * w * 1.2}`;
        });
        return <polygon key={i} points={pts.join(" ")} fill="none" stroke={c.c2} strokeWidth={i % 4 ? 0.8 : 1.6} opacity={0.6} />;
      })}
      <Std c={c} col={ink(c.bg)} acc={c.acc} panel={c.bg} />
    </g>
  ),
};

const organique: PosterStyle = {
  draw: (c) => (
    <g>
      {Array.from({ length: 34 }, (_, i) => {
        const x = c.rnd() * W;
        const y = c.rnd() * H;
        const r = c.rnd() * 360;
        const s = 0.6 + c.rnd();
        return <path key={i} d="M0 0 C 12 -18, 34 -18, 46 0 C 34 18, 12 18, 0 0 Z M0 0 L46 0" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={i % 2 ? c.c2 : c.acc} stroke={c.bg} strokeWidth={1} opacity={0.55} />;
      })}
      <Std c={c} col={ink(c.bg)} acc={c.acc} panel={c.bg} />
    </g>
  ),
};

const ardoise: PosterStyle = {
  base: () => "#22302A",
  draw: (c) => (
    <g>
      {dots(c, 160, ["#ffffff"], 0.8)}
      <rect x={6} y={6} width={258} height={468} fill="none" stroke="#8B5A2B" strokeWidth={12} />
      <Std c={c} col="#F8FAFC" acc="#FDE68A" f={HAND} up={false} cards={["none", "none"]} cardInks={["#FDE68A", "#F8FAFC"]} cardSt="#F8FAFC" iconFill="none" iconCol="#F8FAFC" />
    </g>
  ),
};

const pop: PosterStyle = {
  base: (c) => c.acc,
  draw: (c) => (
    <g>
      <defs><pattern id={`${c.uid}-bd`} width={9} height={9} patternUnits="userSpaceOnUse"><circle cx={4.5} cy={4.5} r={2} fill="#fff" opacity={0.45} /></pattern></defs>
      <rect width={W} height={H} fill={`url(#${c.uid}-bd)`} />
      <polygon points={Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 70 : 118; const a = (i / 24) * Math.PI * 2; return `${135 + cos(a) * r},${110 + sin(a) * r * 0.7}`; }).join(" ")} fill="#FDE047" stroke="#111" strokeWidth={3} />
      <Std c={c} col="#111" acc="#DC2626" headCol="#fff" headSt="#111" headSw={5} cards={["#fff", "#DC2626"]} cardSt="#111" panel="#fff" />
    </g>
  ),
};

const glitch: PosterStyle = {
  base: () => "#0A0A0A",
  draw: (c) => (
    <g>
      {Array.from({ length: 120 }, (_, i) => <rect key={i} y={i * 4} width={W} height={1} fill="#fff" opacity={0.05} />)}
      {Array.from({ length: 9 }, (_, i) => <rect key={`s${i}`} x={c.rnd() * 60 - 30} y={c.rnd() * H} width={W} height={2 + c.rnd() * 8} fill={i % 2 ? "#22D3EE" : "#F43F5E"} opacity={0.35} />)}
      <g opacity={0.8}>
        <Head c={c} x={132} y={84} s={28} col="#F43F5E" up />
        <Head c={c} x={138} y={84} s={28} col="#22D3EE" up />
      </g>
      <Std c={c} col="#fff" acc="#22D3EE" cards={["#F43F5E", "#22D3EE"]} cardInks={["#fff", "#0A0A0A"]} />
    </g>
  ),
};

const magazine: PosterStyle = {
  base: () => "#F5F1E8",
  draw: (c) => (
    <g>
      <Txt x={135} y={62} s={fit(c.brand, 236, 44, 0.66)} c="#C81E1E" f={SERIF}>{c.brand.toUpperCase()}</Txt>
      <line x1={16} y1={72} x2={254} y2={72} stroke="#111" />
      <Txt x={16} y={84} s={6} c="#111" a="start" f={SANS}>ÉDITION SPÉCIALE · INTERNET POUR TOUS</Txt>
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={20 + i * 2.2} y={450} width={i % 3 ? 1 : 1.8} height={18} fill="#111" />)}
      <Std c={{ ...c, has: (p) => p !== "Nom du réseau" && c.has(p) }} col="#111" acc="#C81E1E" f={SERIF} up={false} headY={116} hs={28} italic cards={["#C81E1E", "#111"]} />
    </g>
  ),
};

const constellation: PosterStyle = {
  base: () => "#071029",
  draw: (c) => {
    const pts = Array.from({ length: 34 }, () => [c.rnd() * W, c.rnd() * H] as const);
    return (
      <g>
        {pts.flatMap(([x, y], i) => pts.slice(i + 1).filter(([u, v]) => Math.hypot(u - x, v - y) < 70).map(([u, v], k) => <line key={`${i}-${k}`} x1={x} y1={y} x2={u} y2={v} stroke={c.c2} strokeWidth={0.6} opacity={0.5} />))}
        {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 5 ? 1.8 : 3.4} fill={i % 5 ? c.c2 : c.acc} />)}
        <Std c={c} col="#fff" acc={c.acc} cards={[c.acc, c.c2]} panel="#071029" />
      </g>
    );
  },
};

const bauhaus: PosterStyle = {
  base: () => "#F1EBDD",
  draw: (c) => (
    <g>
      <path d="M0 0 H56 A56 56 0 0 1 0 56 Z" fill="#1D4ED8" />
      <circle cx={240} cy={30} r={22} fill="#FACC15" />
      <rect x={240} y={300} width={30} height={70} fill="#DC2626" />
      <path d="M0 300 A40 40 0 0 1 0 380 Z" fill="#111" />
      <Std c={c} col="#111" acc="#DC2626" up={false} cards={["#1D4ED8", "#FACC15"]} cardInks={["#fff", "#111"]} iconFill="#111" iconCol="#FACC15" />
    </g>
  ),
};

const suisse: PosterStyle = {
  base: () => "#F4F4F0",
  draw: (c) => (
    <g>
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={18 + i * 46.8} y1={0} x2={18 + i * 46.8} y2={H} stroke="#111" strokeWidth={0.3} opacity={0.25} />)}
      <Brand c={c} x={18} y={34} col="#111" a="start" s={9} f={SANS} />
      <Txt x={14} y={190} s={fit(c.price, 250, 150, 0.52)} c="#E30613" a="start" f={SANS}>{c.price}</Txt>
      <Txt x={252} y={56} s={22} c="#111" a="end" f={SANS}>FC</Txt>
      <Head c={c} x={18} y={236} s={26} col="#111" a="start" f={SANS} max={14} />
      <Brief c={c} x={18} y={300} col="#111" a="start" max={34} />
      <Others c={c} x={18} y={330} col="#E30613" a="start" />
      <Extras c={c} x={18} y={346} col="#111" a="start" max={4} />
      <Footer c={c} col="#111" acc="#E30613" />
      <Badge c={c} fill="#E30613" col="#fff" x={214} y={214} />
    </g>
  ),
};

/** Dans l'ordre de STYLES (lib/studio-data). */
export const POSTER_STYLES: PosterStyle[] = [
  geant, diagonale, vertical, trio, escalier, pastille, soldes, rayures, damier, ruban, fleche,
  enseigne, etiquette, tampon, bulle, affichette, sticker,
  nuit, signal, chrono, motif,
  devant, une, duotone, aurore, particules, ticket, neon, trame, flux, kente, isometrique, extrude, synthwave, ondes, luxe, papier, topo, organique, ardoise, pop, glitch, magazine, constellation, bauhaus, suisse,
];

