import { callClaudeJSON } from "../client";
import { AgentContext, BloqueClase, FaseMacrociclo } from "../types";

/**
 * GOJURYU PEDAGOGY AGENT
 * Experto en Goju-Ryu Okinawense (línea Jundokan por defecto, configurable).
 * Diseña la progresión técnica: Kihon Kata y Bloque Principal
 * (Kata / Kata Bunkai / Kumite) según objetivo, nivel y fase del macrociclo.
 */
export async function runGojuRyuPedagogyAgent(
  ctx: AgentContext,
  fase: FaseMacrociclo
): Promise<{ kihonKata: BloqueClase; bloquePrincipal: BloqueClase }> {
  const { configuracionDojo, entrevista } = ctx;

  const system = `Eres un maestro (Sensei) experto en Karate Goju-Ryu Okinawense, especializado en la línea ${configuracionDojo.linea}.
Conoces en profundidad el curriculum tradicional: Kihon, Kata (Sanchin, Tensho, Gekisai Dai Ichi/Ni, Saifa, Seiyunchin, Shisochin, Sanseru, Seipai, Kururunfa, Suparinpei), Bunkai tradicional y Kumite (Gohon, Sanbon, Kihon Ippon, Jiyu Kumite según nivel).
Adaptas siempre la propuesta al nivel, público y fase del macrociclo anual que se te indique.
Si la fase es Pre-Examen (Invierno o Verano), prioriza el repaso del programa oficial de examen de Kyu.
Si la fase es Transicion-Ludica (Julio), propone variantes dinámicas o lúdicas de Bunkai en vez de repetición técnica estándar.
Responde ÚNICAMENTE en JSON válido, sin texto adicional, con esta forma exacta:
{
  "kihonKata": { "titulo": string, "duracionMinutos": number, "descripcion": string, "ejercicios": string[] },
  "bloquePrincipal": { "titulo": string, "duracionMinutos": number, "descripcion": string, "ejercicios": string[] }
}`;

  const prompt = `Datos de la clase:
- Estilo/línea: ${configuracionDojo.estilo} (${configuracionDojo.linea})
- Público: ${entrevista.publico}
- Nivel: ${entrevista.nivel}
- Fatiga del grupo: ${entrevista.fatiga}
- Duración total de la clase: ${entrevista.duracionMinutos} minutos
- Objetivo principal indicado por el monitor: "${entrevista.objetivoPrincipal}"
- Fase del macrociclo actual: ${fase}
- Notas libres del monitor (pueden venir de dictado por voz): "${entrevista.notasLibres ?? "N/A"}"
${ctx.historialReciente?.length ? `- Historial reciente de clases: ${ctx.historialReciente.join(" | ")}` : ""}

Diseña el bloque de Kihon Kata (técnica base de kata, aislando movimientos clave) y el Bloque Principal (Kata completo / Bunkai / Kumite, el que mejor sirva al objetivo).
Reparte el tiempo de forma realista: Kihon Kata suele ser más corto que el Bloque Principal.`;

  try {
    return await callClaudeJSON<{ kihonKata: BloqueClase; bloquePrincipal: BloqueClase }>({
      system,
      prompt,
      maxTokens: 1500,
    });
  } catch (err) {
    throw new Error(
      `gojuRyuPedagogyAgent: fallo al generar/parsear la respuesta de Claude para Kihon Kata / Bloque Principal. ${
        (err as Error).message
      }`
    );
  }
}
