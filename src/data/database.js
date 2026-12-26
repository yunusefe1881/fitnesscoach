/**
 * Database bootstrap: seeds demo data on first run and exposes a reset.
 * A real backend would run migrations here instead.
 */
import { localStorageDriver } from './storage/localStorageDriver.js';
import { notifyChange } from './db.js';
import { seedDatabase } from './seed.js';
import { TABLES } from './repositories.js';
import { migrateExerciseNames, migrateToTurkish } from './migrations.js';

const SCHEMA_VERSION = 3;
const META_KEY = 'meta';

let syncing = false;

export function initDatabase() {
  if (!syncing) {
    localStorageDriver.onExternalChange((table) => notifyChange(table));
    syncing = true;
  }
  const meta = localStorageDriver.readValue(META_KEY);
  if (meta?.schemaVersion === 1 || meta?.schemaVersion === 2) {
    if (meta.schemaVersion === 1) migrateToTurkish();
    migrateExerciseNames();
    localStorageDriver.writeValue(META_KEY, { ...meta, schemaVersion: SCHEMA_VERSION });
  } else if (!meta || meta.schemaVersion !== SCHEMA_VERSION) {
    const result = seedDatabase();
    localStorageDriver.writeValue(META_KEY, { schemaVersion: SCHEMA_VERSION, ...result });
  }
}

/** Snapshot of every table — handy for backups or seeding a SQL database. */
export function exportDatabase() {
  const tables = {};
  Object.values(TABLES).forEach((table) => {
    tables[table] = localStorageDriver.readTable(table).map(({ password, ...row }) => row);
  });
  return { exportedAt: new Date().toISOString(), schemaVersion: SCHEMA_VERSION, tables };
}

export function resetDatabase() {
  localStorageDriver.clearAll();
  initDatabase();
  notifyChange('*');
}
