import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dojo AI — Planificador de Clases",
  description: "Ecosistema AI-First para monitores de Karate Goju-Ryu",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-dojo-bg text-zinc-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
