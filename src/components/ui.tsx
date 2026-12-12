import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import {
  COLORS,
  ELEVATION,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
} from '@/theme/tokens';
import { EscrowState, Influencer } from '@/types/models';
import { hapticLight, hapticSelection } from '@/lib/haptics';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export function SpringPressable({
  children,
  onPress,
  onLongPress,
  disabled,
  style,
  testID,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <AnimatedPressableBase
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        if (disabled) return;
        scale.value = withSpring(0.97, { damping: 18, stiffness: 360 });
        opacity.value = withSpring(0.9, { damping: 20, stiffness: 360 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 320 });
        opacity.value = withSpring(1, { damping: 20, stiffness: 320 });
      }}
      style={[animStyle, style]}
    >
      {children}
    </AnimatedPressableBase>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  style,
  testID,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'pill';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isDisabled = disabled || loading;

  const bg =
    variant === 'primary' || variant === 'pill'
      ? isDisabled
        ? COLORS.primaryDisabled
        : pressed
        ? COLORS.primaryActive
        : COLORS.primary
      : variant === 'secondary'
      ? pressed
        ? COLORS.surfaceSoft
        : COLORS.canvas
      : 'transparent';

  const textColor =
    variant === 'primary' || variant === 'pill'
      ? COLORS.onPrimary
      : isDisabled
      ? COLORS.mutedSoft
      : COLORS.ink;

  return (
    <AnimatedPressableBase
      testID={testID}
      disabled={isDisabled}
      onPress={() => {
        if (variant === 'primary' || variant === 'pill') hapticLight();
        else hapticSelection();
        onPress();
      }}
      onPressIn={() => {
        if (isDisabled) return;
        setPressed(true);
        scale.value = withSpring(0.97, { damping: 18, stiffness: 360 });
      }}
      onPressOut={() => {
        setPressed(false);
        scale.value = withSpring(1, { damping: 16, stiffness: 320 });
      }}
      style={[
        styles.buttonBase,
        variant === 'pill' && styles.buttonPill,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'tertiary' && styles.buttonTertiary,
        { backgroundColor: bg },
        animStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.buttonRow}>
          {icon}
          <Text
            style={[
              variant === 'pill' || variant === 'tertiary' ? TYPE.buttonSm : TYPE.buttonMd,
              { color: textColor },
              variant === 'tertiary' && { textDecorationLine: 'underline' },
            ]}
          >
            {label}
          </Text>
        </View>
      )}
    </AnimatedPressableBase>
  );
}

