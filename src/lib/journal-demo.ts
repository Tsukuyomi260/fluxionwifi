// Données d'exemple du journal des clients (remplacées par le serveur RADIUS plus tard).
import { DEMO_CONSOLE_ROUTERS } from "@/lib/console-demo";

const router = (i: number) => DEMO_CONSOLE_ROUTERS[i % DEMO_CONSOLE_ROUTERS.length].name;
const mac = (i: number) => ["3A:8E:55:0D:B1:01", "E6:27:36:22:41:A6", "48:45:DA:C2:41:60", "36:F6:CD:90:70:FC", "F4:E9:D4:58:22:22", "86:93:5A:60:00:45"][i % 6];
const PROFILES = ["Illimité-30D", "Illimité-Promotion-1D", "30GB-30D"];
const CODES = ["DEVC", "LUCL", "KUBA", "KUL8", "RMP2", "XLX2"];

/** Jour d'exemple : 0 = aujourd'hui. */
export const dayLabel = (ago: number) => `${String(7 + (ago > 6 ? 30 - ago : -ago)).padStart(2, "0")}/${ago > 6 ? "11" : "12"}`;

export interface Connection { code: string; profile: string; mac: string; ip: string; router: string; ago: number; start: string; minutes: number; down: number; up: number; online: boolean }

export const CONNECTIONS: Connection[] = Array.from({ length: 36 }, (_, i) => ({
  code: CODES[i % CODES.length],
  profile: PROFILES[i % PROFILES.length],
  mac: mac(i),
  ip: `10.0.0.${3 + (i % 40)}`,
  router: router(i),
  ago: Math.floor(i / 5),
  start: `${String(21 - ((i * 3) % 15)).padStart(2, "0")}:${String((i * 17) % 60).padStart(2, "0")}`,
  minutes: 4 + ((i * 37) % 190),
  down: 2 + ((i * 113) % 900),
  up: 1 + ((i * 29) % 90),
  online: i < 3,
}));

export interface Refusal { ago: number; time: string; code: string; mac: string; router: string; reason: string }

const REASONS = [
  "Mot de passe saisi incorrect (le ticket en place correspond bien à la vente)",
  "Quota épuisé (temps ou volume)",
  "Validité échue",
  "Ticket déjà en cours d'utilisation sur un autre appareil",
  "Code inexistant",
];

export const REFUSALS: Refusal[] = Array.from({ length: 24 }, (_, i) => ({
  ago: Math.floor(i / 4),
  time: `${String(19 - ((i * 5) % 13)).padStart(2, "0")}:${String((i * 23) % 60).padStart(2, "0")}`,
  code: CODES[(i + 2) % CODES.length],
  mac: mac(i + 1),
  router: router(i + 1),
  reason: REASONS[(i * i + i) % REASONS.length],
}));

export const CATEGORY_COLOR: Record<string, string> = {
  "Réseaux sociaux": "#2a78d6",
  "Autres sites": "#d3d3cf",
  "Recherche et outils": "#eda100",
  "Messagerie": "#1baf7a",
  "Vidéo et musique": "#eb6834",
  "Système et publicité": "#898781",
};

export interface Site { domain: string; category: string; hits: number; clients: number }

export const SITES: Site[] = [
  { domain: "tiktokv.com", category: "Réseaux sociaux", hits: 1102, clients: 7 },
  { domain: "tiktokcdn.com", category: "Réseaux sociaux", hits: 981, clients: 7 },
  { domain: "facebook.com", category: "Réseaux sociaux", hits: 667, clients: 8 },
  { domain: "googleapis.com", category: "Recherche et outils", hits: 546, clients: 9 },
  { domain: "google.cn", category: "Autres sites", hits: 533, clients: 3 },
  { domain: "whatsapp.net", category: "Messagerie", hits: 490, clients: 8 },
  { domain: "google.com", category: "Recherche et outils", hits: 375, clients: 8 },
  { domain: "transsion-os.com", category: "Autres sites", hits: 338, clients: 3 },
  { domain: "akamai.net", category: "Autres sites", hits: 214, clients: 6 },
  { domain: "youtube.com", category: "Vidéo et musique", hits: 205, clients: 5 },
  { domain: "instagram.com", category: "Réseaux sociaux", hits: 169, clients: 2 },
  { domain: "doubleclick.net", category: "Système et publicité", hits: 152, clients: 6 },
];

export const PER_DAY = [68, 97, 69, 75, 97, 81, 21];
export const PER_HOUR = [6, 4, 2, 4, 4, 22, 44, 34, 48, 46, 33, 28, 36, 43, 40, 44, 45, 66, 58, 48, 24, 16, 3, 5];
