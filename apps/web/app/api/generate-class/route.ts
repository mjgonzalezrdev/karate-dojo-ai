import { NextRequest, NextResponse } from "next/server";
import { runOrchestrator, entrevistaEstaCompleta, AgentContext } from "@dojo/agent-core";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * POST /api/generate-class
 * Body esperado: AgentContext (configuracionDojo + entrevista + historialReciente opcional)
 *
 * Este endpoint es el ÚNICO punto de entrada al backend de agentes desde el
 * cliente web. La app móvil (Expo) apuntará a esta misma API desplegada
 * (ver apps/mobile/src/services/api.ts).
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AgentContext;

    if (!body?.entrevista || !entrevistaEstaCompleta(body.entrevista)) {
      return NextResponse.json(
        { error: "La entrevista previa está incompleta. Faltan datos obligatorios del wizard." },
        { status: 400 }
      );
    }

    const clase = await runOrchestrator(body);
    return NextResponse.json(clase, { status: 200 });
  } catch (err) {
    console.error("[generate-class] Error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error desconocido generando la clase." },
      { status: 500 }
    );
  }
}
