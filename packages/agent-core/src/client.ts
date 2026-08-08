import Anthropic from "@anthropic-ai/sdk";

/**
 * Cliente único de Anthropic para todo el ecosistema (web + mobile).
 * La API key NUNCA debe exponerse al cliente: este módulo solo se importa
 * desde código de servidor (Next.js Route Handlers / futura API para mobile).
 */
let _client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY no está configurada. Añádela a tu .env.local (web) o variables de entorno del servidor."
      );
    }
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

export const MODEL_ID = "claude-3-5-sonnet-20241022";

/**
 * Helper genérico: envía un prompt de sistema + usuario y devuelve texto plano.
 * Usado por los agentes para llamadas simples de razonamiento.
 */
export async function callClaude(params: {
  system: string;
  prompt: string;
  maxTokens?: number;
}): Promise<string> {
  const client = getAnthropicClient();
  const response = await client.messages.create({
    model: MODEL_ID,
    max_tokens: params.maxTokens ?? 2000,
    system: params.system,
    messages: [{ role: "user", content: params.prompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock && textBlock.type === "text" ? textBlock.text : "";
}

/**
 * Helper para respuestas JSON estrictas (usado por format_dojo_class_json).
 * Extrae y parsea JSON incluso si el modelo añade texto accidental alrededor.
 */
export async function callClaudeJSON<T>(params: {
  system: string;
  prompt: string;
  maxTokens?: number;
}): Promise<T> {
  const raw = await callClaude(params);
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  const jsonString = jsonMatch ? jsonMatch[0] : cleaned;
  try {
    return JSON.parse(jsonString) as T;
  } catch (err) {
    throw new Error(
      `Fallo al parsear JSON de Claude: ${(err as Error).message}\nRespuesta cruda: ${raw.slice(0, 500)}`
    );
  }
}
