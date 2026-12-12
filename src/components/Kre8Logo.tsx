import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS, FONTS } from '@/theme/tokens';

interface Kre8LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'inline' | 'pill';
  style?: ViewStyle;
}

export function Kre8Logo({ size = 'md', variant = 'inline', style }: Kre8LogoProps) {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 30 : 26;
  const fontSize = size === 'sm' ? 17 : size === 'lg' ? 23 : 20;

  const content = (
    <View style={[styles.row, variant === 'pill' && styles.pill, style]}>
      <Svg width={iconSize} height={iconSize} viewBox="0 0 32 32" fill="none">
        {/* Camera viewfinder frame */}
        <Rect x="2" y="2" width="28" height="28" rx="8" fill={COLORS.ink} />
        {/* Stylized K / aperture geometry */}
        <Path
          d="M10.5 9.5V22.5M10.5 16L18.5 9.5M14.2 13L19.5 22.5"
          stroke={COLORS.canvas}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Signature coral record / lens dot */}
        <Circle cx="22.5" cy="11.5" r="3" fill={COLORS.primary} />
      </Svg>
      <Text style={[styles.wordmark, { fontSize }]}>
        Kre<Text style={styles.wordmarkAccent}>8</Text>
      </Text>
    </View>
  );

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  wordmark: {
    fontFamily: FONTS.displayBold,
    color: COLORS.ink,
    letterSpacing: -0.7,
  },
  wordmarkAccent: {
    color: COLORS.primary,
  },
});
