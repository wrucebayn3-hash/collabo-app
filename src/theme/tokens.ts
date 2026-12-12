import { Platform, TextStyle, ViewStyle } from 'react-native';

export const COLORS = {
  // Core canvas & text
  canvas: '#FFFFFF',
  ink: '#222222',
  body: '#3F3F3F',
  muted: '#6A6A6A',
  mutedSoft: '#929292',

  // Surfaces
  surfaceSoft: '#F7F7F7',
  surfaceStrong: '#F2F2F2',

  // Muted bento tints (soft editorial accents)
  bentoSand: '#F6F1EA',
  bentoMist: '#EEF2F6',
  bentoBlush: '#FBEDEA',

  // Borders & hairlines
  hairline: '#DDDDDD',
  hairlineSoft: '#EBEBEB',
  borderStrong: '#C1C1C1',

  // Primary brand accent (Collabo coral — use scarcely)
  primary: '#FF5B3A',
  primaryActive: '#E8452A',
  primaryDisabled: '#FFD3C8',
  onPrimary: '#FFFFFF',

  // Error & scrim
  error: '#C13515',
  scrim: 'rgba(0, 0, 0, 0.50)',

  // Product semantics (small icon+text badges only, never big fills)
  trust: '#0E9F6E',
  escrowText: '#B7791F',
  escrowBg: '#FFF6E5',

  // Compatibility aliases mapped strictly to the new palette
  coral: '#FF5B3A',
  coralSoft: '#FFF5F2',
  green: '#0E9F6E',
  greenSoft: '#FFFFFF',
  amber: '#B7791F',
  amberSoft: '#FFF6E5',
  danger: '#C13515',
  dangerSoft: '#FEF2F0',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  line: '#DDDDDD',
  inkSoft: '#F7F7F7',
  white: '#FFFFFF',
} as const;

export const SPACING = {
  2: 2,
  4: 4,
  8: 8,
  12: 12,
  16: 16,
  24: 24,
  32: 32,
  48: 48,
  64: 64,
  screenPadding: 24,
  cardGap: 16,
  sectionGap: 32,
} as const;

export const RADIUS = {
  button: 8,
  input: 8,
  card: 14,
  sheet: 24,
  categoryStrip: 32,
  pill: 999,
  bubble: 16,
} as const;

export const ELEVATION: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.04)',
  } as any,
  default: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.04)',
  },
}) as ViewStyle;

export const SHADOW = ELEVATION;

export const FONTS = {
  displayMedium: 'BricolageGrotesque_500Medium',
  displaySemibold: 'BricolageGrotesque_600SemiBold',
  displayBold: 'BricolageGrotesque_700Bold',
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  arRegular: 'IBMPlexSansArabic_400Regular',
  arSemiBold: 'IBMPlexSansArabic_600SemiBold',
  arBold: 'IBMPlexSansArabic_700Bold',
};

export function fontFamily(
  weight: 'regular' | 'medium' | 'semibold' | 'bold' = 'regular',
  isArabic = false
): string {
  if (isArabic) {
    if (weight === 'bold') return FONTS.arBold;
    if (weight === 'semibold' || weight === 'medium') return FONTS.arSemiBold;
    return FONTS.arRegular;
  }
  return FONTS[weight];
}

export const TYPE: Record<string, TextStyle> = {
  statDisplay: {
    fontFamily: FONTS.displayBold,
    fontSize: 64,
    lineHeight: 70,
    letterSpacing: -1.6,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  editorialHero: {
    fontFamily: FONTS.displayBold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1.1,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  displayXl: {
    fontFamily: FONTS.displayBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.7,
    color: COLORS.ink,
  },
  displayLg: {
    fontFamily: FONTS.displaySemibold,
    fontSize: 23,
    lineHeight: 29,
    letterSpacing: -0.5,
    color: COLORS.ink,
  },
  displayMd: {
    fontFamily: FONTS.displayBold,
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  displaySm: {
    fontFamily: FONTS.displaySemibold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.4,
    color: COLORS.ink,
  },
  titleMd: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.ink,
  },
  bodyMd: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.body,
  },
  bodySm: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.body,
  },
  caption: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.ink,
  },
  captionSm: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
  },
  badge: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    lineHeight: 14,
    color: COLORS.ink,
  },
  microLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.ink,
  },
  uppercaseTag: {
    fontFamily: FONTS.bold,
    fontSize: 8,
    lineHeight: 11,
    letterSpacing: 0.32,
    textTransform: 'uppercase',
    color: COLORS.ink,
  },
  buttonMd: {
    fontFamily: FONTS.medium,
    fontSize: 16,
    lineHeight: 20,
  },
  buttonSm: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 18,
  },
};

export const IMAGE_BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

export function formatAED(amount: number): string {
  return `AED ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}
