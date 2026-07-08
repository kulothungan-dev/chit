/**
 * AGS Thangamaligai — Design Token: Icons
 *
 * Using @expo/vector-icons — MaterialIcons + MaterialCommunityIcons
 *
 * Convention: each key is the semantic name, value is the icon name string.
 * Library prefix: 'MI' = MaterialIcons, 'MCI' = MaterialCommunityIcons
 *
 * Usage:
 *   import { Icons } from '@/constants/icons';
 *   import MaterialIcons from '@expo/vector-icons/MaterialIcons';
 *   <MaterialIcons name={Icons.MI.home} size={24} />
 */

// ─── MaterialIcons ────────────────────────────────────────────────────────────
export const MI = {
  // Navigation
  home: 'home',
  homeOutline: 'home-outlined',  // not available, use MCI
  menu: 'menu',
  close: 'close',
  back: 'arrow-back',
  forward: 'arrow-forward',
  logout: 'logout',

  // Schemes / Financial
  savings: 'savings',
  accountBalance: 'account-balance',
  accountBalanceWallet: 'account-balance-wallet',
  payments: 'payments',
  receipt: 'receipt',
  receiptLong: 'receipt-long',
  creditCard: 'credit-card',
  currencyRupee: 'currency-rupee',
  trending: 'trending-up',
  trendingDown: 'trending-down',
  trendingFlat: 'trending-flat',
  barChart: 'bar-chart',
  showChart: 'show-chart',  // line chart icon
  timeline: 'timeline',

  // User / Profile
  person: 'person',
  personOutline: 'person-outline',
  group: 'group',
  badge: 'badge',
  verifiedUser: 'verified-user',
  manageAccounts: 'manage-accounts',

  // Security
  lock: 'lock',
  lockOpen: 'lock-open',
  pin: 'pin',
  fingerprint: 'fingerprint',
  security: 'security',

  // Settings & Actions
  settings: 'settings',
  edit: 'edit',
  delete: 'delete',
  deleteOutline: 'delete-outline',
  share: 'share',
  download: 'download',
  upload: 'upload',
  refresh: 'refresh',
  search: 'search',
  filter: 'filter-list',
  sort: 'sort',
  more: 'more-vert',
  moreHoriz: 'more-horiz',
  add: 'add',
  remove: 'remove',
  check: 'check',
  checkCircle: 'check-circle',
  cancel: 'cancel',
  info: 'info',
  infoOutline: 'info-outline',
  help: 'help',
  helpOutline: 'help-outline',
  warning: 'warning',
  error: 'error',
  errorOutline: 'error-outline',

  // Notifications
  notifications: 'notifications',
  notificationsNone: 'notifications-none',
  notificationsOff: 'notifications-off',

  // Media / Image
  image: 'image',
  camera: 'camera-alt',
  photo: 'photo',
  photoLibrary: 'photo-library',

  // Communication
  email: 'email',
  phone: 'phone',
  chat: 'chat',

  // Location
  location: 'location-on',
  locationOff: 'location-off',

  // Misc
  star: 'star',
  starOutline: 'star-outline',
  starHalf: 'star-half',
  language: 'language',
  policy: 'policy',
  privacyPolicy: 'privacy-tip',
  description: 'description',
  openInNew: 'open-in-new',
  link: 'link',
  visibility: 'visibility',
  visibilityOff: 'visibility-off',
  expandMore: 'expand-more',
  expandLess: 'expand-less',
  chevronRight: 'chevron-right',
  chevronLeft: 'chevron-left',
  keyboardArrowDown: 'keyboard-arrow-down',
  keyboardArrowUp: 'keyboard-arrow-up',
  swapVert: 'swap-vert',
  history: 'history',
  schedule: 'schedule',
  calendarToday: 'calendar-today',
  event: 'event',
  done: 'done',
  doneAll: 'done-all',
} as const;

// ─── MaterialCommunityIcons ───────────────────────────────────────────────────
export const MCI = {
  // Metals / Gold specific
  gold: 'gold',
  ring: 'ring',
  necklace: 'necklace',
  gem: 'diamond-stone',
  coin: 'gold',
  weight: 'weight-gram',

  // Financial
  chartLine: 'chart-line',
  chartBar: 'chart-bar',
  chartAreaspline: 'chart-areaspline',
  piggyBank: 'piggy-bank',
  piggyBankOutline: 'piggy-bank-outline',
  wallet: 'wallet',
  walletOutline: 'wallet-outline',
  cash: 'cash',
  cashMultiple: 'cash-multiple',
  bankTransfer: 'bank-transfer',
  percentOutline: 'percent-outline',

  // Schemes
  calendarCheck: 'calendar-check',
  calendarClock: 'calendar-clock',
  calendarMonth: 'calendar-month',
  timerSand: 'timer-sand',
  medal: 'medal',
  medalOutline: 'medal-outline',
  trophy: 'trophy',
  certificate: 'certificate',

  // Home
  homeOutline: 'home-outline',
  homeVariant: 'home-variant-outline',

  // Social
  facebook: 'facebook',
  instagram: 'instagram',
  youtube: 'youtube',
  whatsapp: 'whatsapp',

  // Security / Auth
  pinOutline: 'pin-outline',
  fingerprintOff: 'fingerprint-off',
  shieldCheck: 'shield-check',
  shieldOutline: 'shield-outline',
  shieldLockOutline: 'shield-lock-outline',
  keyVariant: 'key-variant',

  // Misc
  dotsVertical: 'dots-vertical',
  dotsHorizontal: 'dots-horizontal',
  exportVariant: 'export-variant',
  import: 'import',
  fileDocument: 'file-document-outline',
  eyeOutline: 'eye-outline',
  eyeOffOutline: 'eye-off-outline',
  accountCircle: 'account-circle-outline',
  accountEdit: 'account-edit-outline',
  accountRemove: 'account-remove-outline',
  logoutVariant: 'logout-variant',
  contactPhone: 'phone-in-talk-outline',
  refund: 'cash-refund',
  terms: 'file-sign',
  about: 'information-outline',
} as const;

