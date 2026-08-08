import { z } from "zod";

export const EjercicioHojoUndoSchema = z.object({
  nombre: z.string(),
  fuenteCientifica: z.enum(["Landow", "Jamieson", "McGill", "FMS", "Integrado"]),
  atributoTrabajado: z.string(),
  series: z.string().optional(),
  repeticiones: z.string().optional(),
  descansoSegundos: z.number().optional(),
  equipamiento: z.string(),
  notaTecnica: z.string(),
});

export const BloqueClaseSchema = z.object({
  titulo: z.string(),
  duracionMinutos: z.number(),
  descripcion: z.string(),
  ejercicios: z.array(z.string()),
});

export const ClaseDojoSchema = z.object({
  metadata: z.object({
    fecha: z.string(),
    mesTemporada: z.enum([
      "Septiembre", "Octubre", "Noviembre", "Diciembre",
      "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
    ]),
    faseMacrociclo: z.enum([
      "Adaptacion-General",
      "Pre-Examen-Invierno",
      "Post-Examen-Reajuste",
      "Desarrollo-General",
      "Pre-Examen-Verano",
      "Transicion-Ludica",
    ]),
    estilo: z.string(),
    linea: z.string(),
    publico: z.string(),
    nivel: z.string(),
    fatiga: z.string(),
    duracionTotalMinutos: z.number(),
    objetivoPrincipal: z.string(),
  }),
  bloques: z.object({
    jumbiUndo: BloqueClaseSchema,
    hojoUndo: BloqueClaseSchema.extend({
      ejerciciosDetallados: z.array(EjercicioHojoUndoSchema),
    }),
    kihonKata: BloqueClaseSchema,
    bloquePrincipal: BloqueClaseSchema,
  }),
  notasMonitor: z.string(),
});

export type ClaseDojoValidada = z.infer<typeof ClaseDojoSchema>;
