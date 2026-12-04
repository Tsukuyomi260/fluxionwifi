"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Affiche le contenu à une largeur « ordinateur » et le réduit sur les petits écrans :
 * les colonnes restent côte à côte sur téléphone (on peut zoomer avec deux doigts).
 */
export function FitWidth({ width = 820, children }: { width?: number; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setZoom(Math.min(1, entry.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className="w-full">
      <div style={zoom < 1 ? { width, zoom } : undefined}>{children}</div>
    </div>
  );
}