// ─── Semantic Icon Map ────────────────────────────────────────────────────────
/**
 * Maps app features to their icon — makes it easy to swap icons globally.
 * Each entry specifies: library, name, defaultSize.
 */
export const AppIcons = {
  // Bottom Tab
  tabHome: { lib: 'MI', name: MI.home, size: 24 },
  tabSchemes: { lib: 'MCI', name: MCI.calendarCheck, size: 24 },
  tabRateChart: { lib: 'MCI', name: MCI.chartLine, size: 24 },
  tabProfile: { lib: 'MI', name: MI.personOutline, size: 24 },

  // Header
  menu: { lib: 'MI', name: MI.menu, size: 24 },
  notifications: { lib: 'MI', name: MI.notificationsNone, size: 24 },
  logout: { lib: 'MI', name: MI.logout, size: 20 },

  // Home Screen
  goldRate: { lib: 'MCI', name: MCI.coin, size: 24 },
  silverRate: { lib: 'MCI', name: MCI.coin, size: 24 },
  addScheme: { lib: 'MI', name: MI.add, size: 24 },
  jewellery: { lib: 'MCI', name: MCI.gem, size: 20 },

  // Schemes
  payNow: { lib: 'MCI', name: MCI.cash, size: 18 },
  schemeActive: { lib: 'MI', name: MI.checkCircle, size: 14 },
  dueDate: { lib: 'MI', name: MI.calendarToday, size: 14 },
  weightSaved: { lib: 'MCI', name: MCI.weight, size: 14 },
  amountSaved: { lib: 'MI', name: MI.currencyRupee, size: 14 },

  // Rate Chart
  chartPositive: { lib: 'MI', name: MI.trending, size: 16 },
  chartNegative: { lib: 'MI', name: MI.trendingDown, size: 16 },
  chartNeutral: { lib: 'MI', name: MI.trendingFlat, size: 16 },
  export: { lib: 'MCI', name: MCI.exportVariant, size: 18 },

  // Side Nav Menu
  navHome: { lib: 'MI', name: MI.home, size: 22 },
  navAbout: { lib: 'MCI', name: MCI.about, size: 22 },
  navRefund: { lib: 'MCI', name: MCI.refund, size: 22 },
  navPrivacy: { lib: 'MI', name: MI.privacyPolicy, size: 22 },
  navTerms: { lib: 'MCI', name: MCI.terms, size: 22 },
  navContact: { lib: 'MCI', name: MCI.contactPhone, size: 22 },

  // Profile Screen
  paymentHistory: { lib: 'MI', name: MI.receiptLong, size: 22 },
  changePin: { lib: 'MCI', name: MCI.pinOutline, size: 22 },
  language: { lib: 'MI', name: MI.language, size: 22 },
  fingerprint: { lib: 'MI', name: MI.fingerprint, size: 22 },
  rateApp: { lib: 'MI', name: MI.starOutline, size: 22 },
  shareApp: { lib: 'MI', name: MI.share, size: 22 },
  deleteAccount: { lib: 'MI', name: MI.deleteOutline, size: 22 },
  chevronRight: { lib: 'MI', name: MI.chevronRight, size: 22 },

  // Social
  facebook: { lib: 'MCI', name: MCI.facebook, size: 24 },
  instagram: { lib: 'MCI', name: MCI.instagram, size: 24 },
  youtube: { lib: 'MCI', name: MCI.youtube, size: 24 },

  // Common
  back: { lib: 'MI', name: MI.back, size: 24 },
  close: { lib: 'MI', name: MI.close, size: 24 },
  search: { lib: 'MI', name: MI.search, size: 24 },
  info: { lib: 'MI', name: MI.infoOutline, size: 16 },
  verified: { lib: 'MI', name: MI.verifiedUser, size: 14 },
  camera: { lib: 'MI', name: MI.camera, size: 22 },
  edit: { lib: 'MI', name: MI.edit, size: 20 },
} as const;

export type IconLibrary = 'MI' | 'MCI';
export type MIName = typeof MI[keyof typeof MI];
export type MCIName = typeof MCI[keyof typeof MCI];
export type AppIconKey = keyof typeof AppIcons;

export const Icons = { MI, MCI, App: AppIcons } as const;
