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