/** Compatibility alias for screens migrating to Button */
export function PrimaryButton({
  label,
  onPress,
  variant = 'coral',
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
  const mapped: 'primary' | 'secondary' | 'tertiary' =
    variant === 'outline' ? 'secondary' : variant === 'ghost' ? 'tertiary' : 'primary';
  return (
    <Button
      label={label}
      onPress={onPress}
      variant={mapped}
      disabled={disabled}
      loading={loading}
      icon={icon}
      style={style}
      testID={testID}
    />
  );
}

export function AppTextInput({
  label,
  error,
  containerStyle,
  style,
  ...props
}: TextInputProps & {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={containerStyle}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <RNTextInput
        placeholderTextColor={COLORS.muted}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[
          styles.textInput,
          focused && styles.textInputFocused,
          error && { borderColor: COLORS.error, borderWidth: 1.5 },
          props.editable === false && { backgroundColor: COLORS.surfaceSoft, color: COLORS.mutedSoft },
          props.multiline && { height: undefined, minHeight: 100, paddingTop: 14, textAlignVertical: 'top' },
          style,
        ]}
      />
      {error ? <Text style={styles.inputError}>{error}</Text> : null}
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <SpringPressable onPress={onPress} style={[styles.card, style]}>
        {children}
      </SpringPressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({
  label,
  tone = 'neutral',
  icon,
  floating = false,
}: {
  label: string;
  tone?: 'trust' | 'escrow' | 'ink' | 'neutral' | 'error' | 'new';
  icon?: React.ReactNode;
  floating?: boolean;
}) {
  if (tone === 'new') {
    return (
      <View style={styles.newTag}>
        <Text style={styles.newTagText}>{label}</Text>
      </View>
    );
  }

  const palette = {
    trust: { bg: COLORS.canvas, fg: COLORS.trust, border: COLORS.hairline },
    escrow: { bg: COLORS.escrowBg, fg: COLORS.escrowText, border: '#F2DFC0' },
    ink: { bg: COLORS.ink, fg: COLORS.canvas, border: COLORS.ink },
    neutral: { bg: COLORS.canvas, fg: COLORS.ink, border: COLORS.hairline },
    error: { bg: COLORS.dangerSoft, fg: COLORS.error, border: '#F5C9BF' },
  }[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        floating && ELEVATION,
      ]}
    >
      {icon}
      <Text style={[TYPE.badge, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function VerifiedBadge({
  label = 'Verified',
  floating = false,
}: {
  label?: string;
  floating?: boolean;
}) {
  return (
    <Badge
      tone="trust"
      label={label}
      floating={floating}
      icon={<Check size={11} color={COLORS.trust} strokeWidth={3} />}
    />
  );
}

export function PermitBadge({ influencer }: { influencer?: Influencer }) {
  if (!influencer || influencer.location.country !== 'AE') return null;
  if (influencer.permit_verified) {
    return (
      <Badge
        tone="trust"
        label="Permit Verified"
        icon={<ShieldCheck size={12} color={COLORS.trust} strokeWidth={2.2} />}
      />
    );
  }
  if (influencer.permit_number) {
    return (
      <Badge
        tone="escrow"
        label="Permit pending"
        icon={<Clock size={12} color={COLORS.escrowText} strokeWidth={2.2} />}
      />
    );
  }
  return null;
}

export function EscrowChip({ state }: { state: EscrowState }) {
  if (state === 'held') {
    return (
      <Badge
        tone="escrow"
        label="Escrow Held"
        icon={<ShieldCheck size={12} color={COLORS.escrowText} strokeWidth={2.2} />}
      />
    );
  }
  if (state === 'released') {
    return (
      <Badge
        tone="trust"
        label="Escrow Released"
        icon={<CheckCircle2 size={12} color={COLORS.trust} strokeWidth={2.2} />}
      />
    );
  }
  return <Badge tone="neutral" label="Awaiting escrow" />;
}

export function MatchBadge({ score }: { score: number }) {
  return (
    <Badge
      tone="neutral"
      label={`${score}% match`}
      icon={<Sparkles size={11} color={COLORS.ink} strokeWidth={2.2} />}
    />
  );
}

export function InfluencerPermitReminder({ influencer }: { influencer?: Influencer }) {
  if (!influencer || influencer.location.country !== 'AE' || influencer.permit_number) return null;
  return (
    <View style={styles.reminderBox}>
      <AlertTriangle size={16} color={COLORS.escrowText} style={{ marginTop: 1 }} />
      <Text style={styles.reminderText}>
        Posting this promotion from the UAE requires an Advertiser Permit (since 1 Feb 2026).
      </Text>
    </View>
  );
}

export function IconButtonCircle({
  icon,
  onPress,
  overPhoto = false,
  accessibilityLabel,
  testID,
  style,
}: {
  icon: React.ReactNode;
  onPress: () => void;
  overPhoto?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SpringPressable
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        hapticSelection();
        onPress();
      }}
      style={[
        styles.iconCircle,
        overPhoto && styles.iconCircleOverPhoto,
        style,
      ]}
    >
      {icon}
    </SpringPressable>
  );
}

export function FilterChip({
  label,
  active = false,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <SpringPressable
      onPress={() => {
        hapticSelection();
        onPress();
      }}
      style={[
        styles.chip,
        active && { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
      ]}
    >
      {icon}
      <Text style={[TYPE.caption, { color: active ? COLORS.canvas : COLORS.ink }]}>{label}</Text>
    </SpringPressable>
  );
}

export function StickyFooterBar({
  priceText,
  subtitleText,
  ctaLabel,
  onPress,
  secondaryLabel,
  onSecondaryPress,
  disabled = false,
  loading = false,
  testID,
}: {
  priceText: string;
  subtitleText?: string;
  ctaLabel: string;
  onPress: () => void;
  secondaryLabel?: string;
  onSecondaryPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.stickyBar, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
      {secondaryLabel && onSecondaryPress ? (
        <Button
          label={secondaryLabel}
          variant="tertiary"
          onPress={onSecondaryPress}
          style={{ paddingHorizontal: 8, minWidth: 64 }}
        />
      ) : (
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={[TYPE.titleMd, { fontVariant: ['tabular-nums'] }]} numberOfLines={1}>
            {priceText}
          </Text>
          {subtitleText ? (
            <Text style={TYPE.captionSm} numberOfLines={1}>
              {subtitleText}
            </Text>
          ) : null}
        </View>
      )}
      <Button
        testID={testID}
        label={ctaLabel}
        variant="primary"
        onPress={onPress}
        disabled={disabled}
        loading={loading}
        style={{ minWidth: 148, paddingHorizontal: 22 }}
      />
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
      placeholder={{ blurhash: IMAGE_BLURHASH }}
      transition={200}
      contentFit="cover"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: COLORS.surfaceSoft,
        borderWidth: 1,
        borderColor: COLORS.hairlineSoft,
      }}
    />
  );
  if (onLongPress) {
    return <Pressable onLongPress={onLongPress}>{img}</Pressable>;
  }
  return img;
}

export function Hairline({ style }: { style?: ViewStyle }) {
  return <View style={[styles.hairline, style]} />;
}

export function SkeletonCard() {
  return (
    <View style={{ marginBottom: 24 }}>
      <View style={styles.skelPhoto} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
        <View style={[styles.skelLine, { width: '55%' }]} />
        <View style={[styles.skelLine, { width: '16%' }]} />
      </View>
      <View style={[styles.skelLine, { width: '70%', marginTop: 8, height: 12 }]} />
      <View style={[styles.skelLine, { width: '38%', marginTop: 8, height: 12 }]} />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIcon}>{icon}</View>
      <Text style={[TYPE.titleMd, { textAlign: 'center', marginTop: 14 }]}>{title}</Text>
      {subtitle ? (
        <Text style={[TYPE.bodySm, { color: COLORS.muted, textAlign: 'center', marginTop: 6, maxWidth: 280 }]}>
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} variant="secondary" onPress={onAction} style={{ marginTop: 18, paddingHorizontal: 22 }} />
      ) : null}
    </View>
  );
}

