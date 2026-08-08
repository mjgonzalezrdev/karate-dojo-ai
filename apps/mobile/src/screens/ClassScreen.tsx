import { ScrollView, View, Text } from "react-native";
import { Button } from "react-native-paper";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import type { ClaseDojoValidada } from "@dojo/agent-core";

const TITULOS = {
  jumbiUndo: "1. Jumbi Undo",
  hojoUndo: "2. Hojo Undo",
  kihonKata: "3. Kihon Kata",
  bloquePrincipal: "4. Bloque Principal",
} as const;

export default function ClassScreen({ route }: any) {
  const clase: ClaseDojoValidada = route.params.clase;
  const bloqueKeys = ["jumbiUndo", "hojoUndo", "kihonKata", "bloquePrincipal"] as const;

  async function exportarPDF() {
    const html = construirHtmlClase(clase);
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  }

  return (
    <ScrollView className="flex-1 bg-black px-4 py-6">
      <View className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-4">
        <Text className="text-white text-lg font-bold">
          {clase.metadata.mesTemporada} · {clase.metadata.faseMacrociclo.replace(/-/g, " ")}
        </Text>
        <Text className="text-zinc-400 text-xs mt-1">
          {clase.metadata.estilo} ({clase.metadata.linea}) · {clase.metadata.publico} · Nivel {clase.metadata.nivel}
        </Text>
        <Button mode="contained" buttonColor="#dc2626" style={{ marginTop: 12 }} onPress={exportarPDF}>
          Exportar / Compartir PDF
        </Button>
      </View>

      {bloqueKeys.map((key) => {
        const bloque = clase.bloques[key];
        return (
          <View key={key} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-3">
            <Text className="text-red-600 font-semibold mb-1">{TITULOS[key]}</Text>
            <Text className="text-zinc-200 font-medium mb-1">{bloque.titulo}</Text>
            <Text className="text-zinc-400 text-xs mb-2">{bloque.descripcion}</Text>
            {bloque.ejercicios.map((ej, i) => (
              <Text key={i} className="text-zinc-300 text-sm">• {ej}</Text>
            ))}
          </View>
        );
      })}

      <View className="bg-zinc-800/40 border border-zinc-800 rounded-xl p-4 mb-10">
        <Text className="text-zinc-400 text-xs">
          <Text className="text-red-600 font-medium">Nota de temporada: </Text>
          {clase.notasMonitor}
        </Text>
      </View>
    </ScrollView>
  );
}

function construirHtmlClase(clase: ClaseDojoValidada): string {
  const bloqueKeys = ["jumbiUndo", "hojoUndo", "kihonKata", "bloquePrincipal"] as const;
  const bloquesHtml = bloqueKeys
    .map((key) => {
      const b = clase.bloques[key];
      return `<h3 style="color:#dc2626">${TITULOS[key]}</h3>
        <p><strong>${b.titulo}</strong></p>
        <p>${b.descripcion}</p>
        <ul>${b.ejercicios.map((e) => `<li>${e}</li>`).join("")}</ul>`;
    })
    .join("<hr/>");

  return `<html><body style="font-family: sans-serif; padding: 20px;">
    <h1>Clase — ${clase.metadata.mesTemporada}</h1>
    <p>${clase.metadata.estilo} (${clase.metadata.linea}) · ${clase.metadata.publico} · Nivel ${clase.metadata.nivel}</p>
    ${bloquesHtml}
    <p><em>${clase.notasMonitor}</em></p>
  </body></html>`;
}
