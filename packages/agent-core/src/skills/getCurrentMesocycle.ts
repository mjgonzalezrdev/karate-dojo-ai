import { FaseMacrociclo, MesTemporada } from "../types";

/**
 * SKILL: get_current_mesocycle(month)
 * Determina la fase del macrociclo anual (Sep→Jul) para un mes dado.
 *
 * Reglas de negocio (Macrocycle Agent):
 *  - Exámenes de Kyu en DICIEMBRE y JUNIO.
 *  - Picos de preparación específica: Nov-Dic y May-Jun.
 *  - Julio: transición/baja afluencia, trabajo lúdico / variantes de Bunkai.
 */
export function getCurrentMesocycle(month: MesTemporada): {
  fase: FaseMacrociclo;
  descripcion: string;
  examenKyu: boolean;
} {
  switch (month) {
    case "Septiembre":
    case "Octubre":
      return {
        fase: "Adaptacion-General",
        descripcion:
          "Readaptación tras el verano: reconstrucción de base técnica y condición física general, volumen moderado, baja intensidad específica.",
        examenKyu: false,
      };
    case "Noviembre":
      return {
        fase: "Pre-Examen-Invierno",
        descripcion:
          "Pico de preparación específica hacia el examen de Kyu de diciembre: mayor densidad técnica y repaso de programa oficial.",
        examenKyu: false,
      };
    case "Diciembre":
      return {
        fase: "Pre-Examen-Invierno",
        descripcion:
          "Mes de examen de Kyu: afinado técnico, simulacros de examen, gestión de carga para llegar frescos.",
        examenKyu: true,
      };
    case "Enero":
      return {
        fase: "Post-Examen-Reajuste",
        descripcion:
          "Reajuste post-examen: se retoma volumen general, se corrigen deficiencias detectadas en diciembre, menor exigencia competitiva.",
        examenKyu: false,
      };
    case "Febrero":
    case "Marzo":
    case "Abril":
      return {
        fase: "Desarrollo-General",
        descripcion:
          "Bloque largo de desarrollo general: mayor variedad de Hojo Undo, introducción de Bunkai más complejo, trabajo físico de base.",
        examenKyu: false,
      };
    case "Mayo":
      return {
        fase: "Pre-Examen-Verano",
        descripcion:
          "Pico de preparación específica hacia el examen de Kyu de junio: intensificación técnica progresiva.",
        examenKyu: false,
      };
    case "Junio":
      return {
        fase: "Pre-Examen-Verano",
        descripcion:
          "Mes de examen de Kyu: afinado técnico final, simulacros, gestión de fatiga acumulada del curso.",
        examenKyu: true,
      };
    case "Julio":
      return {
        fase: "Transicion-Ludica",
        descripcion:
          "Mes de transición y baja afluencia: trabajo dinámico, juegos técnico-tácticos, variantes de Bunkai, baja carga estructurada.",
        examenKyu: false,
      };
  }
}
