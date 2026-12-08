import { STYLES, type PaletteItem } from "@/lib/studio-data";
import { shownTariffs, type Part, type Size, type StudioContent, type Tariff } from "@/lib/studio-content";

export interface PosterText {
  brand: string;
  title: string;
  subtitle: string;
  details: string;
}

export interface PosterExtra {
  content: StudioContent;
  tariffs: Tariff[];
  picture: string;
  logo: string;
  fullPicture: boolean;
}

const font = "Arial Black, Arial, sans-serif";

function wrap(value: string, max: number, lines: number): string[] {
  const out: string[] = [];
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const last = out[out.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.slice(0, lines);
}

/** Affiche dessinée en SVG : nette en vignette comme en grand, et exportable. */
export function Poster({ palette, styleIndex, text, glow = 0.2, id, extra, size }: { palette: PaletteItem; styleIndex: number; text: PosterText; glow?: number; id?: string; extra?: PosterExtra; size?: Size }) {
  const [bg, second, accent] = palette.colors;
  const mode = styleIndex % 8;
  const uid = `p${styleIndex}-${palette.name.replace(/[^a-z0-9]/gi, "")}-${id ?? "t"}`;
  const c = extra?.content;
  const has = (p: Part) => !c || c.parts.includes(p);

  // Le dessin tient dans 270 × 480 ; le fond s'étend jusqu'au format demandé.
  const ratio = size ? size.w / size.h : 270 / 480;
  const vw = Math.max(270, 480 * ratio);
  const vh = Math.max(480, 270 / ratio);
  const frame = { x: (270 - vw) / 2, y: (480 - vh) / 2, width: vw, height: vh };
  const unit = size ? (size.unit === "m" ? "cm" : size.unit === "px" ? "" : size.unit) : "";
  const scale = size?.unit === "m" ? 100 : 1;

  const framed = Boolean(extra?.picture && !extra.fullPicture && has("Image"));
  const price = extra ? shownTariffs(extra.tariffs, c!.tariffMode)[0]?.price : undefined;
  const title = extra ? String(price ?? text.title) : text.title;
  const big = Math.min(110, Math.round(300 / Math.max(title.length, 1)) + 20) * (framed ? 0.65 : 1);

  // Bloc central : les lignes s'empilent et s'arrêtent avant le pied de l'affiche.
  const lines: { y: number; value: string; size: number; color?: string }[] = [];
  let y = framed ? 292 : 276;
  const push = (value: string, fontSize: number, color?: string) => {
    if (!value || y > 392) return;
    lines.push({ y, value, size: fontSize, color });
    y += fontSize + 4;
  };
  if (extra && c) {
    if (has("Texte bref")) wrap(c.brief.toUpperCase(), 42, 2).forEach((l) => push(l, 9));
    y += 8;
    if (has("Accroche")) wrap(c.headline, 18, 2).forEach((l) => push(l, 20));
    if (has("Tarifs") && c.tariffMode !== "Prix unique") {
      const list = shownTariffs(extra.tariffs, c.tariffMode).map((t) => `${t.label} : ${t.price.toLocaleString("fr-FR")} FC`);
      const perLine = list.length > 3 ? 2 : 1;
      for (let i = 0; i < list.length; i += perLine) push(list.slice(i, i + perLine).join("   "), perLine === 2 ? 9 : 11, accent);
    }
    if (has("Comment se connecter")) c.steps.split("\n").filter(Boolean).slice(0, 3).forEach((l, i) => push(`${i + 1}. ${l}`, 8));
    if (has("Paiement") && c.payment) push(`Paiement : ${c.payment}`, 8);
    if (has("Points de vente") && c.places) push(`Points de vente : ${c.places.split("\n").join(", ")}`.slice(0, 58), 8);
    if (has("Services") && c.services) push(c.services.split("\n").join(" · ").slice(0, 58), 8);
  }

  const foot = extra && c ? [has("Nom du Wi-Fi") && c.wifi && `Wi-Fi : ${c.wifi}`, has("Contact") && c.phone && `${c.isWhatsapp ? "WhatsApp" : "Tél."} ${c.phone}`, has("Adresse web") && c.web].filter(Boolean) as string[] : [];

  return (
    <svg
      id={id}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`${frame.x} ${frame.y} ${vw} ${vh}`}
      width={size ? `${size.w * scale}${unit}` : undefined}
      height={size ? `${size.h * scale}${unit}` : undefined}
      className="block h-auto max-h-[70vh] w-full"
      role="img"
      aria-label={`Affiche ${STYLES[styleIndex]?.name ?? ""}`}
    >
      <defs>
        <radialGradient id={`${uid}g`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity={glow} />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect {...frame} fill={bg} />
      {extra?.picture && extra.fullPicture && has("Image") && (
        <>
          <image href={extra.picture} {...frame} preserveAspectRatio="xMidYMid slice" />
          <rect {...frame} fill={bg} opacity="0.55" />
        </>
      )}
      {has("Décor du style") && (
        <g>
          {mode === 0 && <rect y="330" width="270" height="150" fill={second} />}
          {mode === 1 && <polygon points="0,0 270,0 270,170 0,300" fill={second} />}
          {mode === 2 && Array.from({ length: 24 }, (_, i) => <polygon key={i} points={`135,210 ${135 + 520 * Math.cos((i * Math.PI) / 12)},${210 + 520 * Math.sin((i * Math.PI) / 12)} ${135 + 520 * Math.cos(((i + 0.5) * Math.PI) / 12)},${210 + 520 * Math.sin(((i + 0.5) * Math.PI) / 12)}`} fill={second} opacity="0.45" />)}
          {mode === 3 && <><circle cx="135" cy="210" r="105" fill="none" stroke={accent} strokeWidth="6" /><circle cx="135" cy="210" r="88" fill={second} /></>}
          {mode === 4 && Array.from({ length: 16 }, (_, i) => <rect key={i} x={-200 + i * 40} y="-60" width="18" height="640" transform="rotate(25 135 240)" fill={second} opacity="0.5" />)}
          {mode === 5 && Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${90 + i * 45} Q 70 ${50 + i * 45} 135 ${90 + i * 45} T 270 ${90 + i * 45}`} fill="none" stroke={second} strokeWidth="3" opacity="0.7" />)}
          {mode === 6 && <><rect x="14" y="14" width="242" height="452" fill="none" stroke={accent} strokeWidth="4" /><rect x="24" y="130" width="222" height="160" rx="14" fill={second} /></>}
          {mode === 7 && <><circle cx="230" cy="60" r="110" fill={second} /><circle cx="20" cy="420" r="130" fill={accent} opacity="0.35" /></>}
        </g>
      )}
      <rect width="270" height="480" fill={`url(#${uid}g)`} />
      {extra?.logo && has("Logo") && <image href={extra.logo} x="18" y="16" width="30" height="30" />}
      {has("Nom du réseau") && <text x="135" y="58" textAnchor="middle" fontFamily={font} fontSize="17" letterSpacing="3" fill="#fff">{text.brand}</text>}
      {framed && <image href={extra!.picture} x="45" y="68" width="180" height="104" preserveAspectRatio="xMidYMid slice" />}
      <text x="135" y={framed ? 192 : 98} textAnchor="middle" fontFamily={font} fontSize={framed ? 16 : 26} fill={accent}>FC</text>
      <text x="135" y={framed ? 250 : extra ? 195 + big / 3 : 210 + big / 3} textAnchor="middle" fontFamily={font} fontSize={big} fill="#fff" stroke={bg} strokeWidth="1.5" transform={mode === 1 ? "rotate(-8 135 215)" : undefined}>{title}</text>

      {c?.badge && has("Badge promo") && (
        <g transform="rotate(10 220 100)">
          <rect x="176" y="88" width="88" height="24" rx="12" fill={accent} />
          <text x="220" y="104" textAnchor="middle" fontFamily={font} fontSize={c.badge.length > 10 ? 8 : 11} fill="#fff">{c.badge}</text>
        </g>
      )}

      {extra ? (
        lines.map((l, i) => <text key={i} x="135" y={l.y} textAnchor="middle" fontFamily={font} fontSize={l.size} fill={l.color ?? "#fff"} stroke={bg} strokeWidth="0.4">{l.value}</text>)
      ) : (
        <>
          <text x="135" y="345" textAnchor="middle" fontFamily={font} fontSize="10" fill="#fff">{text.details.toUpperCase()}</text>
          <text x="135" y="378" textAnchor="middle" fontFamily={font} fontSize="25" fill="#fff">{text.subtitle}</text>
        </>
      )}

      {has("QR code") && (
        <>
          <rect x={foot.length ? 18 : 105} y="400" width="60" height="60" rx="4" fill="#fff" />
          {Array.from({ length: 49 }, (_, i) => ((i * 7 + styleIndex) % 3 === 0 || i % 8 === 0 ? <rect key={i} x={(foot.length ? 23 : 110) + (i % 7) * 7.2} y={405 + Math.floor(i / 7) * 7.2} width="7" height="7" fill="#111" /> : null))}
          <text x={foot.length ? 48 : 135} y="468" textAnchor="middle" fontFamily="Arial" fontSize={foot.length ? 5.5 : 7} fill="#fff" opacity="0.8">{c?.caption ?? "Scannez pour nous écrire"}</text>
        </>
      )}
      {foot.map((l, i) => <text key={i} x="254" y={420 + i * 15} textAnchor="end" fontFamily={font} fontSize="9" fill="#fff">{l}</text>)}
      {c?.mention && has("Mention FLUXIONWIFI") && <text x="254" y="474" textAnchor="end" fontFamily="Arial" fontSize="6" fill="#fff" opacity="0.7">{c.mention}</text>}
    </svg>
  );
}
