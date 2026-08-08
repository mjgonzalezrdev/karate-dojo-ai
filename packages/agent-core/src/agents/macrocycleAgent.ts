import { getCurrentMesocycle } from "../skills/getCurrentMesocycle";
import { MesTemporada } from "../types";

/**
 * MACROCYCLE AGENT
 * Gestiona la temporada Septiembre → Julio y determina en qué fase
 * del macrociclo se encuentra la clase que se va a generar.
 * Es un agente ligero (no llama a Claude): aplica reglas de negocio fijas
 * a través de la skill get_current_mesocycle.
 */
export function runMacrocycleAgent(mes: MesTemporada) {
  const resultado = getCurrentMesocycle(mes);
  return {
    fase: resultado.fase,
    descripcionFase: resultado.descripcion,
    examenKyuEsteMes: resultado.examenKyu,
  };
}
