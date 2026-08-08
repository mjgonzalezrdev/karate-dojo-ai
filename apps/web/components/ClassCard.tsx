"use client";

import { Flame, Dumbbell, Swords, Target, Download } from "lucide-react";
import type { ClaseDojoValidada } from "@dojo/agent-core";

interface ClassCardProps {
  clase: ClaseDojoValidada;
  onExportPDF?: () => void;
}

const ICONOS = {
  jumbiUndo: Flame,
  hojoUndo: Dumbbell,
  kihonKata: Swords,
  bloquePrincipal: Target,
};

const TITULOS_BLOQUE = {
  jumbiUndo: "1. Jumbi Undo",
  hojoUndo: "2. Hojo Undo",
  kihonKata: "3. Kihon Kata",
  bloquePrincipal: "4. Bloque Principal",
};

export default function ClassCard({ clase, onExportPDF }: ClassCardProps) {
  const bloqueKeys = ["jumbiUndo", "hojoUndo", "kihonKata", "bloquePrincipal"] as const;

  return (
    <div id="class-card-export" className="w-full max-w-3xl mx-auto space-y-4">
      {/* Cabecera */}
      <div className="rounded-xl border border-dojo-border bg-dojo-panel p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Clase — {clase.metadata.mesTemporada} · {clase.metadata.faseMacrociclo.replace(/-/g, " ")}
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              {clase.metadata.estilo} ({clase.metadata.linea}) · {clase.metadata.publico} · Nivel {clase.metadata.nivel}
            </p>
          </div>
          {onExportPDF && (
            <button
              onClick={onExportPDF}
              className="flex items-center gap-2 rounded-lg bg-dojo-accent hover:bg-dojo-accentHover px-3 py-2 text-sm font-medium text-white transition-colors"
            >
              <Download size={16} /> Exportar PDF
            </button>
          )}
        </div>
        <p className="text-xs text-zinc-500 mt-3">
          Duración total: {clase.metadata.duracionTotalMinutos} min · Objetivo: {clase.metadata.objetivoPrincipal}
        </p>
      </div>

      {/* Bloques */}
      {bloqueKeys.map((key) => {
        const bloque = clase.bloques[key];
        const Icon = ICONOS[key];
        return (
          <div key={key} className="rounded-xl border border-dojo-border bg-dojo-panel p-5">
            <div className="flex items-center gap-2 mb-2">
              <Icon size={18} className="text-dojo-accent" />
              <h3 className="font-semibold text-white">{TITULOS_BLOQUE[key]}</h3>
              <span className="ml-auto text-xs text-zinc-500">{bloque.duracionMinutos} min</span>
            </div>
            <p className="text-sm font-medium text-zinc-300 mb-2">{bloque.titulo}</p>
            <p className="text-sm text-zinc-400 mb-3">{bloque.descripcion}</p>
            <ul className="space-y-1">
              {bloque.ejercicios.map((ej, i) => (
                <li key={i} className="text-sm text-zinc-300 flex gap-2">
                  <span className="text-dojo-accent">•</span> {ej}
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {/* Notas del macrociclo */}
      <div className="rounded-xl border border-dojo-border bg-dojo-slate/20 p-4">
        <p className="text-xs text-zinc-400">
          <span className="text-dojo-accent font-medium">Nota de temporada: </span>
          {clase.notasMonitor}
        </p>
      </div>
    </div>
  );
}
