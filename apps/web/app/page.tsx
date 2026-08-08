"use client";

import { useState } from "react";
import DojoWizard from "@/components/DojoWizard";
import ClassCard from "@/components/ClassCard";
import type { ClaseDojoValidada, DatosEntrevistaClase, ConfiguracionDojo } from "@dojo/agent-core";

// TODO: mover a configuración persistida (Supabase) por Dojo.
const CONFIG_DOJO_DEFECTO: ConfiguracionDojo = {
  estilo: "Goju-Ryu",
  linea: "Jundokan",
  nombreDojo: "Mi Dojo",
};

export default function HomePage() {
  const [clase, setClase] = useState<ClaseDojoValidada | null>(null);
  const [historial, setHistorial] = useState<ClaseDojoValidada[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerar(entrevista: DatosEntrevistaClase) {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          configuracionDojo: CONFIG_DOJO_DEFECTO,
          entrevista,
          historialReciente: historial.slice(-3).map((c) => c.metadata.objetivoPrincipal),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error generando la clase.");
      }

      const data: ClaseDojoValidada = await res.json();
      setClase(data);
      setHistorial((prev) => [...prev, data]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setCargando(false);
    }
  }

  async function handleExportPDF() {
    const { default: jsPDF } = await import("jspdf");
    const { default: html2canvas } = await import("html2canvas");
    const el = document.getElementById("class-card-export");
    if (!el) return;

    const canvas = await html2canvas(el, { backgroundColor: "#0f0f10", scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgHeight = (canvas.height * pageWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, pageWidth, imgHeight);
    pdf.save(`clase-dojo-${clase?.metadata.fecha ?? "export"}.pdf`);
  }

  return (
    <main className="px-4 py-10 space-y-8">
      <header className="text-center space-y-1">
        <h1 className="text-2xl font-bold text-white">
          Dojo <span className="text-dojo-accent">AI</span>
        </h1>
        <p className="text-sm text-zinc-500">Planificador de clases · Goju-Ryu · Agentic Development</p>
      </header>

      {!clase && (
        <DojoWizard
          configuracionDojo={CONFIG_DOJO_DEFECTO}
          onGenerar={handleGenerar}
          cargando={cargando}
        />
      )}

      {error && (
        <p className="max-w-2xl mx-auto text-sm text-dojo-accent text-center">{error}</p>
      )}

      {clase && (
        <div className="space-y-4">
          <ClassCard clase={clase} onExportPDF={handleExportPDF} />
          <div className="text-center">
            <button
              onClick={() => setClase(null)}
              className="text-sm text-zinc-400 hover:text-dojo-accent underline underline-offset-4"
            >
              ← Generar otra clase
            </button>
          </div>
        </div>
      )}

      {historial.length > 0 && (
        <div className="max-w-2xl mx-auto text-xs text-zinc-600 text-center">
          {historial.length} clase(s) en el historial de esta sesión.
        </div>
      )}
    </main>
  );
}
