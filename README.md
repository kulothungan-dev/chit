# AGS Thangamaligai — Gold Savings App

A mobile application for AGS Thangamaligai jewellery chit fund schemes. Members can enroll in gold savings plans, track live gold/silver rates, make instalment payments, and manage their profile — all in one place.

Built with **Expo SDK 56** (Expo Router), **React Native 0.85**, and **TypeScript**.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technologies Used](#technologies-used)
3. [Folder Structure](#folder-structure)
4. [Routing Structure](#routing-structure)
5. [Setup & Installation](#setup--installation)
6. [Environment Variables](#environment-variables)
7. [Scripts](#scripts)
8. [State Management](#state-management)
9. [API Integration](#api-integration)
10. [Components](#components)
11. [Feature Modules](#feature-modules)
12. [Localization (i18n)](#localization-i18n)
13. [Design System & Constants](#design-system--constants)
14. [Utilities](#utilities)
15. [Key Dependencies](#key-dependencies)

---

## Project Overview

AGS Thangamaligai is a React Native app targeting Android and iOS for managing jewellery chit fund (gold savings) schemes. Core capabilities include:

- **Authentication** — OTP-based mobile login, 4-digit MPIN, biometric unlock, and 3-step signup (personal details → KYC → MPIN).
- **Onboarding** — 3-slide animated introduction shown once on first launch.
- **Dashboard (Home)** — Live gold and silver rate cards with real-time micro-fluctuation simulation, active scheme summary, and quick pay shortcuts.
- **Rate Chart** — Historical gold and silver price trend charts (7-day / 30-day / 6-month) with a period statistics summary card.
- **My Schemes** — Enrolled scheme list (active and completed), scheme detail view with instalment history, and PDF receipt download/share.
- **Payments** — Instalment payment flow with OTP confirmation, live board rate calculation, idempotent transaction recording, and receipt generation.
- **Profile** — Editable personal details, KYC, nominee, bank details, language selector, security settings, and account management.
- **Static Pages** — Privacy Policy, Refund Policy, Terms & Conditions, and About Us.

---

## Technologies Used

| Category | Technology | Version |
|---|---|---|
| Framework | Expo | ~56.0.12 |
| Router | Expo Router | ~56.2.10 |
| Language | TypeScript | ~6.0.3 |
| UI Framework | React Native | ^0.85.3 |
| State Management | Zustand | ^5.0.14 |
| Server State | TanStack React Query | ^5.101.0 |
| Form Handling | React Hook Form + Zod | ^7.79.0 / ^4.4.3 |
| Secure Storage | expo-secure-store | ~56.0.4 |
| Async Storage | @react-native-async-storage/async-storage | 2.2.0 |
| HTTP Client | Axios | ^1.17.0 |
| Animations | React Native Reanimated | 4.3.1 |
| Charts | react-native-chart-kit | ^6.12.3 |
| Icons | @expo/vector-icons | ^15.0.2 |
| Fonts | Inter, Playfair Display (via @expo-google-fonts) | ^0.4.2 |
| Toasts | react-native-toast-message | ^2.4.0 |
| Gradients | expo-linear-gradient | ~56.0.4 |
| File System | expo-file-system | ~56.0.8 |
| Sharing | expo-sharing | ~56.0.21 |
| Image Picker | expo-image-picker | ~56.0.18 |
| Media Library | expo-media-library | ~56.0.9 |
| PDF/Print | expo-print | ~56.0.4 |

---

## Folder Structure

```
chit_ags/
├── app/                        # Expo Router file-based routes
│   ├── _layout.tsx             # Root layout — providers, fonts, auth guard
│   ├── index.tsx               # Entry redirect
│   ├── onboarding.tsx          # 3-slide onboarding (shown once)
│   ├── (auth)/                 # Unauthenticated screens
│   │   ├── _layout.tsx
│   │   ├── get-started.tsx     # Landing / splash for new users
│   │   ├── login.tsx           # MPIN + OTP login
│   │   ├── signup.tsx          # Step 1: Mobile & OTP registration
│   │   ├── personal-details.tsx # Step 2: Name, address, DOB
│   │   ├── kyc-details.tsx     # Step 3: PAN & Aadhaar
│   │   ├── create-mpin.tsx     # Set 4-digit MPIN
│   │   ├── account-created.tsx # Post-signup success splash
│   │   ├── forgot-mpin.tsx     # MPIN reset via OTP
│   │   └── mpin-reset-success.tsx
│   ├── (app)/                  # Authenticated screens
│   │   ├── _layout.tsx
│   │   ├── (tabs)/             # Bottom tab navigator
│   │   │   ├── _layout.tsx     # Tab bar config
│   │   │   ├── index.tsx       # Home / Dashboard
│   │   │   ├── rate-chart.tsx  # Live rate chart
│   │   │   ├── schemes.tsx     # My Schemes (list + receipts)
│   │   │   └── profile.tsx     # User profile & settings
│   │   ├── scheme-details.tsx  # Scheme detail + join flow
│   │   ├── investment.tsx      # Join new scheme form
│   │   ├── pay.tsx             # Instalment payment screen
│   │   ├── payment-history.tsx # Full transaction history
│   │   ├── edit-profile.tsx    # Edit all profile sections
│   │   └── change-pin.tsx      # Change MPIN
│   └── static/                 # Public static content pages
│       ├── about.tsx
│       ├── privacy.tsx
│       ├── refund.tsx
│       └── terms.tsx
│
├── src/                        # Application source code
│   ├── api/                    # API contracts & endpoint registry
│   │   ├── index.ts            # Barrel export
│   │   ├── endpoints.ts        # Single source of truth for all URLs
│   │   ├── auth.contracts.ts
│   │   ├── user.contracts.ts
│   │   ├── schemes.contracts.ts
│   │   ├── payments.contracts.ts
│   │   └── rates.contracts.ts
│   ├── components/
│   │   ├── SplashScreenView.tsx  # Animated branded splash
│   │   └── ui/                   # 33 reusable UI components
│   ├── constants/              # Design tokens
│   │   ├── colors.ts
│   │   ├── theme.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   ├── radius.ts
│   │   ├── shadows.ts
│   │   ├── icons.ts
│   │   ├── authTheme.ts
│   │   └── index.ts            # Barrel export
│   ├── features/               # Feature-scoped components & data
│   │   ├── home/
│   │   ├── rates/
│   │   └── schemes/
│   ├── hooks/
│   │   └── useTheme.ts
│   ├── stores/                 # Zustand global stores
│   │   ├── authStore.ts
│   │   ├── uiStore.ts
│   │   ├── schemeStore.ts
│   │   └── rateStore.ts
│   ├── types/                  # Shared TypeScript types
│   │   ├── index.ts
│   │   ├── api.types.ts
│   │   ├── user.types.ts
│   │   ├── scheme.types.ts
│   │   ├── payment.types.ts
│   │   ├── rate.types.ts
│   │   ├── settings.types.ts
│   │   ├── notification.types.ts
│   │   └── navigation.types.ts
│   └── utils/
│       ├── i18n.ts             # English/Tamil translation dictionary
│       ├── storage.ts          # AsyncStorage + SecureStore helpers
│       ├── schemeRules.ts      # Business rules resolver for schemes
│       ├── fileSystem.ts       # PDF/file download helpers
│       └── toast.tsx           # Custom toast configuration
│
├── assets/                     # Images, icons, splash assets
├── android/                    # Native Android project
├── ios/                        # Native iOS project
├── app.json                    # Expo configuration
├── babel.config.js
├── tsconfig.json
└── package.json
```

---

## Routing Structure

Expo Router file-based routing creates the following navigation tree:

```
/                               → Redirects based on auth state
/onboarding                     → First-launch onboarding (3 slides)

/(auth)/get-started             → Landing for unauthenticated users
/(auth)/login                   → Mobile + MPIN login
/(auth)/signup                  → OTP signup (step 1)
/(auth)/personal-details        → Signup step 2: name, address
/(auth)/kyc-details             → Signup step 3: PAN & Aadhaar
/(auth)/create-mpin             → Set new MPIN
/(auth)/account-created         → Post-signup success
/(auth)/forgot-mpin             → OTP-based MPIN reset
/(auth)/mpin-reset-success      → Reset confirmation

/(app)/(tabs)                   → Bottom tab: Home (Dashboard)
/(app)/(tabs)/rate-chart        → Bottom tab: Live Rate Chart
/(app)/(tabs)/schemes           → Bottom tab: My Schemes
/(app)/(tabs)/profile           → Bottom tab: Profile & Settings

/(app)/scheme-details           → Scheme detail & join screen
/(app)/investment               → Join new scheme form
/(app)/pay                      → Instalment payment
/(app)/payment-history          → Full transaction ledger
/(app)/edit-profile             → Edit profile (all sections)
/(app)/change-pin               → Change MPIN

/static/about                   → About AGS (public, no auth required)
/static/privacy                 → Privacy Policy
/static/refund                  → Refund Policy
/static/terms                   → Terms & Conditions
```

### Auth Guard

The root `_layout.tsx` contains an `AuthProtectedRoot` component that watches `token` and `isOnboardingCompleted` from Zustand. It enforces:

- No onboarding completed → `/onboarding`
- No token + not in `(auth)` → `/(auth)/get-started`
- Token present + in `(auth)` → `/(app)/(tabs)`

---

## Setup & Installation

### Prerequisites

- Node.js 20+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Android Studio (for Android) or Xcode (for iOS)
- An Android emulator or physical device

### Steps

```bash
# 1. Clone the repository
git clone <repo-url>
cd chit_ags

# 2. Install dependencies
npm install

# 3. Start the dev server
npm start

# 4. Run on Android
npm run android

# 5. Run on iOS (macOS only)
npm run ios
```

> **Note:** This project uses a dev client (`expo-dev-client`). For native modules (SecureStore, MediaLibrary, etc.) to work correctly, you must build the dev client first:
> ```bash
> npx expo run:android
> # or
> npx expo run:ios
> ```

---

## Environment Variables

Expo environment variables are prefixed with `EXPO_PUBLIC_` and are accessible at runtime via `process.env`.

| Variable | Description | Required |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Base URL for the backend REST API | Yes |

Create a `.env` file at the project root:

```env
EXPO_PUBLIC_API_URL=https://api.agsthangamaligai.com
```

> The API base URL is consumed in `src/api/index.ts` and combined with endpoint paths from `src/api/endpoints.ts`.

---

## Scripts

Defined in `package.json`:

| Script | Command | Description |
|---|---|---|
| `start` | `expo start` | Start Metro bundler (Expo Go / dev client) |
| `android` | `expo run:android` | Build and run on Android |
| `ios` | `expo run:ios` | Build and run on iOS (macOS only) |
| `web` | `expo start --web` | Run in browser via Metro |

---

## State Management

The app uses **Zustand v5** with persist middleware for all global state. There is no Redux or Context API.

### `authStore` (`src/stores/authStore.ts`)

Persisted to **SecureStore** (iOS Keychain / Android Keystore) via a custom Zustand storage adapter.

| State | Type | Description |
|---|---|---|
| `token` | `string \| null` | JWT auth token |
| `user` | `UserProfile \| null` | Logged-in user profile |
| `isOnboardingCompleted` | `boolean` | Controls first-launch onboarding |
| `isBiometricEnabled` | `boolean` | Toggle for biometric unlock |

Actions: `login`, `logout`, `updateUser`, `completeOnboarding`, `resetOnboarding`, `setBiometricEnabled`

When `login` or `updateUser` is called with a `preferredLanguage`, it automatically syncs the language into `uiStore`.

---

### `uiStore` (`src/stores/uiStore.ts`)

Persisted to **AsyncStorage**. Persists only `themeMode` and `language`.

| State | Type | Description |
|---|---|---|
| `isDrawerOpen` | `boolean` | Drawer navigation state |
| `themeMode` | `'light' \| 'dark'` | App theme (default: `'light'`) |
| `language` | `string` | Active language (`'English'` or `'Tamil'`) |

---

### `schemeStore` (`src/stores/schemeStore.ts`)

Persisted to **AsyncStorage**. Single source of truth for enrolled schemes and payment ledger.

| State | Type | Description |
|---|---|---|
| `schemes` | `Scheme[]` | All enrolled schemes |
| `payments` | `Record<string, SchemePaymentEntry>` | Per-scheme payment history |

Key features:
- **Idempotent payments** — duplicate `idempotencyKey` values are silently ignored.
- **Accurate gold weight** — weight is calculated per-transaction using the live `goldRatePerGram` at time of payment.
- **IST timestamps** — all payment timestamps are stored in Indian Standard Time.

Actions: `addScheme`, `recordPaymentAttempt`, `recordPayment`, `getAdditionalPaid`, `resetPayments`

---

### `rateStore` (`src/stores/rateStore.ts`)

In-memory only (not persisted). Manages live gold and silver rates.

| State | Type | Description |
|---|---|---|
| `currentRates` | `CurrentRates` | Live gold & silver rate per gram |

Actions: `updateRates`, `fetchRates`, `simulateFluctuation`

The store simulates live rate fluctuations (gold ±₹2, silver ±₹0.15) for demo purposes. Replace `fetchRates` with a real API call in production.

---

### TanStack React Query

Used for server-state caching (API fetches). A `QueryClient` is configured in the root layout with:
- `retry: 2`
- `staleTime: 60,000ms` (1 minute)

The `QueryClientProvider` wraps the entire app.

---

## API Integration

### Axios Client

HTTP requests are made via **Axios** (`axios ^1.17.0`). The client should be initialized with `EXPO_PUBLIC_API_URL` as the base URL.

### Endpoint Registry (`src/api/endpoints.ts`)

All API route strings are centralized — no hardcoded URLs anywhere else.

```
auth.login               POST  /auth/login
auth.logout              POST  /auth/logout
auth.refreshToken        POST  /auth/refresh-token
auth.sendOtp             POST  /auth/send-otp
auth.verifyOtp           POST  /auth/verify-otp
auth.changePin           POST  /auth/change-pin
auth.resetPin            POST  /auth/reset-pin

user.profile             GET   /user/profile
user.updateProfile       PUT   /user/profile
user.uploadAvatar        POST  /user/avatar
user.settings            GET   /user/settings
user.updateSettings      PUT   /user/settings
user.deleteAccount       DELETE /user/account

schemes.list             GET   /schemes
schemes.detail           GET   /schemes/:id
schemes.instalments      GET   /schemes/:id/instalments
schemes.types            GET   /schemes/types

payments.list            GET   /payments
payments.detail          GET   /payments/:id
payments.payNow          POST  /schemes/:schemeId/pay
payments.verify          POST  /payments/:id/verify

rates.current            GET   /rates/current
rates.history            GET   /rates/history
rates.chart              GET   /rates/chart
rates.export             GET   /rates/export

notifications.list       GET   /notifications
notifications.count      GET   /notifications/count
notifications.markRead   POST  /notifications/mark-read
notifications.markAllRead POST  /notifications/mark-all-read

content.about            GET   /content/about
content.refundPolicy     GET   /content/refund-policy
content.privacyPolicy    GET   /content/privacy-policy
content.terms            GET   /content/terms
content.contact          GET   /content/contact
content.banners          GET   /content/banners
```

### Type Contracts (`src/api/*.contracts.ts`)

Each API domain has a dedicated contract file defining `Request`, `Response`, and `Error` types. All contracts are barrel-exported from `src/api/index.ts`.

---

## Components

All reusable UI components live in `src/components/ui/` and are barrel-exported via `src/components/ui/index.ts`.

| Component | Description |
|---|---|
| `AppHeader` | Top navigation bar with back button and title |
| `AuthButton` | Full-width button styled for auth flows |
| `AuthFormHeader` | Title + subtitle header for auth screens |
| `AuthLayoutWrapper` | Shared scroll layout for all auth screens |
| `Avatar` | User avatar with image picker integration |
| `BISBadge` | BIS hallmark certification badge |
| `Badge` | Status badge (success, warning, info) |
| `CalendarPicker` | Custom date picker modal |
| `Card` | Generic surface card with shadow |
| `ConfirmPaymentWidget` | Full payment confirmation UI with live rate display |
| `ConfirmationModal` | Generic destructive action confirmation dialog |
| `DocumentUploadBox` | Tap-to-upload document/image box |
| `Dropdown` | Custom select dropdown with search |
| `EmptyState` | Empty list placeholder with icon and CTA |
| `Input` | Themed text input with error state |
| `MenuItem` | Profile/settings list row item |
| `MpinDots` | 4-dot MPIN visual indicator |
| `NumPad` | Custom numeric keypad for MPIN entry |
| `OnboardingSlide` | Single onboarding page with icon and highlights |
| `OtpInputField` | 6-box OTP entry field |
| `OtpVerifyModal` | OTP verification modal with resend timer |
| `PhoneInputField` | Mobile number input with +91 prefix |
| `PrimaryButton` | Main CTA button with loading state |
| `ProfileCard` | User info card for profile header |
| `ProgressBar` | Animated horizontal progress bar |
| `ResendTimer` | Countdown timer with resend trigger |
| `StepProgressHeader` | Step indicator (e.g. Step 1 of 3) |
| `SuccessCard` | Animated success/failure result card |
| `TabSelector` | Pill-style tab toggle (e.g. Active / Completed) |
| `Toggle` | iOS-style boolean toggle switch |
| `TransactionCard` | Payment history list item |
| `TransactionDetailModal` | Full transaction detail bottom sheet |
| `WelcomeCard` | Dashboard greeting card with user name |

---

## Feature Modules

Feature-specific components and data are organized under `src/features/`:

### `features/home/`
Components and types for the dashboard (home) tab — rate cards, welcome widget, and active scheme summary.

### `features/rates/`
Components and mock data for the rate chart tab — chart rendering, period stats, and historical rate table.

### `features/schemes/`
Components and mock data for the schemes tab — scheme cards, receipt list, and scheme type definitions. Contains `data/schemes.mock.ts` which seeds the `schemeStore` with initial enrolled schemes.

---

## Localization (i18n)

The app supports **English** and **Tamil** via a lightweight custom translation system (`src/utils/i18n.ts`).

### Usage

```tsx
import { useTranslation } from '@/utils/i18n';

const { t, language } = useTranslation();
// t('paymentHistory') → 'Payment History' (EN) or 'கட்டண வரலாறு' (TA)
```

The active language is stored in `uiStore.language` and is persisted to AsyncStorage. When a user logs in with a `preferredLanguage` in their profile, the language is automatically set app-wide.

Language can be changed from the Profile → Account Preferences → Select Language screen.

---

## Design System & Constants

All design tokens are defined in `src/constants/` and barrel-exported via `src/constants/index.ts`.

| File | Exports |
|---|---|
| `colors.ts` | `BrandColors`, `GoldColors`, `NeutralColors`, `BackgroundColors`, `TextColors`, `SemanticColors`, `BorderColors`, `ChartColors`, `Colors` |
| `typography.ts` | `FontFamily` (Inter, Playfair Display), `FontSize`, `LineHeight`, `FontWeight` |
| `spacing.ts` | `Spacing` scale (4-point grid) |
| `radius.ts` | `Radius` scale (sm → full) |
| `shadows.ts` | `Shadows` (card, button, elevated) |
| `theme.ts` | Composed `AppTheme` and `AuthTheme` objects |
| `icons.ts` | `MCIName` type and icon registry for MaterialCommunityIcons |

**Brand color:** `#C89B3C` (gold) — used for primary buttons, active tabs, and headers.  
**App background:** `#1A1A1A` (near-black) — dark shell.  
**Card surface:** `#FFFFFF` — light cards on dark shell.

---

## Utilities

### `src/utils/storage.ts`

Unified storage layer with two tiers:

- **Secure Storage** — Wraps `expo-secure-store` (iOS Keychain / Android Keystore) for sensitive data (auth tokens, MPINs). Keys are prefixed with `__secure__`. Falls back to AsyncStorage on Web.
- **App Storage** — Wraps `@react-native-async-storage/async-storage` for general config (theme, language preferences).

Zustand adapters `zustandSecureStorage` and `zustandAsyncStorage` are exported for use with the persist middleware.

### `src/utils/schemeRules.ts`

Resolves dynamic payment configuration from scheme metadata. Given a scheme name and type, returns:
- `frequency` — Daily / Weekly / Monthly / Quarterly
- `amountInputBehavior` — `'fixed'` or `'editable'`
- `minAmount` / `maxAmount` — payment limits
- `benefitPercent` — chit benefit percentage (varies by scheme: 0% to 3.5%)
- `nextDueDate` — calculated from current due date and frequency

### `src/utils/fileSystem.ts`

Helpers for downloading and sharing PDF receipts. Uses `expo-file-system` for writing to the app cache directory and the Android `StorageAccessFramework` (via `expo-file-system`) for saving to the public Downloads folder. Sharing is handled via `expo-sharing`.

### `src/utils/toast.tsx`

Custom `react-native-toast-message` configuration with themed success, error, and info variants matching the AGS brand.

---

## Key Dependencies

### Production

| Package | Purpose |
|---|---|
| `expo` ~56 | Expo SDK and build toolchain |
| `expo-router` ~56.2 | File-based navigation |
| `react-native` ^0.85 | Core mobile framework |
| `zustand` ^5 | Global state management |
| `@tanstack/react-query` ^5 | Server state and caching |
| `axios` ^1.17 | HTTP client |
| `react-hook-form` + `zod` | Form state + validation schema |
| `expo-secure-store` | Encrypted key-value storage |
| `expo-linear-gradient` | Gradient backgrounds |
| `react-native-reanimated` 4.3 | Smooth animations |
| `react-native-chart-kit` | Gold/silver rate charts |
| `expo-image-picker` | Avatar / document upload |
| `expo-sharing` | PDF receipt sharing |
| `expo-file-system` | File read/write for PDF downloads |
| `expo-media-library` | Save receipts to device gallery |
| `react-native-toast-message` | In-app toast notifications |
| `@expo-google-fonts/inter` | Inter font family |
| `@expo-google-fonts/playfair-display` | Playfair Display serif font |

### Development

| Package | Purpose |
|---|---|
| `typescript` ~6 | Type checking |
| `babel-preset-expo` | Babel transpilation |
| `@types/react` ~19.2 | React type definitions |
| `@react-native-community/cli` | Native build tooling |

---

## App Configuration (`app.json`)

| Setting | Value |
|---|---|
| App Name | `chit_ags` |
| Bundle ID (iOS) | `com.kulok.chit-ags` |
| Package (Android) | `com.kulok.chit_ags` |
| URL Scheme | `chit-ags` |
| Orientation | Portrait only |
| Splash Background | `#C0001E` |
| TypedRoutes | Enabled |

### Expo Plugins Configured

- `expo-router`
- `expo-status-bar`
- `expo-sharing`
- `expo-file-system` (with file sharing and open-in-place enabled)
- `expo-secure-store`
- `expo-media-library` (with custom Photos permission prompt)

---

## TypeScript Path Aliases

Configured in `tsconfig.json`:

```json
{
  "paths": {
    "@/*": ["./src/*"]
  }
}
```

Import from `src/` using the `@/` alias anywhere in the codebase:

```ts
import { Colors } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import { Endpoints } from '@/api';
```
