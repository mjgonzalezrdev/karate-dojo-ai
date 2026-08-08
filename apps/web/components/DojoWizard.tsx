"use client";

import { useState } from "react";
import VoiceInput from "./VoiceInput";
import type {
  DatosEntrevistaClase,
  ConfiguracionDojo,
  PublicoObjetivo,
  NivelAlumno,
  NivelFatiga,
  MesTemporada,
} from "@dojo/agent-core";

const PUBLICOS: PublicoObjetivo[] = ["Infantil", "Juvenil", "Adulto", "Competicion", "Mixto"];
const NIVELES: NivelAlumno[] = ["Iniciacion", "Kyu-Bajo", "Kyu-Alto", "Dan", "Mixto"];
const FATIGAS: NivelFatiga[] = ["Baja", "Media", "Alta", "Fatiga-Escolar-Laboral"];
const MESES: MesTemporada[] = [
  "Septiembre", "Octubre", "Noviembre", "Diciembre",
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
];
const EQUIPAMIENTOS = ["Balón medicinal", "Goma elástica", "Kettlebell", "Peso corporal", "Bastón"];

interface DojoWizardProps {
  configuracionDojo: ConfiguracionDojo;
  onGenerar: (entrevista: DatosEntrevistaClase) => void;
  cargando: boolean;
}

export default function DojoWizard({ configuracionDojo, onGenerar, cargando }: DojoWizardProps) {
  const [publico, setPublico] = useState<PublicoObjetivo>("Juvenil");
  const [nivel, setNivel] = useState<NivelAlumno>("Mixto");
  const [fatiga, setFatiga] = useState<NivelFatiga>("Media");
  const [duracionMinutos, setDuracionMinutos] = useState(60);
  const [mes, setMes] = useState<MesTemporada>(mesActualPorDefecto());
  const [objetivoPrincipal, setObjetivoPrincipal] = useState("");
  const [equipamientoDisponible, setEquipamientoDisponible] = useState<string[]>(["Peso corporal"]);
  const [notasLibres, setNotasLibres] = useState("");

  function mesActualPorDefecto(): MesTemporada {
    const nombres: MesTemporada[] = [
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
      "Julio", "Agosto" as MesTemporada, "Septiembre", "Octubre", "Noviembre", "Diciembre",
    ];
    const idx = new Date().getMonth();
    const val = nombres[idx];
    return (MESES.includes(val) ? val : "Septiembre") as MesTemporada;
  }

  function toggleEquipo(eq: string) {
    setEquipamientoDisponible((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]
    );
  }

  function handleSubmit() {
    if (!objetivoPrincipal.trim()) return;
    onGenerar({
      publico,
      nivel,
      fatiga,
      duracionMinutos,
      objetivoPrincipal,
      mes,
      equipamientoDisponible,
      notasLibres,
    });
  }

  return (
    <div className="w-full max-w-2xl mx-auto rounded-xl border border-dojo-border bg-dojo-panel p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Entrevista previa del Dojo</h1>
        <p className="text-sm text-zinc-400">
          {configuracionDojo.estilo} · Línea {configuracionDojo.linea}
        </p>
      </div>

      <Campo label="Público objetivo">
        <Selector opciones={PUBLICOS} valor={publico} onChange={(v) => setPublico(v as PublicoObjetivo)} />
      </Campo>

      <Campo label="Nivel del grupo">
        <Selector opciones={NIVELES} valor={nivel} onChange={(v) => setNivel(v as NivelAlumno)} />
      </Campo>

      <Campo label="Estado de fatiga (escolar/laboral) del grupo">
        <Selector opciones={FATIGAS} valor={fatiga} onChange={(v) => setFatiga(v as NivelFatiga)} />
      </Campo>

      <Campo label="Mes de temporada">
        <Selector opciones={MESES} valor={mes} onChange={(v) => setMes(v as MesTemporada)} />
      </Campo>

      <Campo label={`Duración de la clase: ${duracionMinutos} min`}>
        <input
          type="range"
          min={30}
          max={120}
          step={5}
          value={duracionMinutos}
          onChange={(e) => setDuracionMinutos(Number(e.target.value))}
          className="w-full accent-dojo-accent"
        />
      </Campo>

      <Campo label="Equipamiento disponible">
        <div className="flex flex-wrap gap-2">
          {EQUIPAMIENTOS.map((eq) => (
            <button
              key={eq}
              type="button"
              onClick={() => toggleEquipo(eq)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                equipamientoDisponible.includes(eq)
                  ? "border-dojo-accent bg-dojo-accent/20 text-dojo-accent"
                  : "border-dojo-border text-zinc-400 hover:border-zinc-500"
              }`}
            >
              {eq}
            </button>
          ))}
        </div>
      </Campo>

      <Campo label="Objetivo principal de la clase">
        <textarea
          value={objetivoPrincipal}
          onChange={(e) => setObjetivoPrincipal(e.target.value)}
          placeholder='Ej: "Preparación examen Kyu - Seiyunchin" o "Kumite ligero para competición"'
          rows={2}
          className="w-full rounded-lg border border-dojo-border bg-dojo-bg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-dojo-accent focus:outline-none"
        />
      </Campo>

      <Campo label="Notas libres (o dicta por voz desde el tatami)">
        <div className="space-y-2">
          <textarea
            value={notasLibres}
            onChange={(e) => setNotasLibres(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-dojo-border bg-dojo-bg px-3 py-2 text-sm text-zinc-100 focus:border-dojo-accent focus:outline-none"
          />
          <VoiceInput onResult={(t) => setNotasLibres((prev) => (prev ? prev + " " + t : t))} />
        </div>
      </Campo>

      <button
        onClick={handleSubmit}
        disabled={cargando || !objetivoPrincipal.trim()}
        className="w-full rounded-lg bg-dojo-accent hover:bg-dojo-accentHover disabled:opacity-40 disabled:cursor-not-allowed py-3 text-sm font-semibold text-white transition-colors"
      >
        {cargando ? "Generando clase con los agentes…" : "Generar clase"}
      </button>
    </div>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-zinc-400 mb-2">{label}</label>
      {children}
    </div>
  );
}

function Selector({
  opciones,
  valor,
  onChange,
}: {
  opciones: string[];
  valor: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map((op) => (
        <button
          key={op}
          type="button"
          onClick={() => onChange(op)}
          className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${
            valor === op
              ? "border-dojo-accent bg-dojo-accent/20 text-dojo-accent"
              : "border-dojo-border text-zinc-400 hover:border-zinc-500"
          }`}
        >
          {op.replace(/-/g, " ")}
        </button>
      ))}
    </div>
  );
}
