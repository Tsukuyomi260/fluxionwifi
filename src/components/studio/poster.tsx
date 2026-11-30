import { STYLES, type PaletteItem } from "@/lib/studio-data";

export interface PosterText {
  brand: string;
  title: string;
  subtitle: string;
  details: string;
}

/** Affiche dessinée en SVG : nette en vignette comme en grand, et exportable. */
export function Poster({ palette, styleIndex, text, glow = 0.2, id }: { palette: PaletteItem; styleIndex: number; text: PosterText; glow?: number; id?: string }) {
  const [bg, second, accent] = palette.colors;
  const mode = styleIndex % 8;
  const uid = `p${styleIndex}-${palette.name.replace(/[^a-z0-9]/gi, "")}-${id ?? "t"}`;
  const big = Math.min(110, Math.round(300 / Math.max(text.title.length, 1)) + 20);
  const font = "Arial Black, Arial, sans-serif";
  return (
    <svg id={id} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 480" className="block h-auto w-full" role="img" aria-label={`Affiche ${STYLES[styleIndex]?.name ?? ""}`}>
      <defs>
        <radialGradient id={`${uid}g`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity={glow} />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="270" height="480" fill={bg} />
      {mode === 0 && <rect y="330" width="270" height="150" fill={second} />}
      {mode === 1 && <polygon points="0,0 270,0 270,170 0,300" fill={second} />}
      {mode === 2 && Array.from({ length: 24 }, (_, i) => <polygon key={i} points={`135,210 ${135 + 520 * Math.cos((i * Math.PI) / 12)},${210 + 520 * Math.sin((i * Math.PI) / 12)} ${135 + 520 * Math.cos(((i + 0.5) * Math.PI) / 12)},${210 + 520 * Math.sin(((i + 0.5) * Math.PI) / 12)}`} fill={second} opacity="0.45" />)}
      {mode === 3 && <><circle cx="135" cy="210" r="105" fill="none" stroke={accent} strokeWidth="6" /><circle cx="135" cy="210" r="88" fill={second} /></>}
      {mode === 4 && Array.from({ length: 16 }, (_, i) => <rect key={i} x={-200 + i * 40} y="-60" width="18" height="640" transform="rotate(25 135 240)" fill={second} opacity="0.5" />)}
      {mode === 5 && Array.from({ length: 7 }, (_, i) => <path key={i} d={`M0 ${90 + i * 45} Q 70 ${50 + i * 45} 135 ${90 + i * 45} T 270 ${90 + i * 45}`} fill="none" stroke={second} strokeWidth="3" opacity="0.7" />)}
      {mode === 6 && <><rect x="14" y="14" width="242" height="452" fill="none" stroke={accent} strokeWidth="4" /><rect x="24" y="130" width="222" height="160" rx="14" fill={second} /></>}
      {mode === 7 && <><circle cx="230" cy="60" r="110" fill={second} /><circle cx="20" cy="420" r="130" fill={accent} opacity="0.35" /></>}
      <rect width="270" height="480" fill={`url(#${uid}g)`} />
      <text x="135" y="58" textAnchor="middle" fontFamily={font} fontSize="17" letterSpacing="3" fill="#fff">{text.brand}</text>
      <text x="135" y="98" textAnchor="middle" fontFamily={font} fontSize="26" fill={accent}>FC</text>
      <text x="135" y={210 + big / 3} textAnchor="middle" fontFamily={font} fontSize={big} fill="#fff" stroke={bg} strokeWidth="1.5" transform={mode === 1 ? "rotate(-8 135 215)" : undefined}>{text.title}</text>
      <text x="135" y="345" textAnchor="middle" fontFamily={font} fontSize="10" fill="#fff">{text.details.toUpperCase()}</text>
      <text x="135" y="378" textAnchor="middle" fontFamily={font} fontSize="25" fill="#fff">{text.subtitle}</text>
      <rect x="105" y="395" width="60" height="60" rx="4" fill="#fff" />
      {Array.from({ length: 49 }, (_, i) => ((i * 7 + styleIndex) % 3 === 0 || i % 8 === 0 ? <rect key={i} x={110 + (i % 7) * 7.2} y={400 + Math.floor(i / 7) * 7.2} width="7" height="7" fill="#111" /> : null))}
      <text x="135" y="470" textAnchor="middle" fontFamily="Arial" fontSize="8" fill="#fff" opacity="0.8">Scannez pour nous écrire</text>
    </svg>
  );
}
