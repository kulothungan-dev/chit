/**
 * AGS Jewellers — Auth Theme Tokens
 *
 * Single source of truth for all colours used across the
 * authentication screens (login, signup, mpin-login, forgot-mpin).
 *
 * To change the auth-screen colour scheme, edit ONLY this file.
 */

// ─── Core Auth Brand (Gold) ────────────────────────────────────────────────────
export const AUTH_TEAL        = '#C89B3C';  // Primary action colour (gold)
export const AUTH_TEAL_DARK   = '#9B7520';  // Gradient darker stop / shadow
export const AUTH_TEAL_LIGHT  = '#DEB84E';  // Hover / focus tint
export const AUTH_GOLD        = '#C89B3C';  // Accent (dividers, badges, links)

// ─── AGS Gold Brand (Login / Header) ──────────────────────────────────────────
/** Vibrant gold — primary header & CTA colour matching AGS Jewellers branding */
export const AGS_RED          = '#C89B3C';
export const AGS_RED_DARK     = '#9B7520';  // Darker gradient stop
export const AGS_RED_LIGHT    = '#DEB84E';  // Lighter tint

// ─── Derived Semantic Tokens ───────────────────────────────────────────────────
/** Button background (fills, active lang pill, etc.) */
export const AUTH_BTN_BG      = AGS_RED;
/** Button shadow colour */
export const AUTH_BTN_SHADOW  = AGS_RED;
/** Focused input border colour */
export const AUTH_INPUT_FOCUS = AGS_RED;
/** Link / secondary text colour */
export const AUTH_LINK_COLOR  = AGS_RED;
/** Security icon / helper colour */
export const AUTH_ICON_COLOR  = AGS_RED;
/** Accent icons, divider icons, gold dots */
export const AUTH_ACCENT      = AUTH_GOLD;

// ─── Surface / Text (auth body area) ─────────────────────────────────────────
export const AUTH_HEADLINE    = '#1A1A1A';
export const AUTH_SUBTITLE    = '#888888';
export const AUTH_MUTED       = '#999999';
export const AUTH_DISABLED_BG = '#F3F4F6';
export const AUTH_PILL_BG     = '#EAEAEA';

// ─── Composed object (optional single import) ─────────────────────────────────
export const AuthTheme = {
  // Gold primary tokens (used by all auth screens)
  teal:        AUTH_TEAL,
  tealDark:    AUTH_TEAL_DARK,
  tealLight:   AUTH_TEAL_LIGHT,
  gold:        AUTH_GOLD,
  // Brand tokens (login header, OTP, signup CTA)
  red:         AGS_RED,
  redDark:     AGS_RED_DARK,
  redLight:    AGS_RED_LIGHT,
  // Semantic
  btnBg:       AUTH_BTN_BG,
  btnShadow:   AUTH_BTN_SHADOW,
  inputFocus:  AUTH_INPUT_FOCUS,
  linkColor:   AUTH_LINK_COLOR,
  iconColor:   AUTH_ICON_COLOR,
  accent:      AUTH_ACCENT,
  headline:    AUTH_HEADLINE,
  subtitle:    AUTH_SUBTITLE,
  muted:       AUTH_MUTED,
  disabledBg:  AUTH_DISABLED_BG,
  pillBg:      AUTH_PILL_BG,
} as const;

export type AuthThemeType = typeof AuthTheme;
