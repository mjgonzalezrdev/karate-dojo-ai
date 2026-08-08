import { AgentContext, ClaseDojoJSON } from "../types";
import { runMacrocycleAgent } from "./macrocycleAgent";
import { runHojoUndoAgent } from "./hojoUndoAgent";
import { runGojuRyuPedagogyAgent } from "./gojuRyuPedagogyAgent";
import { formatDojoClassJson } from "../skills/formatDojoClassJson";
import { ClaseDojoValidada } from "../schemas/dojoClass.schema";

/**
 * ORCHESTRATOR AGENT
 * Punto de entrada único del backend de agentes.
 * 1. Recibe los datos ya recogidos por el wizard/entrevista (público, fatiga, tiempo, objetivo).
 * 2. Consulta al Macrocycle Agent para saber en qué fase de temporada estamos.
 * 3. Lanza en paralelo al Hojo Undo Agent y al GojuRyu Pedagogy Agent.
 * 4. Ensambla el JSON final de 4 bloques y lo valida con format_dojo_class_json.
 *
 * Este es el único punto que ambas plataformas (Next.js API route / futuro
 * endpoint mobile) deben invocar.
 */
export async function runOrchestrator(ctx: AgentContext): Promise<ClaseDojoValidada> {
  const { entrevista, configuracionDojo } = ctx;

  // 1. Fase de temporada
  const macro = runMacrocycleAgent(entrevista.mes);

  // 2. Ejecutar Hojo Undo Agent y GojuRyu Pedagogy Agent en paralelo
  const [fisico, tecnico] = await Promise.all([
    runHojoUndoAgent(ctx, macro.fase),
    runGojuRyuPedagogyAgent(ctx, macro.fase),
  ]);

  // 3. Ensamblar JSON de la clase
  const claseRaw: ClaseDojoJSON = {
    metadata: {
      fecha: new Date().toISOString().slice(0, 10),
      mesTemporada: entrevista.mes,
      faseMacrociclo: macro.fase,
      estilo: configuracionDojo.estilo,
      linea: configuracionDojo.linea,
      publico: entrevista.publico,
      nivel: entrevista.nivel,
      fatiga: entrevista.fatiga,
      duracionTotalMinutos: entrevista.duracionMinutos,
      objetivoPrincipal: entrevista.objetivoPrincipal,
    },
    bloques: {
      jumbiUndo: fisico.jumbiUndo,
      hojoUndo: fisico.hojoUndo,
      kihonKata: tecnico.kihonKata,
      bloquePrincipal: tecnico.bloquePrincipal,
    },
    notasMonitor: macro.examenKyuEsteMes
      ? `${macro.descripcionFase} ⚠️ Este mes hay examen de Kyu: prioriza el repaso del programa oficial.`
      : macro.descripcionFase,
  };

  // 4. Validación estricta (skill format_dojo_class_json)
  return formatDojoClassJson(claseRaw);
}

/**
 * Entrevista previa (checklist) que el Orchestrator espera recibir ya resuelta
 * por el wizard de la UI (web o mobile). Se expone aquí como validador ligero
 * para que ambos frontends compartan la misma regla de "entrevista completa".
 */
export function entrevistaEstaCompleta(entrevista: Partial<AgentContext["entrevista"]>): boolean {
  return Boolean(
    entrevista.publico &&
      entrevista.nivel &&
      entrevista.fatiga &&
      entrevista.duracionMinutos &&
      entrevista.objetivoPrincipal &&
      entrevista.mes
  );
}
