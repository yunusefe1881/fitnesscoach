/**
 * Generic, table-oriented repository on top of the storage driver.
 *
 * The API is intentionally SQL-shaped and asynchronous:
 *   findAll({ where, orderBy, limit })  ->  SELECT ... WHERE ... ORDER BY ... LIMIT
 *   findById(id)                         ->  SELECT ... WHERE id = ?
 *   insert(row) / update(id, patch) / remove(id) / removeWhere(where)
 *
 * Because every call already returns a Promise, swapping this implementation
 * for a REST/MySQL-backed one does not affect the service layer or the UI.
 */
import { localStorageDriver as driver } from './storage/localStorageDriver.js';
import { generateId } from '../utils/id.js';

const listeners = new Set();

/** Subscribe to data changes. Returns an unsubscribe function. */
export function subscribeToChanges(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifyChange(table) {
  listeners.forEach((listener) => listener(table));
}

function matches(row, where) {
  if (!where) return true;
  return Object.entries(where).every(([key, expected]) => {
    if (Array.isArray(expected)) return expected.includes(row[key]); // WHERE key IN (...)
    return row[key] === expected;
  });
}

function sortRows(rows, orderBy) {
  if (!orderBy) return rows;
  const [field, direction = 'asc'] = orderBy;
  const factor = direction === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    if (a[field] === b[field]) return 0;
    if (a[field] == null) return 1;
    if (b[field] == null) return -1;
    return a[field] > b[field] ? factor : -factor;
  });
}

export class Repository {
  constructor(table) {
    this.table = table;
  }

  _read() {
    return driver.readTable(this.table);
  }

  _write(rows) {
    driver.writeTable(this.table, rows);
    notifyChange(this.table);
  }

  async findAll({ where, orderBy, limit } = {}) {
    let rows = this._read().filter((row) => matches(row, where));
    rows = sortRows(rows, orderBy);
    return limit ? rows.slice(0, limit) : rows;
  }

  async findOne(where) {
    return this._read().find((row) => matches(row, where)) || null;
  }

  async findById(id) {
    return this._read().find((row) => row.id === id) || null;
  }

  async count(where) {
    return this._read().filter((row) => matches(row, where)).length;
  }

  async insert(data) {
    const now = new Date().toISOString();
    const row = { id: data.id || generateId(this.table), createdAt: now, updatedAt: now, ...data };
    const rows = this._read();
    rows.push(row);
    this._write(rows);
    return row;
  }

  async update(id, patch) {
    const rows = this._read();
    const index = rows.findIndex((row) => row.id === id);
    if (index === -1) throw new Error(`Record not found in ${this.table}`);
    rows[index] = { ...rows[index], ...patch, id, updatedAt: new Date().toISOString() };
    this._write(rows);
    return rows[index];
  }

  /** UPDATE ... WHERE ... for several rows at once. */
  async updateWhere(where, patch) {
    const rows = this._read();
    let changed = 0;
    const now = new Date().toISOString();
    const next = rows.map((row) => {
      if (!matches(row, where)) return row;
      changed += 1;
      return { ...row, ...patch, updatedAt: now };
    });
    if (changed) this._write(next);
    return changed;
  }

  async remove(id) {
    const rows = this._read();
    const next = rows.filter((row) => row.id !== id);
    if (next.length !== rows.length) this._write(next);
    return rows.length !== next.length;
  }

  async removeWhere(where) {
    const rows = this._read();
    const next = rows.filter((row) => !matches(row, where));
    if (next.length !== rows.length) this._write(next);
    return rows.length - next.length;
  }

  /** Replace the whole table (used by seeding only). */
  replaceAll(rows) {
    driver.writeTable(this.table, rows);
  }
}
