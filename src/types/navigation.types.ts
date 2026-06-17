/**
 * AGS Thangamaligai — Types: Navigation
 *
 * Typed route params for Expo Router's typed routes.
 * Each key maps to an app route.
 */

// ─── Route Param Map ─────────────────────────────────────────────────────────

export type RootParamList = {
  // Auth
  '/(auth)/login': undefined;
  '/(auth)/signup': undefined;

  // Tabs (no params — they are roots)
  '/(app)/(tabs)/': undefined;
  '/(app)/(tabs)/schemes': undefined;
  '/(app)/(tabs)/rate-chart': undefined;
  '/(app)/(tabs)/profile': undefined;

  // Stack screens
  '/(app)/schemes/[id]': { id: string };
  '/(app)/payment-history': undefined;
  '/(app)/change-pin': undefined;
  '/(app)/language': undefined;
  '/(app)/edit-profile': undefined;

  // Static screens
  '/(app)/static/about': undefined;
  '/(app)/static/refund-policy': undefined;
  '/(app)/static/privacy-policy': undefined;
  '/(app)/static/terms': undefined;
  '/(app)/static/contact': undefined;

  // Not found
  '+not-found': undefined;
};

// ─── Navigation Event Types ──────────────────────────────────────────────────

export interface DrawerNavigationState {
  isOpen: boolean;
  activeRoute: keyof RootParamList | null;
}
