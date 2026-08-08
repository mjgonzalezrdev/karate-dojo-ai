// ============================================================
// TIPOS DE DOMINIO — Ecosistema Dojo AI
// ============================================================

export type EstiloKarate = "Goju-Ryu" | "Shorin-Ryu" | "Uechi-Ryu" | "Otro";
export type LineaGojuRyu = "Jundokan" | "Shoreikan" | "IOGKF" | "Personalizada";

export type NivelAlumno = "Iniciacion" | "Kyu-Bajo" | "Kyu-Alto" | "Dan" | "Mixto";
export type PublicoObjetivo = "Infantil" | "Juvenil" | "Adulto" | "Competicion" | "Mixto";
export type NivelFatiga = "Baja" | "Media" | "Alta" | "Fatiga-Escolar-Laboral";

export type MesTemporada =
  | "Septiembre" | "Octubre" | "Noviembre" | "Diciembre"
  | "Enero" | "Febrero" | "Marzo" | "Abril" | "Mayo" | "Junio" | "Julio";

export type FaseMacrociclo =
  | "Adaptacion-General"      // Sep-Oct
  | "Pre-Examen-Invierno"     // Nov-Dic
  | "Post-Examen-Reajuste"    // Enero
  | "Desarrollo-General"      // Feb-Abril
  | "Pre-Examen-Verano"       // Mayo-Jun
  | "Transicion-Ludica";      // Julio

export interface ConfiguracionDojo {
  estilo: EstiloKarate;
  linea: LineaGojuRyu;
  nombreDojo?: string;
}

export interface DatosEntrevistaClase {
  publico: PublicoObjetivo;
  nivel: NivelAlumno;
  fatiga: NivelFatiga;
  duracionMinutos: number;
  objetivoPrincipal: string; // ej: "Kata Seiyunchin", "Kumite ligero", "preparación examen"
  mes: MesTemporada;
  equipamientoDisponible: string[]; // balones medicinales, gomas, kettlebells, peso corporal...
  notasLibres?: string; // texto/voz libre del monitor
}

export interface EjercicioHojoUndo {
  nombre: string;
  fuenteCientifica: "Landow" | "Jamieson" | "McGill" | "FMS" | "Integrado";
  atributoTrabajado: string;
  series?: string;
  repeticiones?: string;
  descansoSegundos?: number;
  equipamiento: string;
  notaTecnica: string;
}

export interface BloqueClase {
  titulo: string;
  duracionMinutos: number;
  descripcion: string;
  ejercicios: string[];
}

export interface ClaseDojoJSON {
  metadata: {
    fecha: string;
    mesTemporada: MesTemporada;
    faseMacrociclo: FaseMacrociclo;
    estilo: EstiloKarate;
    linea: LineaGojuRyu;
    publico: PublicoObjetivo;
    nivel: NivelAlumno;
    fatiga: NivelFatiga;
    duracionTotalMinutos: number;
    objetivoPrincipal: string;
  };
  bloques: {
    jumbiUndo: BloqueClase;
    hojoUndo: BloqueClase & { ejerciciosDetallados: EjercicioHojoUndo[] };
    kihonKata: BloqueClase;
    bloquePrincipal: BloqueClase;
  };
  notasMonitor: string;
}

export interface AgentContext {
  configuracionDojo: ConfiguracionDojo;
  entrevista: DatosEntrevistaClase;
  historialReciente?: string[]; // resúmenes de clases anteriores (memoria)
}
