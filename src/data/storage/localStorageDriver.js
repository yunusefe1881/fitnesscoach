/**
 * Low-level persistence driver.
 *
 * This is the ONLY file in the application that touches `window.localStorage`.
 * Every table is stored as a JSON array under its own key. To migrate to a
 * server database, replace the repository layer (see ../db.js) with one that
 * calls an HTTP API; nothing above the repositories needs to change.
 *
 * NOTE: LocalStorage is a prototype store only. It is not secure, not shared
 * between devices/browsers, and not synchronized.
 */
const PREFIX = 'fitcoach:';

function safeParse(raw, fallback) {
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export const localStorageDriver = {
  readTable(table) {
    return safeParse(localStorage.getItem(PREFIX + 'table:' + table), []);
  },

  writeTable(table, rows) {
    try {
      localStorage.setItem(PREFIX + 'table:' + table, JSON.stringify(rows));
    } catch (err) {
      // Most likely QuotaExceededError (e.g. very large profile photos).
      throw new Error('Tarayıcı depolama alanı dolu. Daha küçük bir görsel deneyin veya demo verilerini sıfırlayın.');
    }
  },

  readValue(key, fallback = null) {
    return safeParse(localStorage.getItem(PREFIX + key), fallback);
  },

  writeValue(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },

  removeValue(key) {
    localStorage.removeItem(PREFIX + key);
  },

  /** Fires when another browser tab changes app data (keeps tabs in sync). */
  onExternalChange(callback) {
    const handler = (event) => {
      if (event.key && event.key.startsWith(PREFIX + 'table:')) callback(event.key.slice(PREFIX.length + 6));
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },

  /** Removes every key written by this app. */
  clearAll() {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  },
};
