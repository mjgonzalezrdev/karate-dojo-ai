import { ClaseDojoSchema, ClaseDojoValidada } from "../schemas/dojoClass.schema";

/**
 * SKILL: format_dojo_class_json()
 * Garantiza que la salida final sea JSON estrictamente estructurado,
 * validado con Zod, apto para renderizar en Web (React) y Mobile
 * (React Native) sin transformación adicional.
 *
 * Lanza un error descriptivo si el JSON no cumple el contrato —
 * así el Orchestrator puede reintentar la generación con Claude.
 */
export function formatDojoClassJson(rawJson: unknown): ClaseDojoValidada {
  const parsed = ClaseDojoSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Error(
      `JSON de clase inválido: ${parsed.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(" | ")}`
    );
  }
  return parsed.data;
}
