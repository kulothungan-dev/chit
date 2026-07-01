/**
 * AGS Thangamaligai — Utility: Local Storage & Secure Storage
 *
 * Implements a unified helper for key-value storage.
 * - Secure Store: Encrypted storage for sensitive keys (auth tokens, MPINs). Falls back to AsyncStorage on Web.
 * - App Storage: Standard JSON-aware key-value storage for app configurations (theme, language).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Check if SecureStore is available on the current platform.
 * It is generally not available on the Web.
 */
const isSecureStoreAvailable = Platform.OS !== 'web';

// ─── Secure Storage (Sensitive Data) ──────────────────────────────────────────

/**
 * Securely saves a string value.
 * Falls back to AsyncStorage on Web.
 */
export async function saveSecureItem(key: string, value: string): Promise<void> {
  try {
    if (isSecureStoreAvailable) {
      await SecureStore.setItemAsync(key, value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED,
      });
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
 * Falls back to AsyncStorage on Web.
 */
export async function getSecureItem(key: string): Promise<string | null> {
  try {
    if (isSecureStoreAvailable) {
      return await SecureStore.getItemAsync(key);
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
 * Falls back to AsyncStorage on Web.
 */
export async function deleteSecureItem(key: string): Promise<void> {
  try {
    if (isSecureStoreAvailable) {
      await SecureStore.deleteItemAsync(key);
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
    await AsyncStorage.setItem(key, stringValue);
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
    const stringValue = await AsyncStorage.getItem(key);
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
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing item [${key}]:`, error);
    throw error;
  }
}

/**
 * Clears all standard AsyncStorage data (excluding SecureStore).
 */
export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Error clearing AsyncStorage:', error);
    throw error;
  }
}

/**
 * Custom storage adapter for Zustand persistence.
 * Permits using AsyncStorage easily with Zustand's persist middleware.
 */
export const zustandAsyncStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return await AsyncStorage.getItem(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await AsyncStorage.removeItem(name);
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
