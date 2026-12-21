// Portail captif : comptes clients, forfaits et paiements (démonstration, partagés avec l'espace revendeur).

export interface CaptiveClient { id: string; name: string; phone: string; total: number; used: number; lastSeen: string; site: string; unlimited?: string } // unlimited : forfait illimité actif
export interface Plan { id: string; name: string; hours: number; gb: number; price: number; shown: boolean } // gb = 0 : illimité
export interface Payment { id: string; client: string; phone: string; planId: string; reference: string; at: string }

export const CLIENTS_KEY = "fluxion-captive-clients";
export const PLANS_KEY = "fluxion-captive-plans";

export const DEMO_CLIENTS: CaptiveClient[] = [
  { id: "c1", name: "Client Exemple A", phone: "0990000001", total: 0, used: 1.36, lastSeen: "il y a 21 h", site: "Routeur Kinshasa" },
  { id: "c2", name: "Client Exemple B", phone: "0990000002", total: 2.49, used: 0, lastSeen: "il y a 1 j", site: "Site Gombe" },
  { id: "c3", name: "Client Exemple C", phone: "0990000003", total: 6, used: 0.61, lastSeen: "il y a 1 j", site: "Routeur Kinshasa" },
  { id: "c4", name: "Client Exemple D", phone: "0990000004", total: 1, used: 0, lastSeen: "il y a 2 j", site: "Site Limete" },
];

export const DEMO_PLANS: Plan[] = [
  { id: "p1", name: "Illimité-1J", hours: 24, gb: 0, price: 2000, shown: true },
  { id: "p2", name: "Illimité-7J", hours: 168, gb: 0, price: 12500, shown: true },
  { id: "p3", name: "Illimité-30J", hours: 720, gb: 0, price: 25000, shown: true },
  { id: "p4", name: "1Go-24H", hours: 24, gb: 1, price: 1500, shown: true },
  { id: "p5", name: "5Go-30J", hours: 720, gb: 5, price: 10000, shown: true },
  { id: "p6", name: "10Go-30J", hours: 720, gb: 10, price: 12500, shown: true },
];

export const DEMO_PAYMENTS: Payment[] = [
  { id: "y1", client: "Client Exemple B", phone: "0990000002", planId: "p4", reference: "REF-000123", at: "20/12/2026 18:04" },
];

export const DURATIONS: [number, string][] = [[1, "1 heure"], [3, "3 heures"], [24, "1 jour"], [48, "2 jours"], [96, "4 jours"], [168, "7 jours"], [720, "30 jours"], [0, "Sans limite de durée"]];

export const remaining = (c: CaptiveClient) => Math.max(0, +(c.total - c.used).toFixed(2));
export const addPlan = (c: CaptiveClient, p: Plan): CaptiveClient => (p.gb ? { ...c, total: +(c.total + p.gb).toFixed(2) } : { ...c, unlimited: p.name });
export const balanceText = (c: CaptiveClient) => (c.unlimited ? `Illimité (${c.unlimited})` : gbText(remaining(c)));
export const gbText = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} Go`;
export const planDetail = (p: Plan) => `${p.gb ? gbText(p.gb) : "Illimité"} · ${DURATIONS.find(([h]) => h === p.hours)?.[1] ?? `${p.hours} h`}`;

// Recharges : un client peut être débité d'une recharge dans les 24 h qui suivent.
export interface Recharge { id: string; clientId: string; clientName: string; planName: string; gb: number; price: number; cost: number; by: "owner" | "reseller"; at: string; withdrawn?: boolean }
export const RECHARGES_KEY = "fluxion-captive-recharges";
export const WITHDRAW_MS = 24 * 3_600_000;
export const withdrawable = (r: Recharge, now: number) => !r.withdrawn && now - Date.parse(r.at) <= WITHDRAW_MS;
export const withdrawLeft = (r: Recharge, now: number) => {
  const m = Math.max(0, Math.floor((WITHDRAW_MS - (now - Date.parse(r.at))) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : `${m} min`;
};
/** Raison pour laquelle le retrait est impossible, ou null s'il est permis. */
export function withdrawBlock(c: CaptiveClient | undefined, r: Recharge, now: number): string | null {
  if (r.withdrawn) return "Cette recharge est déjà retirée.";
  if (now - Date.parse(r.at) > WITHDRAW_MS) return "Le délai de 24 h est dépassé.";
  if (!c) return "Le compte du client n'existe plus.";
  if (r.gb && remaining(c) < r.gb) return `Le client a déjà consommé une partie de ces ${gbText(r.gb)}.`;
  return null;
}
export const withdrawPlan = (c: CaptiveClient, r: Recharge): CaptiveClient =>
  r.gb ? { ...c, total: +Math.max(c.used, c.total - r.gb).toFixed(2) } : c.unlimited === r.planName ? { ...c, unlimited: undefined } : c;
