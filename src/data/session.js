/**
 * Session persistence. In production this becomes an HTTP-only cookie / JWT
 * handled by the server; the auth service is the only consumer.
 */
import { localStorageDriver } from './storage/localStorageDriver.js';

const SESSION_KEY = 'session';

export const sessionStore = {
  get: () => localStorageDriver.readValue(SESSION_KEY),
  set: (session) => localStorageDriver.writeValue(SESSION_KEY, session),
  clear: () => localStorageDriver.removeValue(SESSION_KEY),
};
