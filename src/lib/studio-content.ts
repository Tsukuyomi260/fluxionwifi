// Contenu et formats des affiches du Studio.

export const PARTS = [
  "Nom du réseau", "Accroche", "Texte bref", "Décor du style", "Image", "Logo", "Tarifs", "QR code", "Nom du Wi-Fi",
  "Contact", "Adresse web", "Paiement", "Comment se connecter", "Badge promo", "Points de vente", "Services", "Mention FLUXIONWIFI",
] as const;
export type Part = (typeof PARTS)[number];

export const DENSITIES = {
  Rue: { help: "Lu en 3 secondes, de loin : titre, un prix, QR", parts: ["Nom du réseau", "Accroche", "Décor du style", "Image", "Logo", "QR code", "Badge promo"] },
  Statut: { help: "Équilibré : l'essentiel et 3 forfaits vedettes", parts: ["Nom du réseau", "Accroche", "Texte bref", "Décor du style", "Image", "Logo", "Tarifs", "QR code", "Contact", "Badge promo", "Mention FLUXIONWIFI"] },
  Flyer: { help: "Lu de près : grille, étapes, paiement, lieux", parts: [...PARTS] },
} satisfies Record<string, { help: string; parts: Part[] }>;
export type Density = keyof typeof DENSITIES;

export interface Tariff { label: string; price: number; on: boolean; star: boolean }
export type TariffMode = "Grille entière" | "3 vedettes" | "Prix unique";

export interface StudioContent {
  density: Density;
  parts: Part[];
  brand: string;
  headline: string;
  brief: string;
  badge: string;
  tariffMode: TariffMode;
  tariffs: Tariff[] | null;
  wifi: string;
  phone: string;
  isWhatsapp: boolean;
  qrTarget: "WhatsApp" | "Lien perso";
  link: string;
  caption: string;
  web: string;
  payment: string;
  steps: string;
  places: string;
  services: string;
  mention: string;
}

export const DEFAULT_CONTENT: StudioContent = {
  density: "Statut",
  parts: [...DENSITIES.Statut.parts],
  brand: "FLUXIONWIFI",
  headline: "Wi-Fi haut débit",
  brief: "À partir de · 1 Go · 24 heures",
  badge: "",
  tariffMode: "3 vedettes",
  tariffs: null,
  wifi: "",
  phone: "",
  isWhatsapp: true,
  qrTarget: "WhatsApp",
  link: "",
  caption: "Scannez pour nous écrire",
  web: "",
  payment: "Mobile Money",
  steps: "Connectez-vous au Wi-Fi\nChoisissez votre forfait\nPayez et naviguez",
  places: "",
  services: "",
  mention: "Propulsé par FLUXIONWIFI",
};

export const DEMO_TARIFFS: Tariff[] = [
  { label: "1 heure", price: 500, on: true, star: true },
  { label: "24 heures", price: 1500, on: true, star: true },
  { label: "7 jours", price: 7000, on: true, star: true },
  { label: "30 jours", price: 25000, on: true, star: false },
];

export const ANGLES: Record<string, string[]> = {
  "Le prix": ["Le Wi-Fi à petit prix", "Internet pour tous les budgets", "Un forfait, un petit prix", "Surfez sans vous ruiner", "Payez ce que vous consommez"],
  "La vitesse": ["Wi-Fi haut débit", "Ça charge tout de suite", "La connexion qui suit", "Rapide, du matin au soir", "Fini les vidéos qui bloquent"],
  "Le moment": ["Connecté ce soir", "Le week-end en ligne", "Votre pause connectée", "En ligne à toute heure", "Le match en direct"],
  "Le lieu": ["Le Wi-Fi du quartier", "Internet au coin de la rue", "Ici, on capte", "Connectés chez nous", "Votre point Wi-Fi"],
  "La simplicité": ["Un ticket, et c'est parti", "Connectez-vous en une minute", "Sans abonnement", "Achetez, entrez le code", "Internet sans complication"],
};

export const BRIEFS = [
  "Achetez votre ticket par Mobile Money et connectez-vous aussitôt.",
  "Des forfaits courts ou longs, payables depuis votre téléphone.",
  "Choisissez la durée, payez, recevez votre code.",
  "Une connexion stable pour étudier, travailler et vous divertir.",
  "Aucun abonnement : vous payez seulement quand vous en avez besoin.",
  "Appels, vidéos et réseaux sociaux sans entamer vos données mobiles.",
];

export const BADGES = ["Nouveau", "Promo", "-20 %", "Offre spéciale", "Gratuit 30 min", "Ouvert 24h/24", "Bonus fidélité"];

export type Unit = "cm" | "mm" | "m" | "px";
export interface Size { name: string; w: number; h: number; unit: Unit }

const s = (name: string, w: number, h: number, unit: Unit): Size => ({ name, w, h, unit });
export const SIZES: Size[] = [
  s("Statut WhatsApp / Story", 1080, 1920, "px"), s("Publication carrée", 1080, 1080, "px"), s("Publication portrait 4:5", 1080, 1350, "px"),
  s("Couverture Facebook", 1640, 624, "px"), s("Écran TV / vidéo 16:9", 1920, 1080, "px"), s("Bannière web 3:1", 1500, 500, "px"),
  s("Photo de profil", 800, 800, "px"), s("Carte de visite", 85, 55, "mm"), s("A6 — prospectus", 10.5, 14.8, "cm"), s("A5 — flyer", 14.8, 21, "cm"),
  s("Flyer DL / chevalet", 9.9, 21, "cm"), s("A4 — affiche", 21, 29.7, "cm"), s("A3 — affiche", 29.7, 42, "cm"), s("A2 — grande affiche", 42, 59.4, "cm"),
  s("A1 — grande affiche", 59.4, 84.1, "cm"), s("A0 — très grande affiche", 84.1, 118.9, "cm"), s("Affiche 40 × 60 cm", 40, 60, "cm"),
  s("Autocollant vitrine 20 × 20", 20, 20, "cm"), s("Kakémono / roll-up 85 × 200", 85, 200, "cm"), s("Bâche 1 × 0,5 m", 1, 0.5, "m"),
  s("Bâche 1,5 × 1 m", 1.5, 1, "m"), s("Bâche 2 × 1 m", 2, 1, "m"), s("Banderole 3 × 0,8 m", 3, 0.8, "m"), s("Bâche 3 × 2 m", 3, 2, "m"), s("Bâche 4 × 3 m", 4, 3, "m"),
];

export type Orientation = "Auto" | "Portrait" | "Paysage";

export function orient(size: Size, o: Orientation): Size {
  const swap = (o === "Portrait" && size.w > size.h) || (o === "Paysage" && size.h > size.w);
  return swap ? { ...size, w: size.h, h: size.w } : size;
}

export const sizeLabel = (z: Size) => `${z.w.toLocaleString("fr-FR")} × ${z.h.toLocaleString("fr-FR")} ${z.unit}`;

/** Tarifs réellement imprimés selon le mode choisi. */
export function shownTariffs(list: Tariff[], mode: TariffMode): Tariff[] {
  const on = list.filter((t) => t.on);
  const starred = on.filter((t) => t.star);
  if (mode === "Grille entière") return on;
  if (mode === "3 vedettes") return (starred.length ? starred : on).slice(0, 3);
  return (starred.length ? starred : on).slice(0, 1);
}
