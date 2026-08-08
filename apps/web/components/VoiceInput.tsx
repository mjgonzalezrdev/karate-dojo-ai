"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";

interface VoiceInputProps {
  onResult: (transcript: string) => void;
  label?: string;
}

/**
 * Entrada por voz para la web usando Web Speech API (es-ES).
 * Diseñada para que el monitor dicte requerimientos de clase directamente
 * desde el tatami sin escribir.
 */
export default function VoiceInput({ onResult, label = "Dictar requerimientos" }: VoiceInputProps) {
  const [escuchando, setEscuchando] = useState(false);
  const [soportado, setSoportado] = useState(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSoportado(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "es-ES";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      setEscuchando(false);
    };

    recognition.onerror = () => setEscuchando(false);
    recognition.onend = () => setEscuchando(false);

    recognitionRef.current = recognition;
  }, [onResult]);

  const toggleEscucha = () => {
    if (!recognitionRef.current) return;
    if (escuchando) {
      recognitionRef.current.stop();
      setEscuchando(false);
    } else {
      recognitionRef.current.start();
      setEscuchando(true);
    }
  };

  if (!soportado) {
    return (
      <p className="text-xs text-zinc-500">
        Dictado por voz no soportado en este navegador (prueba Chrome/Edge).
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleEscucha}
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
        escuchando
          ? "border-dojo-accent bg-dojo-accent/10 text-dojo-accent animate-pulse"
          : "border-dojo-border bg-dojo-panel text-zinc-300 hover:border-dojo-accent/60"
      }`}
    >
      {escuchando ? <MicOff size={16} /> : <Mic size={16} />}
      {escuchando ? "Escuchando…" : label}
    </button>
  );
}
