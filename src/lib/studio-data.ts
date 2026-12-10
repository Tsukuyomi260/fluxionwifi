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

// Chaque style appartient à une seule famille, qui sert aussi de filtre.
const S = (name: string, family: string, desc: string) => ({ name, family, desc });

export const STYLES: { name: string; family: string; desc: string }[] = [
  S("Prix géant", "Prix géant", "Deux aplats et un prix immense, lisible de très loin"),
  S("Diagonale", "Prix géant", "Deux couleurs coupées en biais, le prix sur la ligne"),
  S("Prix vertical", "Prix géant", "Le prix dressé sur toute la hauteur, en colonne"),
  S("Trio de prix", "Prix géant", "Vos forfaits côte à côte, un bloc de couleur chacun"),
  S("Escalier", "Prix géant", "Les forfaits montent comme des marches"),
  S("Pastille", "Prix géant", "Un grand disque pour le prix, des ondes autour"),
  S("Soldes", "Prix géant", "Bandes de promotion, prix jaune ombré, bord de coupon"),
  S("Rayures", "Prix géant", "Rayures vives, prix dans un cadre épais"),
  S("Damier", "Prix géant", "Carreaux de couleur, prix dans une case blanche"),
  S("Ruban", "Prix géant", "Un ruban plié traverse l'affiche avec le prix"),
  S("Flèche", "Prix géant", "Une grande flèche mène du prix au QR code"),
  S("Enseigne peinte", "Enseigne peinte", "Panneau peint à la main : aplats vifs, contours noirs"),
  S("Étiquette", "Enseigne peinte", "Étiquette de prix accrochée, cadre et clous"),
  S("Tampon", "Enseigne peinte", "Le prix frappé au tampon sur papier kraft"),
  S("Bulle BD", "Enseigne peinte", "Trame de points et bulle de bande dessinée"),
  S("Affichette", "Enseigne peinte", "Carton fluo écrit au marqueur, scotché au mur"),
  S("Sticker", "Enseigne peinte", "Gros autocollant à bord blanc"),
  S("Lumière profonde", "Lumière profonde", "Anneau lumineux, reflet au sol, prix en néon"),
  S("Signal", "Lumière profonde", "Barres de réseau en néon qui montent jusqu'au prix"),
  S("Chrono", "Lumière profonde", "Cadran lumineux : la durée et le prix"),
  S("Mur de prix", "Lumière profonde", "Le prix répété en filets, un seul allumé"),
  S("Devant le titre", "Devant le titre", "Une silhouette ou votre photo devant un titre géant"),
  S("Couverture", "Devant le titre", "Façon couverture : grand titre, prix en pastille"),
  S("Duotone", "Devant le titre", "Votre photo en deux couleurs, le prix par-dessus"),
  S("Aurore", "Moderne", "Verre dépoli sur un halo de couleurs"),
  S("Nuée de signal", "Wow", "Un nuage de points lumineux"),
  S("Ticket d'or", "Luxe", "Un ticket géant doré"),
  S("Enseigne néon", "Nuit", "Néon sur mur de briques"),
  S("Trame photo", "Wow", "Points d'imprimerie de tailles variables"),
  S("Soie numérique", "Art génératif", "Fils de soie qui ondulent"),
  S("Kente", "Afrique", "Tissage géométrique aux couleurs vives"),
  S("Ville isométrique", "3D", "Quartier en 3D et tour relais"),
  S("Typo 3D", "3D", "Titre en relief"),
  S("Rétro 80", "Rétro", "Soleil couchant, grille infinie, titre chromé"),
  S("Interférences", "Op-art", "Deux ondes Wi-Fi qui se croisent"),
  S("Art déco", "Luxe", "Noir et or, rayons décoratifs"),
  S("Papier découpé", "Doux", "Couches de papier et ombres douces"),
  S("Topographie", "Naturel", "Courbes de niveau d'un relief"),
  S("Botanique", "Naturel", "Feuillages"),
  S("Ardoise", "Naturel", "Menu écrit à la craie"),
  S("Pop BD", "Fun", "Trame de points, éclat, contours épais"),
  S("Glitch", "Nuit", "Décalage de couleurs et lignes de balayage"),
  S("Une de magazine", "Éditorial", "Votre Wi-Fi en couverture de magazine"),
  S("Réseau maillé", "Tech", "Points d'accès reliés en constellation"),
  S("Bauhaus", "Minimal", "Formes primaires sur une grille"),
  S("Suisse", "Minimal", "Grille stricte, chiffre géant, rouge et noir"),
];

export const FILTERS = ["Tous", "Prix géant", "Enseigne peinte", "Lumière profonde", "Devant le titre", "Wow", "Moderne", "Afrique", "Luxe", "Nuit", "Naturel", "Doux", "3D", "Tech", "Art génératif", "Op-art", "Rétro", "Fun", "Éditorial", "Minimal"];
export const LIGHTS = ["Aucune", "Douce", "Intense"] as const;
