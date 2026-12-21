// Impression d'une planche de tickets, 4 par ligne.

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function printTickets(plan: string, price: number, codes: string[]) {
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
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><style>@page{margin:8mm}body{margin:0;font-family:Arial,sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}.t{border:1px dashed #444;border-radius:3mm;padding:3mm;text-align:center;break-inside:avoid}.t b,.t small{display:block;font-size:10px}.t span{display:block;font:700 18px 'Courier New',monospace;margin:2mm 0;letter-spacing:2px}</style>${tickets}`;
  document.body.appendChild(frame);
}
