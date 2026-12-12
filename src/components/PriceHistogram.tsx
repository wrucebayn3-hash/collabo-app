import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADIUS, TYPE } from '@/theme/tokens';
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
        <Text style={styles.label}>
          Suggested:{' '}
          <Text style={styles.money}>
            {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED
          </Text>
          <Text style={styles.indicative}> · Indicative</Text>
        </Text>
        {currentPrice ? (
          <Text
            style={[
              styles.fitText,
              {
                color:
                  currentPrice >= lo && currentPrice <= hi
                    ? COLORS.trust
                    : currentPrice < lo
                    ? COLORS.escrowText
                    : COLORS.ink,
              },
            ]}
          >
            {currentPrice >= lo && currentPrice <= hi
              ? 'In band'
              : currentPrice < lo
              ? 'Below'
              : 'Above'}
          </Text>
        ) : null}
      </View>

      <View style={[styles.barsRow, { height: compact ? 28 : 44 }]}>
        {bars.map((b, idx) => (
          <View key={idx} style={styles.barSlot}>
            <View
              style={[
                styles.bar,
                {
                  height: `${Math.round(b.height * 100)}%`,
                  backgroundColor: b.inBand ? COLORS.primary : COLORS.ink,
                  opacity: b.inBand ? 1 : 0.16,
                },
              ]}
            />
          </View>
        ))}
      </View>

      {!compact ? (
        <View style={styles.axisRow}>
          <Text style={styles.axisText}>AED {bars[0]?.value.toLocaleString('en-US')}</Text>
          <Text style={[styles.axisText, { color: COLORS.primary, fontFamily: FONTS.semibold }]}>
            Typical range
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
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.card,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  wrapCompact: {
    padding: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  label: {
    ...TYPE.captionSm,
    color: COLORS.muted,
    flexShrink: 1,
  },
  money: {
    fontFamily: FONTS.semibold,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  indicative: {
    fontFamily: FONTS.regular,
    color: COLORS.mutedSoft,
    fontSize: 12,
  },
  fitText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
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
    marginTop: 8,
  },
  axisText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.muted,
    fontVariant: ['tabular-nums'],
  },
});
