/**
 * AGS Thangamaligai — Utility: File System
 *
 * Wraps expo-file-system (legacy API) to provide key filesystem operations:
 * - Read / write / delete local files
 * - Create / list directories
 * - File download from URL
 * - Disk storage information
 * Supports safe fallbacks if run on Web.
 */

import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

/**
 * Standard directories.
 * Note: These are null on Web.
 */
export const DIRECTORIES = {
  document: FileSystem.documentDirectory,
  cache: FileSystem.cacheDirectory,
};

/**
 * Checks if the file system is available on the current platform.
 */
export function isFileSystemSupported(): boolean {
  return !isWeb && DIRECTORIES.document !== null;
}

/**
 * Ensures a directory path exists. If not, it creates it.
 */
export async function ensureDirectoryExists(dirUri: string): Promise<void> {
  if (isWeb) return;
  try {
    const dirInfo = await FileSystem.getInfoAsync(dirUri);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dirUri, { intermediates: true });
    }
  } catch (error) {
    console.error(`FileSystem: Failed to ensure directory exists [${dirUri}]:`, error);
    throw error;
  }
}

/**
 * Writes text content to a local file.
 */
export async function writeFile(fileUri: string, content: string): Promise<void> {
  if (isWeb) {
    console.warn('FileSystem: writeFile is not supported on Web.');
    return;
  }
  try {
    const parentDir = fileUri.substring(0, fileUri.lastIndexOf('/'));
    await ensureDirectoryExists(parentDir);
    await FileSystem.writeAsStringAsync(fileUri, content, {
      encoding: FileSystem.EncodingType.UTF8,
    });
  } catch (error) {
    console.error(`FileSystem: Failed to write file [${fileUri}]:`, error);
    throw error;
  }
}

/**
 * Reads text content from a local file.
 */
export async function readFile(fileUri: string): Promise<string | null> {
  if (isWeb) {
    console.warn('FileSystem: readFile is not supported on Web.');
    return null;
  }
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (!fileInfo.exists) {
      return null;
    }
    return await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
  } catch (error) {
    console.error(`FileSystem: Failed to read file [${fileUri}]:`, error);
    return null;
  }
}

/**
 * Deletes a file or directory.
 */
export async function deletePath(pathUri: string): Promise<void> {
  if (isWeb) return;
  try {
    const fileInfo = await FileSystem.getInfoAsync(pathUri);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(pathUri, { idempotent: true });
    }
  } catch (error) {
    console.error(`FileSystem: Failed to delete path [${pathUri}]:`, error);
    throw error;
  }
}

/**
 * Gets info about a file or directory.
 */
export async function getPathInfo(pathUri: string): Promise<FileSystem.FileInfo | null> {
  if (isWeb) return null;
  try {
    return await FileSystem.getInfoAsync(pathUri);
  } catch (error) {
    console.error(`FileSystem: Failed to get path info [${pathUri}]:`, error);
    return null;
  }
}

/**
 * Lists the contents of a directory.
 */
export async function listDirectory(dirUri: string): Promise<string[]> {
  if (isWeb) return [];
  try {
    await ensureDirectoryExists(dirUri);
    return await FileSystem.readDirectoryAsync(dirUri);
  } catch (error) {
    console.error(`FileSystem: Failed to list directory [${dirUri}]:`, error);
    return [];
  }
}

/**
 * Downloads a file from a remote URL to local storage.
 * Returns the local file URI if successful.
 */
export async function downloadFile(url: string, fileName: string, directoryUri = DIRECTORIES.document): Promise<string | null> {
  if (isWeb) {
    console.warn('FileSystem: downloadFile is not supported on Web.');
    return null;
  }
  if (!directoryUri) {
    console.error('FileSystem: downloadFile requires a valid directory URI.');
    return null;
  }
  try {
    await ensureDirectoryExists(directoryUri);
    const localUri = `${directoryUri}${fileName}`;
    const result = await FileSystem.downloadAsync(url, localUri);
    if (result.status === 200) {
      return result.uri;
    }
    console.error(`FileSystem: Download failed with status ${result.status} for URL ${url}`);
    return null;
  } catch (error) {
    console.error(`FileSystem: Failed to download file from [${url}] to [${fileName}]:`, error);
    return null;
  }
}

/**
 * Returns available free space on the device's disk storage in bytes.
 */
export async function getAvailableDiskSpace(): Promise<number> {
  if (isWeb) return 0;
  try {
    return await FileSystem.getFreeDiskStorageAsync();
  } catch (error) {
    console.error('FileSystem: Failed to get free disk space:', error);
    return 0;
  }
}

/**
 * Returns total disk storage space in bytes.
 */
export async function getTotalDiskSpace(): Promise<number> {
  if (isWeb) return 0;
  try {
    return await FileSystem.getTotalDiskCapacityAsync();
  } catch (error) {
    console.error('FileSystem: Failed to get total disk space:', error);
    return 0;
  }
}
