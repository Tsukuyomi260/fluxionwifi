import { STYLES, type PaletteItem } from "@/lib/studio-data";
import { shownTariffs, type Part, type Size, type StudioContent, type Tariff } from "@/lib/studio-content";
import { qrUrl } from "@/lib/studio-qr";
import { H, W, type Ctx, Logo, Std, fmt, ink, lum, seeded } from "./poster-kit";
import { POSTER_STYLES } from "./poster-styles";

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

// Tarifs d'exemple des vignettes (galerie, choix du style).
const SAMPLE = [{ label: "1 Go · 24 heures", price: 1500 }, { label: "10 Go · 30 jours", price: 12500 }];

/** Affiche dessinée en SVG : nette en vignette comme en grand, et exportable. */
export function Poster({ palette, styleIndex, text, glow = 0.2, id, extra, size }: { palette: PaletteItem; styleIndex: number; text: PosterText; glow?: number; id?: string; extra?: PosterExtra; size?: Size }) {
  const [bg, c2, rawAcc] = palette.colors;
  // L'accent doit rester lisible sur le fond : sinon on prend la couleur suivante qui l'est.
  const acc = [rawAcc, c2, "#FACC15", "#ffffff", "#111827"].find((x) => Math.abs(lum(x) - lum(bg)) > 0.22) ?? rawAcc;
  const style = POSTER_STYLES[styleIndex] ?? POSTER_STYLES[0];
  const content = extra?.content;
  const has = (p: Part) => !content || content.parts.includes(p);
  const tariffs = extra ? shownTariffs(extra.tariffs, content!.tariffMode).map(({ label, price }) => ({ label, price })) : SAMPLE;

  const extras = content
    ? [
        ...(has("Comment se connecter") ? content.steps.split("\n").filter(Boolean).slice(0, 3).map((l, i) => `${i + 1}. ${l}`) : []),
        ...(has("Paiement") && content.payment ? [`Paiement : ${content.payment}`] : []),
        ...(has("Points de vente") && content.places ? [`Points de vente : ${content.places.split("\n").join(", ")}`] : []),
        ...(has("Services") && content.services ? [content.services.split("\n").join(" · ")] : []),
      ]
    : [];

  const ctx: Ctx = {
    uid: `p${styleIndex}-${palette.name.replace(/[^a-z0-9]/gi, "")}-${id ?? "t"}`,
    bg, c2, acc,
    brand: content?.brand ?? text.brand,
    price: fmt(tariffs[0]?.price ?? text.title),
    headline: content?.headline ?? text.subtitle,
    brief: content?.brief ?? text.details,
    tariffs,
    showCards: !content || content.tariffMode !== "Prix unique",
    qr: has("QR code") ? (content ? qrUrl(content) : "https://www.fluxionwifi.com") : null,
    caption: content?.caption ?? "Scannez pour nous écrire",
    foot: content ? [has("Nom du Wi-Fi") && content.wifi && `Wi-Fi « ${content.wifi} »`, has("Contact") && content.phone && `${content.isWhatsapp ? "WhatsApp " : ""}${content.phone}`, has("Adresse web") && content.web].filter((x): x is string => Boolean(x)) : [],
    badge: content?.badge ?? "",
    mention: content?.mention ?? "",
    extras,
    logo: extra?.logo ?? "",
    picture: extra?.picture ?? "",
    framed: Boolean(extra?.picture && !extra.fullPicture && has("Image")),
    has,
    rnd: seeded(styleIndex + 7),
  };
  const base = style.base?.(ctx) ?? bg;

  // Le dessin tient dans 270 × 480 ; le fond s'étend jusqu'au format demandé.
  const ratio = size ? size.w / size.h : W / H;
  const vw = Math.max(W, H * ratio);
  const vh = Math.max(H, W / ratio);
  const frame = { x: (W - vw) / 2, y: (H - vh) / 2, width: vw, height: vh };
  const unit = size ? (size.unit === "m" ? "cm" : size.unit === "px" ? "" : size.unit) : "";
  const scale = size?.unit === "m" ? 100 : 1;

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
        <radialGradient id={`${ctx.uid}-l`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity={glow} />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect data-frame="" {...frame} fill={base} />
      {extra?.picture && extra.fullPicture && has("Image") && (
        <>
          <image data-frame="" href={extra.picture} {...frame} preserveAspectRatio="xMidYMid slice" />
          <rect data-frame="" {...frame} fill={base} opacity="0.55" />
        </>
      )}
      {/* Sans « Décor du style » : mise en page sobre sur fond uni. */}
      {has("Décor du style") ? style.draw(ctx) : <Std c={ctx} col={ink(base)} acc={acc} />}
      <rect width={W} height={H} fill={`url(#${ctx.uid}-l)`} pointerEvents="none" />
      <Logo c={ctx} />
    </svg>
  );
}
