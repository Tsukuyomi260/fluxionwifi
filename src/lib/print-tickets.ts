// Impression d'une planche de tickets : trois styles (classique, jeton rond, carte).

export type TicketStyle = "classique" | "jeton" | "carte";
export const TICKET_STYLES: { id: TicketStyle; name: string; desc: string }[] = [
  { id: "classique", name: "Classique", desc: "Cadre en pointillés, 4 par ligne." },
  { id: "jeton", name: "Jeton", desc: "Rond, double anneau, le code au centre." },
  { id: "carte", name: "Carte", desc: "Bandeau de couleur avec le forfait et le prix." },
];

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const CSS: Record<TicketStyle, string> = {
  classique: ".t{border:1px dashed #444;border-radius:3mm;padding:3mm;text-align:center;break-inside:avoid}.t b,.t small{display:block;font-size:10px}.t span{display:block;font:700 18px 'Courier New',monospace;margin:2mm 0;letter-spacing:2px}",
  jeton: ".t{aspect-ratio:1;border-radius:50%;border:1.2mm double #0b3a8f;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;break-inside:avoid;background:radial-gradient(circle,#fff 55%,#e8efff)}.t b{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#0b3a8f;max-width:70%}.t span{font:700 15px 'Courier New',monospace;margin:1.5mm 0;letter-spacing:1.5px}.t small{font-size:9px;color:#444}",
  carte: ".t{border:1px solid #1d4ed8;border-radius:2mm;overflow:hidden;text-align:center;break-inside:avoid}.t b{display:block;background:#1d4ed8;color:#fff;font-size:10px;padding:1.5mm}.t span{display:block;font:700 17px 'Courier New',monospace;margin:3mm 0 1mm;letter-spacing:2px}.t small{display:block;font-size:10px;color:#444;padding-bottom:2mm}",
};

export function printTickets(plan: string, price: number, codes: string[], style: TicketStyle = "classique") {
  const tickets = codes
    .map((code) => `<div class="t"><b>${esc(plan)}</b><span>${esc(code)}</span><small>${price.toLocaleString("fr-FR")} FC</small></div>`)
    .join("");
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 60000);
  };
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><style>@page{margin:8mm}body{margin:0;font-family:Arial,sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}${CSS[style]}</style>${tickets}`;
  document.body.appendChild(frame);
}
