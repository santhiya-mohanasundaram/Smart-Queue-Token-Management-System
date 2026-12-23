/**
 * LocalStorage persistence helper.
 * Designed as an isolated service layer so it can be cleanly swapped
 * with REST API calls to a future Java Spring Boot + MySQL backend.
 */

const PREFIX = 'verdant_queue_v1_';

export const STORAGE_KEYS = {
  LANGUAGE: `${PREFIX}lang`,
  AUTH_USER: `${PREFIX}auth_user`,
  DEPARTMENTS: `${PREFIX}departments`,
  DOCTORS: `${PREFIX}doctors`,
  COUNTERS: `${PREFIX}counters`,
  STAFF: `${PREFIX}staff`,
  TOKENS: `${PREFIX}tokens`,
  SETTINGS: `${PREFIX}settings`,
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}
