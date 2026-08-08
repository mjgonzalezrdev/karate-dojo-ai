import * as SQLite from "expo-sqlite";
import type { ClaseDojoValidada, ConfiguracionDojo } from "@dojo/agent-core";

/**
 * Memoria local del Dojo (móvil): guarda configuración de estilo/línea y el
 * historial de clases generadas, para funcionar también sin conexión y
 * sincronizar después contra Supabase (ver sync.ts — pendiente de credenciales
 * reales del usuario).
 */
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("dojo_ai.db");
  }
  return dbPromise;
}

export async function initDb() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS configuracion_dojo (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      estilo TEXT NOT NULL,
      linea TEXT NOT NULL,
      nombreDojo TEXT
    );
    CREATE TABLE IF NOT EXISTS historial_clases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT NOT NULL,
      objetivoPrincipal TEXT NOT NULL,
      claseJson TEXT NOT NULL,
      sincronizado INTEGER DEFAULT 0
    );
  `);
}

export async function guardarConfiguracionDojo(config: ConfiguracionDojo) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO configuracion_dojo (id, estilo, linea, nombreDojo) VALUES (1, ?, ?, ?)`,
    [config.estilo, config.linea, config.nombreDojo ?? null]
  );
}

export async function obtenerConfiguracionDojo(): Promise<ConfiguracionDojo | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<any>(`SELECT * FROM configuracion_dojo WHERE id = 1`);
  if (!row) return null;
  return { estilo: row.estilo, linea: row.linea, nombreDojo: row.nombreDojo };
}

export async function guardarClaseEnHistorial(clase: ClaseDojoValidada) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO historial_clases (fecha, objetivoPrincipal, claseJson) VALUES (?, ?, ?)`,
    [clase.metadata.fecha, clase.metadata.objetivoPrincipal, JSON.stringify(clase)]
  );
}

export async function obtenerHistorialReciente(limite = 5): Promise<ClaseDojoValidada[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<any>(
    `SELECT claseJson FROM historial_clases ORDER BY id DESC LIMIT ?`,
    [limite]
  );
  return rows.map((r) => JSON.parse(r.claseJson));
}
