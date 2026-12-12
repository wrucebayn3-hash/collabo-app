import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { COLORS, FONTS } from '@/theme/tokens';
import { buildPriceHistogram } from '@/lib/pricing';

export function PriceHistogram({
  lo,
  hi,
  currentPrice,
  compact = false,
}: {
  lo: number;
  hi: number;
  currentPrice?: number;
  compact?: boolean;
}) {
  const bars = buildPriceHistogram(lo, hi);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={styles.topRow}>
        <View style={styles.labelRow}>
          <Sparkles size={13} color={COLORS.coral} />
          <Text style={styles.label}>
            Suggested:{' '}
            <Text style={styles.money}>
              {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED
            </Text>
          </Text>
        </View>
        {currentPrice ? (
          <Text
            style={[
              styles.fitText,
              {
                color:
                  currentPrice >= lo && currentPrice <= hi
                    ? COLORS.green
                    : currentPrice < lo
                    ? COLORS.amber
                    : COLORS.coral,
              },
            ]}
          >
            {currentPrice >= lo && currentPrice <= hi
              ? 'Fair market'
              : currentPrice < lo
              ? 'Below band'
              : 'Above band'}
          </Text>
        ) : null}
      </View>

      <View style={[styles.barsRow, { height: compact ? 28 : 42 }]}>
        {bars.map((b, idx) => (
          <View key={idx} style={styles.barSlot}>
            <View
              style={[
                styles.bar,
                {
                  height: `${Math.round(b.height * 100)}%`,
                  backgroundColor: b.inBand ? COLORS.coral : '#E5DFD5',
                },
              ]}
            />
          </View>
        ))}
      </View>

      {!compact ? (
        <View style={styles.axisRow}>
          <Text style={styles.axisText}>AED {bars[0]?.value.toLocaleString('en-US')}</Text>
          <Text style={[styles.axisText, { color: COLORS.coral, fontFamily: FONTS.semibold }]}>
            Market band
          </Text>
          <Text style={styles.axisText}>
            AED {bars[bars.length - 1]?.value.toLocaleString('en-US')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  wrapCompact: {
    padding: 9,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    color: COLORS.muted,
  },
  money: {
    fontFamily: FONTS.bold,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  fitText: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  barSlot: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 3,
  },
  axisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  axisText: {
    fontFamily: FONTS.regular,
    fontSize: 10.5,
    color: COLORS.muted,
    fontVariant: ['tabular-nums'],
  },
});