export function DisclaimerFooter() {
  return (
    <View style={styles.disclaimerWrap}>
      <Text style={styles.disclaimerText}>
        Indicative prices & stats. · Payments are in Stripe test mode for this demo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    height: 48,
    minHeight: 48,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  buttonPill: {
    height: 40,
    minHeight: 40,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 18,
  },
  buttonSecondary: {
    borderWidth: 1,
    borderColor: COLORS.ink,
  },
  buttonTertiary: {
    paddingHorizontal: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputLabel: {
    ...TYPE.caption,
    color: COLORS.ink,
    marginBottom: 8,
  },
  textInput: {
    height: 56,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 16,
    fontFamily: FONTS.regular,
    fontSize: 16,
    color: COLORS.ink,
  },
  textInputFocused: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: 15,
  },
  inputError: {
    ...TYPE.captionSm,
    color: COLORS.error,
    marginTop: 6,
  },
  card: {
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  newTag: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    alignSelf: 'flex-start',
  },
  newTagText: {
    ...TYPE.uppercaseTag,
    color: COLORS.canvas,
  },
  reminderBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.escrowBg,
    borderWidth: 1,
    borderColor: '#F2DFC0',
    borderRadius: RADIUS.card,
    padding: 12,
    alignItems: 'flex-start',
  },
  reminderText: {
    flex: 1,
    ...TYPE.captionSm,
    color: COLORS.escrowText,
    fontFamily: FONTS.medium,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleOverPhoto: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    ...ELEVATION,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.canvas,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    paddingHorizontal: 24,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...ELEVATION,
  },
  hairline: {
    height: 1,
    backgroundColor: COLORS.hairlineSoft,
    width: '100%',
  },
  skelPhoto: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surfaceStrong,
  },
  skelLine: {
    height: 16,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceStrong,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimerWrap: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  disclaimerText: {
    ...TYPE.captionSm,
    color: COLORS.muted,
    textAlign: 'center',
  },
});
