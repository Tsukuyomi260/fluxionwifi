// Sessions d'exemple de la Console, remplacées par la comptabilité RADIUS au back-end.

export interface DemoSession {
  code: string;
  password: string;
  profile: string;
  router: string;
  ip: string;
  mac: string;
  connectedMin: number; // durée de la session en cours
  usedMin: number; // temps consommé au total
  durationLabel: string; // durée du forfait
  usedMb: number; // total consommé
  quotaMb: number; // 0 = illimité
  downMb: number; // cette session
  upMb: number;
  rate: string;
  leftMin: number; // reste temps
  validityLeftMin: number;
  seen: string;
  sale: string;
  price: number;
  seller: string;
  firstLogin: string;
  validUntil: string;
}

const make = (
  code: string, password: string, profile: string, router: string, ip: string, mac: string,
  connectedMin: number, usedMin: number, durationLabel: string, usedMb: number, quotaMb: number,
  rate: string, leftMin: number, validityLeftMin: number, price: number, seller: string,
): DemoSession => ({
  code, password, profile, router, ip, mac, connectedMin, usedMin, durationLabel, usedMb, quotaMb,
  downMb: Math.round(usedMb * 0.88), upMb: Math.round(usedMb * 0.12), rate, leftMin, validityLeftMin,
  seen: "04/12/26 10:34", sale: "03/12/26 20:23", price, seller, firstLogin: "03/12/26 20:25", validUntil: "04/12/26 20:25",
});

export const DEMO_SESSIONS: DemoSession[] = [
  make("MRZK", "6002", "Illimité-Promotion-1D", "Site Gombe", "10.0.0.29", "EE:B8:CE:BA:0F:77", 120, 120, "1j", 246, 0, "1.2 Mb/s", 1319, 1211, 2000, "Vendeur 1"),
  make("AJTP", "4471", "Illimité-Promotion-1D", "Site Limete", "10.0.0.66", "E2:C6:6D:14:1A:02", 33, 33, "1j", 292, 0, "830 kb/s", 1406, 1407, 2000, "Vendeur 2"),
  make("LHQD", "1930", "Illimité-Promotion-1D", "Site Gombe", "10.0.0.5", "E6:27:36:22:4B:11", 74, 74, "1j", 33, 0, "30 kb/s", 1365, 1355, 2000, "Vendeur 1"),
  make("QGWM", "8812", "Illimité-Promotion-1D", "Site Limete", "10.0.0.53", "C6:3D:12:4E:19:7A", 280, 280, "1j", 18000, 0, "2.8 Mb/s", 1159, 451, 2000, "En ligne"),
  make("GVXB", "5120", "2GB-2D", "Site Gombe", "10.0.0.40", "3E:F6:CD:90:7D:FC", 297, 297, "2j", 1850, 2000, "1.1 Mb/s", 2583, 2499, 2000, "Vendeur 1"),
  make("PQDK", "7743", "Illimité-Promotion-1D", "Site Gombe", "10.0.0.3", "A2:91:0B:5C:33:18", 52, 651, "1j", 8300, 0, "640 kb/s", 788, 45, 2000, "En ligne"),
];

export const hm = (m: number) => (m >= 1440 ? `${Math.floor(m / 1440)}j${Math.floor((m % 1440) / 60)}h` : m >= 60 ? `${Math.floor(m / 60)}h${m % 60}m` : `${m}m`);
export const size = (mb: number) => (mb >= 1000 ? `${(mb / 1000).toFixed(1)} Go` : `${Math.round(mb)} Mo`);

export interface DemoRouter {
  id: string;
  name: string;
  ros: string;
  online: boolean;
  vpn: boolean;
  coordinator: boolean;
  seen: string;
}

export const DEMO_CONSOLE_ROUTERS: DemoRouter[] = [
  { id: "c1", name: "FLX-FLU-001-Site-GOMBE", ros: "7.24.5 (stable)", online: true, vpn: true, coordinator: true, seen: "à l'instant" },
  { id: "c2", name: "FLX-FLU-002-Site-LIMETE", ros: "7.24.6 (long-term)", online: true, vpn: true, coordinator: true, seen: "à l'instant" },
  { id: "c3", name: "FLX-FLU-003-Site-MATADI", ros: "7.24.6 (long-term)", online: false, vpn: true, coordinator: true, seen: "il y a 1 h" },
  { id: "c4", name: "FLX-FLU-004-Site-KOLWEZI", ros: "7.20.7 (long-term)", online: true, vpn: true, coordinator: true, seen: "à l'instant" },
  { id: "c5", name: "FLX-FLU-005-Site-GOMA", ros: "6.49.18 (stable)", online: true, vpn: false, coordinator: false, seen: "il y a 1 min" },
  { id: "c6", name: "FLX-FLU-006-Site-KISANGANI", ros: "7.23.8 (long-term)", online: true, vpn: false, coordinator: false, seen: "il y a 2 min" },
];
