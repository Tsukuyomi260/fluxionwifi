// Palettes et styles du Studio.

export interface PaletteItem {
  name: string;
  colors: [string, string, string];
  pro?: boolean;
}

export const palettes: PaletteItem[] = [
  { name: "Mes couleurs", colors: ["#F59E0B", "#F97316", "#EF4444"] },
  { name: "Nuit & or", colors: ["#1E1B4B", "#F59E0B", "#EF4444"] },
  { name: "FLUXIONWIFI", colors: ["#2B7FFF", "#6366F1", "#2B7FFF"] },
  { name: "Wax", colors: ["#F97316", "#EF4444", "#F59E0B"] },
  { name: "Savane", colors: ["#D97706", "#92400E", "#F59E0B"], pro: true },
  { name: "Lagune", colors: ["#2563EB", "#06B6D4", "#0EA5E9"] },
  { name: "Corail", colors: ["#EC4899", "#F43F5E", "#FB7185"] },
  { name: "Soleil (Impression)", colors: ["#FACC15", "#F59E0B", "#EF4444"] },
  { name: "Bleu & jaune (Impression)", colors: ["#2563EB", "#3B82F6", "#FACC15"], pro: true },
  { name: "Néon", colors: ["#A855F7", "#EC4899", "#06B6D4"] },
  { name: "Menthe", colors: ["#10B981", "#34D399", "#6EE7B7"] },
  { name: "Forêt", colors: ["#065F46", "#10B981", "#34D399"], pro: true },
  { name: "Royal", colors: ["#7C3AED", "#EC4899", "#F472B6"] },
  { name: "Encre & orange", colors: ["#6B7280", "#D97706", "#F59E0B"], pro: true },
  { name: "Tomate", colors: ["#EF4444", "#F97316", "#DC2626"] },
  { name: "Citron (clair)", colors: ["#FACC15", "#FDE68A", "#EF4444"] },
  { name: "Cobalt", colors: ["#1D4ED8", "#2563EB", "#EF4444"] },
  { name: "Framboise", colors: ["#DB2777", "#EC4899", "#F472B6"] },
  { name: "Émeraude", colors: ["#059669", "#10B981", "#FACC15"], pro: true },
  { name: "Mandarine", colors: ["#EA580C", "#F97316", "#FB923C"] },
  { name: "Kraft (clair)", colors: ["#D97706", "#F59E0B", "#FDE68A"], pro: true },
  { name: "Sable (clair)", colors: ["#92400E", "#D4A574", "#FDE68A"], pro: true },
  { name: "Pastel (clair)", colors: ["#F9A8D4", "#C4B5FD", "#A5F3FC"], pro: true },
  { name: "Papier (clair)", colors: ["#1E293B", "#475569", "#EF4444"] },
];

export type Family = "Prix géant" | "Enseigne peinte" | "Lumière profonde" | "Devant le titre";

export const STYLES: { name: string; family: Family; tags: string[] }[] = [
  ...["Prix géant", "Diagonale", "Prix vertical", "Trio de prix", "Escalier", "Pastille", "Soldes", "Rayures", "Damier", "Ruban", "Flèche"].map((name) => ({ name, family: "Prix géant" as Family, tags: [] as string[] })),
  ...["Enseigne peinte", "Étiquette", "Tampon", "Bulle BD", "Affichette", "Sticker"].map((name) => ({ name, family: "Enseigne peinte" as Family, tags: [] as string[] })),
  ...["Lumière profonde", "Signal", "Chrono", "Mur de prix"].map((name) => ({ name, family: "Lumière profonde" as Family, tags: [] as string[] })),
  ...["Devant le titre", "Couverture", "Duotone", "Aurore", "Nuée de signal", "Ticket d'or", "Enseigne néon", "Trame photo", "Soie numérique", "Kente", "Ville isométrique", "Typo 3D", "Rétro 80", "Interférences", "Art déco", "Papier découpé", "Topographie", "Botanique", "Ardoise", "Pop BD", "Glitch", "Une de magazine", "Réseau maillé", "Bauhaus", "Suisse"].map((name) => ({ name, family: "Devant le titre" as Family, tags: [] as string[] })),
];

export const TAGS: Record<string, string[]> = {
  Wow: ["Aurore", "Nuée de signal", "Ticket d'or", "Enseigne néon"],
  Moderne: ["Duotone", "Suisse", "Bauhaus", "Couverture"],
  Afrique: ["Kente"],
  Luxe: ["Art déco", "Ticket d'or"],
  Nuit: ["Enseigne néon", "Aurore", "Lumière profonde"],
  Naturel: ["Botanique", "Topographie", "Papier découpé"],
  Doux: ["Soie numérique", "Aurore"],
  "3D": ["Typo 3D", "Ville isométrique"],
  Tech: ["Réseau maillé", "Glitch", "Interférences", "Signal"],
  "Art génératif": ["Topographie", "Réseau maillé", "Nuée de signal"],
  "Op-art": ["Rayures", "Damier", "Interférences"],
  Rétro: ["Rétro 80", "Pop BD", "Art déco"],
  Fun: ["Sticker", "Bulle BD", "Pop BD", "Tampon"],
  Éditorial: ["Une de magazine", "Couverture", "Suisse"],
  Minimal: ["Suisse", "Étiquette", "Affichette"],
};
for (const [tag, names] of Object.entries(TAGS)) for (const n of names) STYLES.find((x) => x.name === n)?.tags.push(tag);

export const FILTERS = ["Tous", "Prix géant", "Enseigne peinte", "Lumière profonde", "Devant le titre", ...Object.keys(TAGS)];
export const LIGHTS = ["Aucune", "Douce", "Intense"] as const;
