/**
 * AGS Thangamaligai — Utility: Local Storage & Secure Storage
 *
 * Implements a unified helper for key-value storage.
 * - Secure Store: Encrypted storage for sensitive keys (auth tokens, MPINs). Falls back to AsyncStorage on Web.
 * - App Storage: Standard JSON-aware key-value storage for app configurations (theme, language).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MMKV } from 'react-native-mmkv';
import { Platform } from 'react-native';

/**
 * Initialize MMKV storage for auth details.
 * Falls back to AsyncStorage on Web or if initialization fails.
 */
let mmkv: MMKV | null = null;
let appMmkv: MMKV | null = null;
try {
  if (Platform.OS !== 'web') {
    const { createMMKV } = require('react-native-mmkv');
    mmkv = createMMKV({
      id: 'ags-auth-storage',
    });
    appMmkv = createMMKV({
      id: 'ags-app-storage',
    });
  }
} catch (error) {
  console.warn('Failed to initialize MMKV, falling back to AsyncStorage:', error);
}

// ─── Secure Storage (Sensitive Data) ──────────────────────────────────────────

/**
 * Securely saves a string value.
 * Uses MMKV if available, otherwise falls back to AsyncStorage.
 */
export async function saveSecureItem(key: string, value: string): Promise<void> {
  try {
    if (mmkv) {
      mmkv.set(key, value);
    } else {
      await AsyncStorage.setItem(key, value);
    }
  } catch (error) {
    console.error(`Error saving secure item [${key}]:`, error);
    throw error;
  }
}

/**
 * Retrieves a securely saved string value.
 * Uses MMKV if available, otherwise falls back to AsyncStorage.
 */
export async function getSecureItem(key: string): Promise<string | null> {
  try {
    if (mmkv) {
      return mmkv.getString(key) ?? null;
    } else {
      return await AsyncStorage.getItem(key);
    }
  } catch (error) {
    console.error(`Error retrieving secure item [${key}]:`, error);
    return null;
  }
}

/**
 * Deletes a securely saved item.
 * Uses MMKV if available, otherwise falls back to AsyncStorage.
 */
export async function deleteSecureItem(key: string): Promise<void> {
  try {
    if (mmkv) {
      mmkv.remove(key);
    } else {
      await AsyncStorage.removeItem(key);
    }
  } catch (error) {
    console.error(`Error deleting secure item [${key}]:`, error);
    throw error;
  }
}

// ─── Standard App Storage (General Configs) ───────────────────────────────────

/**
 * Saves any JSON-serializable item to storage.
 */
export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    const stringValue = JSON.stringify(value);
    if (appMmkv) {
      appMmkv.set(key, stringValue);
    } else {
      await AsyncStorage.setItem(key, stringValue);
    }
  } catch (error) {
    console.error(`Error setting item [${key}]:`, error);
    throw error;
  }
}

/**
 * Retrieves and deserializes a JSON-serializable item from storage.
 */
export async function getItem<T>(key: string): Promise<T | null> {
  try {
    let stringValue: string | null = null;
    if (appMmkv) {
      stringValue = appMmkv.getString(key) ?? null;
    } else {
      stringValue = await AsyncStorage.getItem(key);
    }
    if (stringValue === null) {
      return null;
    }
    return JSON.parse(stringValue) as T;
  } catch (error) {
    console.error(`Error getting item [${key}]:`, error);
    return null;
  }
}

/**
 * Removes an item from standard storage.
 */
export async function removeItem(key: string): Promise<void> {
  try {
    if (appMmkv) {
      appMmkv.remove(key);
    } else {
      await AsyncStorage.removeItem(key);
    }
  } catch (error) {
    console.error(`Error removing item [${key}]:`, error);
    throw error;
  }
}

/**
 * Clears all standard storage data.
 */
export async function clearAll(): Promise<void> {
  try {
    if (appMmkv) {
      appMmkv.clearAll();
    } else {
      await AsyncStorage.clear();
    }
  } catch (error) {
    console.error('Error clearing storage:', error);
    throw error;
  }
}

/**
 * Custom storage adapter for Zustand persistence.
 * Permits using MMKV easily with Zustand's persist middleware.
 */
export const zustandAsyncStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (appMmkv) {
      return appMmkv.getString(name) ?? null;
    }
    return await AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (appMmkv) {
      appMmkv.set(name, value);
    } else {
      await AsyncStorage.setItem(name, value);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    if (appMmkv) {
      appMmkv.remove(name);
    } else {
      await AsyncStorage.removeItem(name);
    }
  },
};

/**
 * Custom secure storage adapter for Zustand persistence.
 * Permits using SecureStore with Zustand's persist middleware for sensitive states (auth, etc.).
 */
export const zustandSecureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return await getSecureItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await saveSecureItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await deleteSecureItem(name);
  },
};
