# Dojo AI — Ecosistema Multiplataforma para Monitores de Karate

Monorepo (Turborepo + pnpm) con arquitectura Agentic Development:

```
apps/
  web/            → Next.js 14 (App Router) + Tailwind + Web Speech API
  mobile/         → Expo (React Native) + React Native Paper/NativeWind + voz nativa
packages/
  agent-core/     → Backend de agentes compartido (Anthropic SDK, schemas Zod, skills)
```

## 1. Requisitos

- Node.js ≥ 18.18
- pnpm ≥ 9 (`npm install -g pnpm`)
- Cuenta de Anthropic con API key (https://console.anthropic.com)
- Para Android: Expo Go instalado en el móvil, o Android Studio si prefieres emulador

## 2. Instalación

```bash
pnpm install
```

Esto instala dependencias de las 3 workspaces (web, mobile, agent-core) de una vez,
enlazando `@dojo/agent-core` como paquete local en ambos frontends.

## 3. Variables de entorno

**apps/web/.env.local** (copia `apps/web/.env.example`):
```
ANTHROPIC_API_KEY=sk-ant-...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
```

**apps/mobile/.env** (copia `apps/mobile/.env.example`):
```
EXPO_PUBLIC_DOJO_API_URL=https://tu-web-desplegada.vercel.app
```
> La app móvil NO llama directamente a Anthropic — consume el endpoint
> `/api/generate-class` de la web, que sí tiene la API key en servidor.
> Para desarrollar en local, despliega la web (o usa `pnpm dev:web` +
> un túnel como `ngrok`/`expo tunnel`) y apunta esa URL aquí.

## 4. Arrancar en desarrollo

```bash
# Web
pnpm dev:web        # http://localhost:3000

# Mobile (Expo)
pnpm dev:mobile      # escanea el QR con Expo Go en tu Android
```

## 5. Qué falta configurar tú mismo (no incluido por depender de tus credenciales)

- **Supabase**: crear el proyecto, las tablas (`historial_clases`, `configuracion_dojo`)
  y el módulo `sync.ts` en mobile que suba lo que hay en SQLite local cuando haya red.
  El agent-core y el schema (`ClaseDojoSchema`) ya están listos para mapear 1:1 a esas tablas.
- **Despliegue de la web** (Vercel recomendado) para que mobile tenga una URL estable.
- **Icono/splash de Android** y firma de la APK/AAB para publicar.
- **@react-native-voice/voice** requiere un dev build de Expo (no funciona en Expo Go
  a partir de SDK 51 para módulos nativos custom) — usa `expo prebuild` + `eas build`
  o `expo run:android`.

## 6. Estructura de un JSON de clase (contrato compartido web/mobile)

Ver `packages/agent-core/src/schemas/dojoClass.schema.ts` — es la fuente de verdad
validada con Zod. Todo lo que generan los agentes pasa por `formatDojoClassJson()`
antes de llegar a cualquier UI.

## 7. Próximos pasos sugeridos (fuera del alcance de este scaffold)

- Tests (Vitest para agent-core, Playwright para web).
- Pantalla de configuración del Dojo (cambiar estilo/línea) en ambas plataformas.
- Historial completo sincronizado (actualmente el historial mobile es solo local).
- Streaming de la respuesta de Claude para feedback en tiempo real en el wizard.
# karate-dojo-ai
