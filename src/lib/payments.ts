// Agrégateurs de paiement proposés, dans l'ordre souhaité par le client.

export const AGGREGATORS: { name: string; secrets: string[] }[] = [
  { name: "Money Fusion", secrets: ["Clé API Money Fusion (secrète)"] },
  { name: "FlexPay", secrets: ["Code marchand FlexPay", "Jeton FlexPay (secret)"] },
  { name: "Fondeka", secrets: ["Clé API Fondeka (secrète)"] },
  { name: "SebPay", secrets: ["Clé API SebPay (secrète)"] },
  { name: "Moneroo", secrets: ["Clé Secrète Moneroo"] },
];

export const DEFAULT_AGGREGATOR = AGGREGATORS[0].name;
