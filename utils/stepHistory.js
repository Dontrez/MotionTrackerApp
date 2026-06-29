import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * stepHistory.js
 *
 * Persists daily step counts to device storage so the History screen
 * can show progress across multiple days/sessions.
 *
 * Data shape stored under STORAGE_KEY:
 *   { "2026-07-01": 4213, "2026-06-30": 5890, ... }
 */

const STORAGE_KEY = '@motion_tracker_step_history';

/** Returns today's date as a YYYY-MM-DD string (local time). */
export function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Loads the full history map from storage.
 * @returns {Promise<Object<string, number>>}
 */
export async function loadHistory() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.warn('Failed to load step history:', err);
    return {};
  }
}

/**
 * Updates today's step count in storage. Overwrites, since the
 * HomeScreen always passes the current running total for today.
 * @param {number} steps
 * @returns {Promise<Object<string, number>>} the updated history map
 */
export async function saveTodaySteps(steps) {
  try {
    const history = await loadHistory();
    history[getTodayKey()] = steps;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    return history;
  } catch (err) {
    console.warn('Failed to save step history:', err);
    return null;
  }
}

/**
 * Returns history entries sorted most-recent-first, as an array of
 * { date, steps } objects, convenient for rendering in a list.
 * @returns {Promise<Array<{date: string, steps: number}>>}
 */
export async function getSortedHistory() {
  const history = await loadHistory();
  return Object.entries(history)
    .map(([date, steps]) => ({ date, steps }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Clears all stored step history. Used by the "Clear History" action. */
export async function clearHistory() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear step history:', err);
  }
}
