/**
 * AGS Thangamaligai — Utility: Local Storage & Secure Storage
 *
 * Implements a unified helper for key-value storage using AsyncStorage.
 * MMKV is intentionally not used because the app targets the classic
 * (non-TurboModules) React Native architecture.
 *
 * - Secure Store  : Sensitive keys (auth tokens, MPINs) — namespaced with `__secure__` prefix.
 * - App Storage   : General app config (theme, language) — stored as JSON strings.
 * - Zustand adapters: `zustandAsyncStorage` and `zustandSecureStorage` for persist middleware.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SECURE_PREFIX = '__secure__';

// ─── Secure Storage (Sensitive Data) ──────────────────────────────────────────

/**
 * Securely saves a string value.
 * Uses expo-secure-store on native (iOS/Android Keychain/Keystore) and AsyncStorage on Web.
 */
export async function saveSecureItem(key: string, value: string): Promise<void> {
  try {
    const fullKey = `${SECURE_PREFIX}${key}`;
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(fullKey, value);
    } else {
      await SecureStore.setItemAsync(fullKey, value);
    }
  } catch (error) {
    console.error(`Error saving secure item [${key}]:`, error);
    throw error;
  }
}

/**
 * Retrieves a securely saved string value.
 */
export async function getSecureItem(key: string): Promise<string | null> {
  try {
    const fullKey = `${SECURE_PREFIX}${key}`;
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(fullKey);
    } else {
      return await SecureStore.getItemAsync(fullKey);
    }
  } catch (error) {
    console.error(`Error retrieving secure item [${key}]:`, error);
    return null;
  }
}

/**
 * Deletes a securely saved item.
 */
export async function deleteSecureItem(key: string): Promise<void> {
  try {
    const fullKey = `${SECURE_PREFIX}${key}`;
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(fullKey);
    } else {
      await SecureStore.deleteItemAsync(fullKey);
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
    await AsyncStorage.setItem(key, JSON.stringify(value));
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
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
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
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing item [${key}]:`, error);
    throw error;
  }
}

/**
 * Clears all standard storage data.
 * Note: Does NOT clear secure-namespaced keys to avoid wiping auth state.
 */
export async function clearAll(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const appKeys = keys.filter((k) => !k.startsWith(SECURE_PREFIX));
    if (appKeys.length > 0) {
      await AsyncStorage.multiRemove(appKeys);
    }
  } catch (error) {
    console.error('Error clearing storage:', error);
    throw error;
  }
}

// ─── Zustand Storage Adapters ─────────────────────────────────────────────────

/**
 * Standard Zustand persist adapter backed by AsyncStorage.
 */
export const zustandAsyncStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await AsyncStorage.removeItem(name);
  },
};

/**
 * Secure Zustand persist adapter — keys are namespaced with `__secure__`.
 * Used for sensitive Zustand slices such as auth state.
 */
export const zustandSecureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return getSecureItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await saveSecureItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await deleteSecureItem(name);
  },
};
