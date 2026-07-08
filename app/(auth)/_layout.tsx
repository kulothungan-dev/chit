/**
 * AGS Thangamaligai — Auth Group Layout
 * Route group: /(auth)
 */

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />;
}
