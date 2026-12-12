import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/theme/tokens';
import { Creator, EscrowState } from '@/types/models';

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.94, transform: [{ scale: 0.99 }] }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'ink',
  disabled = false,
  loading = false,
  icon,
  style,
  testID,
}: {
  label: string;
  onPress: () => void;
  variant?: 'ink' | 'coral' | 'green' | 'outline' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  testID?: string;
}) {
  const bg =
    variant === 'coral'
      ? COLORS.coral
      : variant === 'green'
      ? COLORS.green
      : variant === 'outline'
      ? COLORS.white
      : variant === 'ghost'
      ? 'transparent'
      : COLORS.ink;

  const textColor = variant === 'outline' || variant === 'ghost' ? COLORS.ink : COLORS.white;

  return (
    <Pressable
      testID={testID}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: COLORS.line },
        (disabled || loading) && { opacity: 0.5 },
        pressed && !disabled && { opacity: 0.9, transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.buttonRow}>
          {icon}
          <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function BadgePill({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: 'green' | 'amber' | 'coral' | 'ink' | 'neutral' | 'danger';
  icon?: React.ReactNode;
}) {
  const palette = {
    green: { bg: COLORS.greenSoft, fg: COLORS.green },
    amber: { bg: COLORS.amberSoft, fg: '#B4690E' },
    coral: { bg: COLORS.coralSoft, fg: COLORS.coral },
    ink: { bg: COLORS.inkSoft, fg: COLORS.ink },
    neutral: { bg: '#F2EFE9', fg: COLORS.muted },
    danger: { bg: COLORS.dangerSoft, fg: COLORS.danger },
  }[tone];

  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }]}>
      {icon}
      <Text style={[styles.pillText, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function VerifiedBadge() {
  return (
    <BadgePill
      tone="green"
      label="Verified"
      icon={<CheckCircle2 size={12} color={COLORS.green} strokeWidth={2.5} />}
    />
  );
}

export function PermitBadge({ creator }: { creator: Creator }) {
  if (creator.location.country !== 'AE') return null;
  if (creator.permit_verified) {
    return (
      <BadgePill
        tone="green"
        label="Permit Verified"
        icon={<ShieldCheck size={12} color={COLORS.green} strokeWidth={2.5} />}
      />
    );
  }
  if (creator.permit_number) {
    return (
      <BadgePill
        tone="amber"
        label="Permit pending"
        icon={<Clock size={12} color="#B4690E" strokeWidth={2.4} />}
      />
    );
  }
  return null;
}

export function MatchBadge({ score }: { score: number }) {
  return (
    <BadgePill
      tone="coral"
      label={`${score}% match`}
      icon={<Sparkles size={12} color={COLORS.coral} strokeWidth={2.4} />}
    />
  );
}

export function EscrowChip({ state }: { state: EscrowState }) {
  if (state === 'held') {
    return (
      <BadgePill
        tone="amber"
        label="Escrow Held"
        icon={<ShieldCheck size={12} color="#B4690E" strokeWidth={2.4} />}
      />
    );
  }
  if (state === 'released') {
    return (
      <BadgePill
        tone="green"
        label="Escrow Released"
        icon={<CheckCircle2 size={12} color={COLORS.green} strokeWidth={2.4} />}
      />
    );
  }
  return <BadgePill tone="neutral" label="Awaiting escrow" />;
}

export function RatingPill({ rating, count }: { rating: number; count?: number }) {
  return (
    <BadgePill
      tone="neutral"
      label={count !== undefined ? `${rating.toFixed(1)} (${count})` : rating.toFixed(1)}
      icon={<Star size={12} color={COLORS.amber} fill={COLORS.amber} />}
    />
  );
}

export function PermitWarningBanner({ creator }: { creator?: Creator }) {
  if (!creator || creator.location.country !== 'AE' || creator.permit_number) return null;
  return (
    <View style={styles.warningBox}>
      <AlertTriangle size={16} color="#B4690E" style={{ marginTop: 1 }} />
      <Text style={styles.warningText}>
        No UAE Advertiser Permit on file. Required for promotional posts made from the UAE since 1 Feb 2026.
      </Text>
    </View>
  );
}

export function Avatar({
  uri,
  size = 44,
  onLongPress,
}: {
  uri: string;
  size?: number;
  onLongPress?: () => void;
}) {
  const img = (
    <Image
      source={{ uri }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: COLORS.inkSoft,
        borderWidth: 1,
        borderColor: COLORS.line,
      }}
    />
  );
  if (onLongPress) {
    return <Pressable onLongPress={onLongPress}>{img}</Pressable>;
  }
  return img;
}

export function FilterChip({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterChip,
        active && { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
      ]}
    >
      <Text style={[styles.filterChipText, active && { color: COLORS.white }]}>{label}</Text>
    </Pressable>
  );
}

export function DisclaimerFooter() {
  return (
    <View style={styles.disclaimerWrap}>
      <Text style={styles.disclaimerText}>
        Stats are indicative. · Payments are in Stripe test mode for this demo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOW,
  },
  button: {
    height: 52,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    letterSpacing: -0.1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
  },
  warningBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.amberSoft,
    borderWidth: 1,
    borderColor: '#F5D59B',
    borderRadius: 12,
    padding: 12,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#8C5208',
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  filterChipText: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  disclaimerWrap: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  disclaimerText: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.muted,
    textAlign: 'center',
  },
});
