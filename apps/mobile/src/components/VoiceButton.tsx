import { useEffect, useState } from "react";
import { TouchableOpacity, Text, View } from "react-native";
import Voice, { SpeechResultsEvent } from "@react-native-voice/voice";

interface VoiceButtonProps {
  onResult: (transcript: string) => void;
}

/**
 * Dictado por voz nativo en Android usando @react-native-voice/voice.
 * Permite al monitor dictar requerimientos de la clase desde el tatami
 * sin tener que escribir en el móvil.
 */
export default function VoiceButton({ onResult }: VoiceButtonProps) {
  const [escuchando, setEscuchando] = useState(false);

  useEffect(() => {
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      const texto = e.value?.[0] ?? "";
      if (texto) onResult(texto);
      setEscuchando(false);
    };
    Voice.onSpeechError = () => setEscuchando(false);

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [onResult]);

  async function toggle() {
    try {
      if (escuchando) {
        await Voice.stop();
        setEscuchando(false);
      } else {
        await Voice.start("es-ES");
        setEscuchando(true);
      }
    } catch (e) {
      setEscuchando(false);
    }
  }

  return (
    <TouchableOpacity
      onPress={toggle}
      className={`flex-row items-center gap-2 rounded-lg border px-3 py-2 ${
        escuchando ? "border-red-600 bg-red-600/10" : "border-zinc-700 bg-zinc-900"
      }`}
    >
      <View className={`h-2 w-2 rounded-full ${escuchando ? "bg-red-600" : "bg-zinc-500"}`} />
      <Text className={escuchando ? "text-red-500" : "text-zinc-300"}>
        {escuchando ? "Escuchando…" : "Dictar requerimientos"}
      </Text>
    </TouchableOpacity>
  );
}
