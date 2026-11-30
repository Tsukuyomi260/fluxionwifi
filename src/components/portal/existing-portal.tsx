"use client";

import { useEffect, useState } from "react";
import { Check, FileUp, Plus, Trash2, X } from "lucide-react";

const KEY = "fluxion-existing-portals";

interface ImportedPortal {
  id: string;
  name: string;
  file: string;
  sizeKb: number;
  active: boolean;
}

/** Ajout d'un portail captif déjà existant (archive .zip ou page login.html). */
export function ExistingPortal() {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<ImportedPortal[]>([]);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        setList(JSON.parse(localStorage.getItem(KEY) || "[]"));
      } catch {
        /* stockage indisponible */
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  function save(next: ImportedPortal[]) {
    setList(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* stockage indisponible */
    }
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setError("Choisissez le fichier de votre portail.");
    if (!/\.(zip|html?)$/i.test(file.name)) return setError("Formats acceptés : .zip ou .html.");
    if (file.size > 10 * 1024 * 1024) return setError("Fichier trop lourd (10 Mo maximum).");
    save([...list, { id: `${list.length}-${file.name}`, name: name.trim() || file.name, file: file.name, sizeKb: Math.ceil(file.size / 1024), active: false }]);
    setName("");
    setFile(null);
    setError(null);
  }

  const input = "w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none";

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/10">
        <Plus className="h-3.5 w-3.5" /> Ajouter un portail existant
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#1F2937] bg-[#111827] p-5 text-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-amber-300">Ajouter un portail existant</h3>
              <button type="button" aria-label="Fermer" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 text-xs text-slate-400">Importez le portail que vous utilisez déjà. Il sera publié sur vos routeurs à la place de nos modèles.</p>
            <form onSubmit={add} className="mt-4 space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du portail (facultatif)" className={input} />
              <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-[#334155] p-6 text-center hover:border-amber-400">
                <FileUp className="h-6 w-6 text-slate-400" />
                <span className="text-xs text-slate-300">{file ? file.name : "Choisir un fichier .zip ou login.html"}</span>
                <input type="file" accept=".zip,.html,.htm" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(null); }} />
              </label>
              {error && <p className="text-xs text-red-400">{error}</p>}
              <button className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-black hover:bg-amber-300">Ajouter ce portail</button>
            </form>

            <p className="mt-5 text-xs font-bold uppercase tracking-wide text-slate-500">Vos portails importés</p>
            {list.length === 0 ? (
              <p className="py-3 text-xs text-slate-500">Aucun portail importé.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {list.map((p) => (
                  <li key={p.id} className="flex items-center gap-2 rounded-xl border border-[#334155] bg-[#1E293B] px-3 py-2.5 text-xs">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{p.name}</span>
                      <span className="text-slate-400">{p.file} · {p.sizeKb} Ko</span>
                    </span>
                    <button type="button" onClick={() => save(list.map((x) => ({ ...x, active: x.id === p.id })))} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold ${p.active ? "bg-emerald-500" : "border border-[#475569] text-slate-300"}`}>
                      {p.active && <Check className="h-3 w-3" />} {p.active ? "Actif" : "Utiliser"}
                    </button>
                    <button type="button" aria-label="Supprimer" onClick={() => save(list.filter((x) => x.id !== p.id))} className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-[11px] text-slate-500">L&apos;envoi du fichier vers le serveur sera actif avec la partie technique.</p>
          </div>
        </div>
      )}
    </>
  );
}
