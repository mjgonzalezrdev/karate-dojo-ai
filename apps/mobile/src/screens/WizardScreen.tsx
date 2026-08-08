import { useState } from "react";
import { View, Text, ScrollView, TextInput, ActivityIndicator } from "react-native";
import { Button, Chip } from "react-native-paper";
import VoiceButton from "../components/VoiceButton";
import { generarClase } from "../services/api";
import { guardarClaseEnHistorial } from "../services/localDb";
import type {
  ConfiguracionDojo,
  DatosEntrevistaClase,
  PublicoObjetivo,
  NivelAlumno,
  NivelFatiga,
  MesTemporada,
  ClaseDojoValidada,
} from "@dojo/agent-core";

const PUBLICOS: PublicoObjetivo[] = ["Infantil", "Juvenil", "Adulto", "Competicion", "Mixto"];
const NIVELES: NivelAlumno[] = ["Iniciacion", "Kyu-Bajo", "Kyu-Alto", "Dan", "Mixto"];
const FATIGAS: NivelFatiga[] = ["Baja", "Media", "Alta", "Fatiga-Escolar-Laboral"];
const MESES: MesTemporada[] = [
  "Septiembre", "Octubre", "Noviembre", "Diciembre",
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
];
const EQUIPAMIENTOS = ["Balón medicinal", "Goma elástica", "Kettlebell", "Peso corporal", "Bastón"];

const CONFIG_DOJO_DEFECTO: ConfiguracionDojo = { estilo: "Goju-Ryu", linea: "Jundokan" };

export default function WizardScreen({ navigation }: any) {
  const [publico, setPublico] = useState<PublicoObjetivo>("Juvenil");
  const [nivel, setNivel] = useState<NivelAlumno>("Mixto");
  const [fatiga, setFatiga] = useState<NivelFatiga>("Media");
  const [mes, setMes] = useState<MesTemporada>("Septiembre");
  const [duracionMinutos, setDuracionMinutos] = useState(60);
  const [equipamiento, setEquipamiento] = useState<string[]>(["Peso corporal"]);
  const [objetivoPrincipal, setObjetivoPrincipal] = useState("");
  const [notasLibres, setNotasLibres] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleEquipo(eq: string) {
    setEquipamiento((prev) => (prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]));
  }

  async function handleGenerar() {
    if (!objetivoPrincipal.trim()) return;
    setCargando(true);
    setError(null);
    const entrevista: DatosEntrevistaClase = {
      publico, nivel, fatiga, mes, duracionMinutos,
      objetivoPrincipal, equipamientoDisponible: equipamiento, notasLibres,
    };
    try {
      const clase: ClaseDojoValidada = await generarClase({
        configuracionDojo: CONFIG_DOJO_DEFECTO,
        entrevista,
      });
      await guardarClaseEnHistorial(clase);
      navigation.navigate("Clase", { clase });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error generando la clase.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <ScrollView className="flex-1 bg-black px-4 py-6">
      <Text className="text-white text-xl font-bold mb-4">Entrevista previa</Text>

      <SeccionChips label="Público" opciones={PUBLICOS} valor={publico} onChange={(v) => setPublico(v as PublicoObjetivo)} />
      <SeccionChips label="Nivel" opciones={NIVELES} valor={nivel} onChange={(v) => setNivel(v as NivelAlumno)} />
      <SeccionChips label="Fatiga del grupo" opciones={FATIGAS} valor={fatiga} onChange={(v) => setFatiga(v as NivelFatiga)} />
      <SeccionChips label="Mes" opciones={MESES} valor={mes} onChange={(v) => setMes(v as MesTemporada)} />

      <Text className="text-zinc-400 text-xs mt-4 mb-2">Equipamiento disponible</Text>
      <View className="flex-row flex-wrap gap-2 mb-4">
        {EQUIPAMIENTOS.map((eq) => (
          <Chip
            key={eq}
            selected={equipamiento.includes(eq)}
            onPress={() => toggleEquipo(eq)}
            style={{ backgroundColor: equipamiento.includes(eq) ? "#dc262633" : "#18181b" }}
            textStyle={{ color: equipamiento.includes(eq) ? "#dc2626" : "#a1a1aa" }}
          >
            {eq}
          </Chip>
        ))}
      </View>

      <Text className="text-zinc-400 text-xs mb-2">Objetivo principal</Text>
      <TextInput
        value={objetivoPrincipal}
        onChangeText={setObjetivoPrincipal}
        placeholder="Ej: Preparación examen Kyu - Seiyunchin"
        placeholderTextColor="#52525b"
        className="bg-zinc-900 text-white rounded-lg px-3 py-2 mb-4 border border-zinc-800"
      />

      <Text className="text-zinc-400 text-xs mb-2">Notas libres</Text>
      <TextInput
        value={notasLibres}
        onChangeText={setNotasLibres}
        multiline
        className="bg-zinc-900 text-white rounded-lg px-3 py-2 mb-2 border border-zinc-800"
      />
      <VoiceButton onResult={(t) => setNotasLibres((prev) => (prev ? prev + " " + t : t))} />

      {error && <Text className="text-red-500 text-sm mt-4">{error}</Text>}

      <Button
        mode="contained"
        onPress={handleGenerar}
        disabled={cargando || !objetivoPrincipal.trim()}
        buttonColor="#dc2626"
        style={{ marginTop: 24, marginBottom: 40 }}
      >
        {cargando ? <ActivityIndicator color="#fff" /> : "Generar clase"}
      </Button>
    </ScrollView>
  );
}

function SeccionChips({
  label, opciones, valor, onChange,
}: { label: string; opciones: string[]; valor: string; onChange: (v: string) => void }) {
  return (
    <View className="mb-4">
      <Text className="text-zinc-400 text-xs mb-2">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {opciones.map((op) => (
          <Chip
            key={op}
            selected={valor === op}
            onPress={() => onChange(op)}
            style={{ backgroundColor: valor === op ? "#dc262633" : "#18181b" }}
            textStyle={{ color: valor === op ? "#dc2626" : "#a1a1aa" }}
          >
            {op.replace(/-/g, " ")}
          </Chip>
        ))}
      </View>
    </View>
  );
}
