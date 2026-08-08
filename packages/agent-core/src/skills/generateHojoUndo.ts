import { EjercicioHojoUndo, NivelFatiga } from "../types";

export type AtributoObjetivo =
  | "Potencia-Multidireccional"
  | "Sistema-Alactico"
  | "Sistema-Aerobico"
  | "Rigidez-Espinal"
  | "Transferencia-Cadera"
  | "Movilidad-Correctiva";

/**
 * SKILL: generate_hojo_undo(target_attribute, fatigue_level)
 *
 * Base de conocimiento combinada (no sustituye al agente LLM, sirve como
 * capa determinista/fallback y como "grounding" que luego el
 * Hojo Undo Agent puede enriquecer vía prompt a Claude):
 *  - Loren Landow      → potencia multidireccional, estabilidad, transferencia deportiva
 *  - Joel Jamieson     → periodización energética (aláctico/aeróbico), índice de fatiga
 *  - Stuart McGill      → salud espinal, "Superstiffness", transferencia de cadera (Koshino Kaiten)
 *  - FMS / Gray Cook    → movilidad correctiva, prevención de lesiones
 */
const BANCO_EJERCICIOS: Record<AtributoObjetivo, EjercicioHojoUndo[]> = {
  "Potencia-Multidireccional": [
    {
      nombre: "Lanzamiento lateral de balón medicinal (rotacional)",
      fuenteCientifica: "Landow",
      atributoTrabajado: "Potencia multidireccional / transferencia a giro de cadera",
      series: "3",
      repeticiones: "5 por lado",
      descansoSegundos: 60,
      equipamiento: "Balón medicinal",
      notaTecnica: "Priorizar velocidad de ejecución sobre carga; parar la serie ante pérdida de potencia.",
    },
    {
      nombre: "Saltos laterales con freno (bounds)",
      fuenteCientifica: "Landow",
      atributoTrabajado: "Estabilidad frontal/lateral bajo desaceleración",
      series: "3",
      repeticiones: "4 por lado",
      descansoSegundos: 45,
      equipamiento: "Peso corporal",
      notaTecnica: "Aterrizaje silencioso y controlado, rodilla alineada con el pie.",
    },
  ],
  "Sistema-Alactico": [
    {
      nombre: "Sprints cortos / combinaciones explosivas de golpeo",
      fuenteCientifica: "Jamieson",
      atributoTrabajado: "Potencia aláctica (ATP-PC)",
      series: "5",
      repeticiones: "5-8 segundos máx. esfuerzo",
      descansoSegundos: 45,
      equipamiento: "Peso corporal / manoplas",
      notaTecnica: "Descanso amplio (1:6 a 1:10) para asegurar recuperación del sistema fosfágeno.",
    },
  ],
  "Sistema-Aerobico": [
    {
      nombre: "Circuito técnico continuo de baja intensidad",
      fuenteCientifica: "Jamieson",
      atributoTrabajado: "Base aeróbica / capacidad de recuperación entre esfuerzos",
      series: "1",
      repeticiones: "8-12 min continuos",
      equipamiento: "Peso corporal",
      notaTecnica: "Mantener frecuencia cardiaca submáxima; controla el índice de fatiga acumulada del grupo.",
    },
  ],
  "Rigidez-Espinal": [
    {
      nombre: "Plancha anti-rotación con goma (Pallof press)",
      fuenteCientifica: "McGill",
      atributoTrabajado: "Superstiffness / rigidez muscular momentánea del core",
      series: "3",
      repeticiones: "8 por lado (isométrico 2s)",
      descansoSegundos: 30,
      equipamiento: "Goma elástica",
      notaTecnica: "Evitar flexo-extensión lumbar repetida bajo carga; prioridad a la rigidez, no al rango de movimiento.",
    },
    {
      nombre: "Bird-dog progresivo",
      fuenteCientifica: "McGill",
      atributoTrabajado: "Estabilidad segmentaria lumbo-pélvica",
      series: "2",
      repeticiones: "6 por lado",
      equipamiento: "Peso corporal",
      notaTecnica: "Movimiento lento, sin compensación lumbar.",
    },
  ],
  "Transferencia-Cadera": [
    {
      nombre: "Kettlebell swing con foco en Koshino Kaiten",
      fuenteCientifica: "McGill",
      atributoTrabajado: "Transferencia de potencia de cadera al tronco (rotación de cadera)",
      series: "4",
      repeticiones: "8",
      descansoSegundos: 60,
      equipamiento: "Pesa rusa (kettlebell)",
      notaTecnica: "Iniciar el movimiento desde la cadera, no desde la zona lumbar; conectar con el giro de cadera del Tsuki.",
    },
  ],
  "Movilidad-Correctiva": [
    {
      nombre: "Patrón de movilidad de cadera 90/90 + rock",
      fuenteCientifica: "FMS",
      atributoTrabajado: "Movilidad correctiva de cadera",
      series: "2",
      repeticiones: "6 por lado",
      equipamiento: "Peso corporal",
      notaTecnica: "Corregir asimetrías detectadas antes de cargar el patrón en Hojo Undo.",
    },
    {
      nombre: "Dislocaciones de hombro con banda",
      fuenteCientifica: "FMS",
      atributoTrabajado: "Movilidad correctiva de hombro para Uke/Tsuki",
      series: "2",
      repeticiones: "10",
      equipamiento: "Goma elástica / bastón",
      notaTecnica: "Rango sin dolor; reducir amplitud si hay pinzamiento.",
    },
  ],
};

/**
 * Ajusta volumen/series según nivel de fatiga detectado en la entrevista.
 */
function ajustarPorFatiga(ejercicios: EjercicioHojoUndo[], fatiga: NivelFatiga): EjercicioHojoUndo[] {
  if (fatiga === "Alta" || fatiga === "Fatiga-Escolar-Laboral") {
    return ejercicios.map((ej) => ({
      ...ej,
      series: ej.series ? String(Math.max(1, parseInt(ej.series) - 1)) : ej.series,
      notaTecnica: ej.notaTecnica + " [Ajustado por fatiga alta: reducir volumen, priorizar calidad técnica sobre carga.]",
    }));
  }
  return ejercicios;
}

export function generateHojoUndo(
  targetAttribute: AtributoObjetivo,
  fatigueLevel: NivelFatiga,
  equipamientoDisponible: string[]
): EjercicioHojoUndo[] {
  const base = BANCO_EJERCICIOS[targetAttribute] ?? [];
  const filtradoPorEquipo =
    equipamientoDisponible.length > 0
      ? base.filter(
          (ej) =>
            ej.equipamiento.toLowerCase().includes("peso corporal") ||
            equipamientoDisponible.some((eq) =>
              ej.equipamiento.toLowerCase().includes(eq.toLowerCase())
            )
        )
      : base;

  const resultado = filtradoPorEquipo.length > 0 ? filtradoPorEquipo : base;
  return ajustarPorFatiga(resultado, fatigueLevel);
}
