// Indicatifs téléphoniques : pays de la plateforme puis autres pays fréquents.

import { getCountries } from "./currency";

const OTHERS: [string, string][] = [
  ["Afrique du Sud", "+27"], ["Angola", "+244"], ["Cap-Vert", "+238"], ["Égypte", "+20"], ["Éthiopie", "+251"],
  ["Gambie", "+220"], ["Ghana", "+233"], ["Kenya", "+254"], ["Liberia", "+231"], ["Libye", "+218"],
  ["Malawi", "+265"], ["Mauritanie", "+222"], ["Mozambique", "+258"], ["Namibie", "+264"], ["Nigeria", "+234"],
  ["Ouganda", "+256"], ["São Tomé-et-Príncipe", "+239"], ["Sierra Leone", "+232"], ["Somalie", "+252"],
  ["Soudan", "+249"], ["Soudan du Sud", "+211"], ["Tanzanie", "+255"], ["Zambie", "+260"], ["Zimbabwe", "+263"],
  ["Belgique", "+32"], ["Canada", "+1"], ["France", "+33"], ["Haïti", "+509"], ["Liban", "+961"], ["Suisse", "+41"],
  ["Chine", "+86"], ["Émirats arabes unis", "+971"],
];

export function getDialCodes(): { name: string; prefix: string }[] {
  return [
    ...getCountries().map((c) => ({ name: c.name, prefix: c.phonePrefix })),
    ...OTHERS.map(([name, prefix]) => ({ name, prefix })),
  ];
}
