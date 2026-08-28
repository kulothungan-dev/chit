/**
 * AGS Thangamaligai — API Endpoints Registry
 *
 * Single source of truth for every API route string.
 * No hardcoded URLs anywhere else in the app.
 *
 * Base URL is read from: src/constants/config.ts → EXPO_PUBLIC_API_URL
 */

export const Endpoints = {
  // ── Auth ────────────────────────────────────────────────────────────────────
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    refreshToken: '/auth/refresh-token',
    sendOtp: '/auth/send-otp',
    verifyOtp: '/auth/verify-otp',
    changePin: '/auth/change-pin',
    resetPin: '/auth/reset-pin',
  },

  // ── User ────────────────────────────────────────────────────────────────────
  user: {
    profile: '/user/profile',
    updateProfile: '/user/profile',
    uploadAvatar: '/user/avatar',
    settings: '/user/settings',
    updateSettings: '/user/settings',
    deleteAccount: '/user/account',
  },

  // ── Schemes ─────────────────────────────────────────────────────────────────
  schemes: {
    list: '/schemes',
    detail: (id: string) => `/schemes/${id}`,
    instalments: (id: string) => `/schemes/${id}/instalments`,
    types: '/schemes/types',
  },

  // ── Payments ────────────────────────────────────────────────────────────────
  payments: {
    list: '/payments',
    detail: (id: string) => `/payments/${id}`,
    payNow: (schemeId: string) => `/schemes/${schemeId}/pay`,
    verify: (id: string) => `/payments/${id}/verify`,
  },

  // ── Rates ───────────────────────────────────────────────────────────────────
  rates: {
    current: '/rates/current',
    history: '/rates/history',
    chart: '/rates/chart',
    export: '/rates/export',
  },

  // ── Notifications ────────────────────────────────────────────────────────────
  notifications: {
    list: '/notifications',
    count: '/notifications/count',
    markRead: '/notifications/mark-read',
    markAllRead: '/notifications/mark-all-read',
    /** Register an Expo Push Token for this device/user */
    registerToken: '/notifications/device-token',
    /** Unregister (DELETE) the push token on logout */
    unregisterToken: '/notifications/device-token',
  },

  // ── Static Content ───────────────────────────────────────────────────────────
  content: {
    about: '/content/about',
    refundPolicy: '/content/refund-policy',
    privacyPolicy: '/content/privacy-policy',
    terms: '/content/terms',
    contact: '/content/contact',
    banners: '/content/banners',
  },
} as const;
