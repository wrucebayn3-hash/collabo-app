import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeftRight, CheckCircle2, Info, AlertTriangle } from 'lucide-react-native';
import { COLORS, ELEVATION, FONTS, RADIUS } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { isHirerRole } from '@/types/models';
import { hapticLight } from '@/lib/haptics';
import { SpringPressable } from '@/components/ui';

export function FloatingRoleSwitcher({ bottomOffset = 78 }: { bottomOffset?: number }) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const role = useAppStore((s) => s.role);
  const switchDemoRole = useAppStore((s) => s.switchDemoRole);

  if (!isAuthenticated) return null;

  const isHirer = isHirerRole(role);

  return (
    <SpringPressable
      testID="demo-role-switcher"
      onPress={() => {
        hapticLight();
        switchDemoRole();
      }}
      style={[styles.rolePill, { bottom: bottomOffset }]}
    >
      <Text style={styles.roleText}>
        {isHirer ? 'Influencer' : 'Creator'}
      </Text>
      <ArrowLeftRight size={12} color={COLORS.canvas} strokeWidth={2.2} />
      <Text style={styles.roleTextMuted}>
        {isHirer ? 'Creator' : 'Influencer'}
      </Text>
    </SpringPressable>
  );
}

export function ToastBanner() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 3200);
    return () => clearTimeout(t);
  }, [toast?.id]);

  if (!toast) return null;

  const icon =
    toast.tone === 'success' ? (
      <CheckCircle2 size={17} color={COLORS.trust} />
    ) : toast.tone === 'warning' ? (
      <AlertTriangle size={17} color="#F5A524" />
    ) : (
      <Info size={17} color={COLORS.canvas} />
    );

  return (
    <Pressable onPress={clearToast} style={styles.toast}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={styles.toastTitle}>{toast.title}</Text>
        {toast.body ? <Text style={styles.toastBody}>{toast.body}</Text> : null}
      </View>
    </Pressable>
  );
}

export function ConfettiBurst({ visible }: { visible: boolean }) {
  if (!visible) return null;
  const pieces = [
    { left: '8%', top: '12%', bg: COLORS.primary, rot: '18deg' },
    { left: '22%', top: '8%', bg: COLORS.trust, rot: '-25deg' },
    { left: '38%', top: '15%', bg: COLORS.ink, rot: '42deg' },
    { left: '54%', top: '7%', bg: COLORS.primary, rot: '-12deg' },
    { left: '70%', top: '14%', bg: COLORS.trust, rot: '30deg' },
    { left: '86%', top: '10%', bg: COLORS.ink, rot: '-35deg' },
    { left: '15%', top: '26%', bg: COLORS.primary, rot: '50deg' },
    { left: '46%', top: '23%', bg: COLORS.trust, rot: '-18deg' },
    { left: '78%', top: '25%', bg: COLORS.primary, rot: '22deg' },
  ];

  return (
    <View pointerEvents="none" style={styles.confettiWrap}>
      {pieces.map((p, idx) => (
        <View
          key={idx}
          style={[
            styles.confettiPiece,
            {
              left: p.left as any,
              top: p.top as any,
              backgroundColor: p.bg,
              transform: [{ rotate: p.rot }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rolePill: {
    position: 'absolute',
    left: 16,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    ...ELEVATION,
  },
  roleText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.canvas,
  },
  roleTextMuted: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: 'rgba(255,255,255,0.68)',
  },
  toast: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    zIndex: 99,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.ink,
    borderRadius: RADIUS.card,
    paddingHorizontal: 16,
    paddingVertical: 13,
    ...ELEVATION,
  },
  toastTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.canvas,
  },
  toastBody: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 1,
  },
  confettiWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 50,
  },
  confettiPiece: {
    position: 'absolute',
    width: 10,
    height: 16,
    borderRadius: 3,
    opacity: 0.9,
  },
});
