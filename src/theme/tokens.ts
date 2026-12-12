import { Platform } from 'react-native';

export const COLORS = {
  ink: '#15132B',
  coral: '#FF5B3A',
  coralSoft: '#FFF0EC',
  green: '#0E9F6E',
  greenSoft: '#E6F7F1',
  amber: '#F5A524',
  amberSoft: '#FEF6E6',
  danger: '#E5484D',
  dangerSoft: '#FDECEC',
  surface: '#FAF7F2',
  card: '#FFFFFF',
  muted: '#6B6880',
  line: '#ECE8E1',
  inkSoft: '#F3F1F8',
  white: '#FFFFFF',
};

export const RADIUS = {
  card: 16,
  sheet: 24,
  pill: 999,
  input: 12,
  button: 14,
};

export const SHADOW = Platform.select({
  web: {
    boxShadow: '0 4px 16px rgba(21, 19, 43, 0.06)',
  } as any,
  default: {
    shadowColor: '#15132B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
});

export const FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  arRegular: 'IBMPlexSansArabic_400Regular',
  arSemiBold: 'IBMPlexSansArabic_600SemiBold',
  arBold: 'IBMPlexSansArabic_700Bold',
};

export function fontFamily(weight: 'regular' | 'medium' | 'semibold' | 'bold' = 'regular', isArabic = false): string {
  if (isArabic) {
    if (weight === 'bold') return FONTS.arBold;
    if (weight === 'semibold' || weight === 'medium') return FONTS.arSemiBold;
    return FONTS.arRegular;
  }
  return FONTS[weight];
}

export function formatAED(amount: number): string {
  return `AED ${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}
