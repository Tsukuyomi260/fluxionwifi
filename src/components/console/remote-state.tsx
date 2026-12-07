// Ligne d'état de l'accès à distance d'un routeur (tunnel VPN, coordinateur).
export function RemoteState({ vpn, coordinator }: { vpn: boolean; coordinator: boolean }) {
  if (!vpn && !coordinator) return <p className="text-[11px] text-[#6c757d]">Pas d&apos;accès à distance connu</p>;
  const dot = (label: string) => (
    <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#28a745]" /> {label}</span>
  );
  return (
    <p className="flex gap-3 text-[11px] text-[#495057]">
      {vpn && dot("FLUXIONWIFI VPN")}
      {coordinator && dot("Coordinateur")}
    </p>
  );
}
