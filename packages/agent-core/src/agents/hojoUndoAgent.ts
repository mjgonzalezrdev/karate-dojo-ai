import { callClaudeJSON } from "../client";
import { generateHojoUndo, AtributoObjetivo } from "../skills/generateHojoUndo";
import { AgentContext, BloqueClase, EjercicioHojoUndo } from "../types";

/**
 * MULTI-SCIENCE PHYSICAL CONDITIONING AGENT (Hojo Undo Agent)
 * Integra: Landow (potencia multidireccional), Jamieson (sistemas energéticos),
 * McGill (salud espinal / Superstiffness / Koshino Kaiten) y FMS (movilidad correctiva).
 *
 * Genera dos bloques:
 *  1. Jumbi Undo: calentamiento okinawense + movilidad correctiva FMS.
 *  2. Hojo Undo: preparación física específica, apoyada en generateHojoUndo() como
 *     base determinista y enriquecida/contextualizada por Claude.
 */

function inferirAtributoObjetivo(objetivo: string, fase: string): AtributoObjetivo {
  const o = objetivo.toLowerCase();
  if (o.includes("kumite") || o.includes("competi")) return "Potencia-Multidireccional";
  if (fase.includes("Pre-Examen")) return "Sistema-Alactico";
  if (o.includes("resistencia") || o.includes("aerob")) return "Sistema-Aerobico";
  if (o.includes("cadera") || o.includes("tsuki") || o.includes("giro")) return "Transferencia-Cadera";
  if (o.includes("espalda") || o.includes("core") || o.includes("lumbar")) return "Rigidez-Espinal";
  return "Movilidad-Correctiva";
}

export async function runHojoUndoAgent(
  ctx: AgentContext,
  fase: string
): Promise<{ jumbiUndo: BloqueClase; hojoUndo: BloqueClase & { ejerciciosDetallados: EjercicioHojoUndo[] } }> {
  const { entrevista } = ctx;

  const atributoObjetivo = inferirAtributoObjetivo(entrevista.objetivoPrincipal, fase);
  const ejerciciosBase = generateHojoUndo(
    atributoObjetivo,
    entrevista.fatiga,
    entrevista.equipamientoDisponible
  );

  const system = `Eres un preparador físico especializado en artes marciales, entrenado en la integración de cuatro escuelas:
- Loren Landow (estabilidad, potencia multidireccional, transferencia deportiva).
- Joel Jamieson (periodización de sistemas energéticos: aláctico/aeróbico, índice de fatiga).
- Stuart McGill (salud espinal, "Superstiffness", transferencia de cadera - Koshino Kaiten).
- FMS / Gray Cook (movilidad correctiva y prevención de lesiones).

Tu tarea: a partir de una lista de ejercicios base de Hojo Undo ya seleccionados, y del nivel de fatiga del grupo,
construir el bloque de Jumbi Undo (calentamiento okinawense tradicional + 2-3 patrones de movilidad correctiva FMS
relevantes para prevenir lesiones en el trabajo que vendrá después) y pulir la descripción del bloque de Hojo Undo.

Responde ÚNICAMENTE en JSON válido con esta forma exacta:
{
  "jumbiUndo": { "titulo": string, "duracionMinutos": number, "descripcion": string, "ejercicios": string[] },
  "hojoUndoDescripcion": string,
  "hojoUndoTitulo": string
}`;

  const prompt = `Contexto de la clase:
- Público: ${entrevista.publico}, Nivel: ${entrevista.nivel}
- Fatiga del grupo: ${entrevista.fatiga}
- Fase del macrociclo: ${fase}
- Objetivo principal: "${entrevista.objetivoPrincipal}"
- Equipamiento disponible: ${entrevista.equipamientoDisponible.join(", ") || "peso corporal únicamente"}
- Duración total de la clase: ${entrevista.duracionMinutos} min (asigna proporción realista a Jumbi Undo, normalmente 10-15% del total)

Ejercicios de Hojo Undo ya seleccionados por el motor determinista (atributo objetivo: ${atributoObjetivo}):
${ejerciciosBase.map((e) => `- ${e.nombre} [${e.fuenteCientifica}] (${e.series ?? "-"}x${e.repeticiones ?? "-"}) — ${e.notaTecnica}`).join("\n")}
`;

  let parsed: {
    jumbiUndo: BloqueClase;
    hojoUndoDescripcion: string;
    hojoUndoTitulo: string;
  };

  try {
    parsed = await callClaudeJSON({ system, prompt, maxTokens: 1200 });
  } catch (err) {
    throw new Error(
      `hojoUndoAgent: fallo al generar/parsear la respuesta de Claude para Jumbi Undo / Hojo Undo. ${
        (err as Error).message
      }`
    );
  }

  const hojoUndoDuracion = Math.round(entrevista.duracionMinutos * 0.3);

  return {
    jumbiUndo: parsed.jumbiUndo,
    hojoUndo: {
      titulo: parsed.hojoUndoTitulo,
      duracionMinutos: hojoUndoDuracion,
      descripcion: parsed.hojoUndoDescripcion,
      ejercicios: ejerciciosBase.map((e) => `${e.nombre} (${e.series ?? "-"}x${e.repeticiones ?? "-"})`),
      ejerciciosDetallados: ejerciciosBase,
    },
  };
}
