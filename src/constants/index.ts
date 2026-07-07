/**
 * AGS Thangamaligai — Design Tokens: Barrel Export
 *
 * Usage:
 *   import { Theme } from '@/constants';
 *   import { Colors, Spacing, Radius } from '@/constants';
 */

export { Colors, BrandColors, GoldColors, SilverColors, NeutralColors, BackgroundColors, TextColors, SemanticColors, BorderColors, ChartColors } from './colors';
export type { ColorToken } from './colors';

export { FontFamily, FontSize, FontWeight, LineHeight, LetterSpacing, TextStyle } from './typography';
export type { TypographyToken } from './typography';

export { Spacing, Layout } from './spacing';
export type { SpacingToken, LayoutToken } from './spacing';

export { Radius, ComponentRadius } from './radius';
export type { RadiusToken, ComponentRadiusToken } from './radius';

export { Shadows, ComponentShadows } from './shadows';
export type { ShadowToken, ComponentShadowToken } from './shadows';

export { Icons, MI, MCI, AppIcons } from './icons';
export type { IconLibrary, MIName, MCIName, AppIconKey } from './icons';

export { Theme, Animation, ZIndex, Opacity, Border, Breakpoint, AppConstants, Gradients } from './theme';
export type { Theme as ThemeType } from './theme';

export { default } from './theme';

export { AuthTheme, AUTH_TEAL, AUTH_TEAL_DARK, AUTH_TEAL_LIGHT, AUTH_GOLD, AGS_RED, AGS_RED_DARK, AGS_RED_LIGHT, AUTH_BTN_BG, AUTH_BTN_SHADOW, AUTH_INPUT_FOCUS, AUTH_LINK_COLOR, AUTH_ICON_COLOR, AUTH_ACCENT, AUTH_HEADLINE, AUTH_SUBTITLE, AUTH_MUTED, AUTH_DISABLED_BG, AUTH_PILL_BG } from './authTheme';
export type { AuthThemeType } from './authTheme';
