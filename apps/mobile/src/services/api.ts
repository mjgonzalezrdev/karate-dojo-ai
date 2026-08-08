import type { AgentContext, ClaseDojoValidada } from "@dojo/agent-core";

/**
 * La app móvil NO llama directamente a Anthropic (no expone API keys en el
 * cliente). En su lugar consume el mismo backend de agentes que expone
 * apps/web en /api/generate-class — ambas plataformas comparten un único
 * cerebro de agentes.
 *
 * Configura esta URL apuntando a tu despliegue de la web (Vercel u otro).
 */
const API_BASE_URL =
  process.env.EXPO_PUBLIC_DOJO_API_URL ?? "https://tu-dominio-web.vercel.app";

export async function generarClase(context: AgentContext): Promise<ClaseDojoValidada> {
  const res = await fetch(`${API_BASE_URL}/api/generate-class`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(context),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `Error del servidor (${res.status})`);
  }

  return res.json();
}
