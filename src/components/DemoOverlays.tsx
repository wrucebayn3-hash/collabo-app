import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeftRight, CheckCircle2, Info, AlertTriangle } from 'lucide-react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { hapticLight } from '@/lib/haptics';

export function FloatingRoleSwitcher({ bottomOffset = 82 }: { bottomOffset?: number }) {
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const role = useAppStore((s) => s.role);
  const switchDemoRole = useAppStore((s) => s.switchDemoRole);

  if (!isAuthenticated) return null;

  return (
    <Pressable
      testID="demo-role-switcher"
      onPress={() => {
        hapticLight();
        switchDemoRole();
      }}
      style={({ pressed }) => [
        styles.rolePill,
        { bottom: bottomOffset },
        pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: role === 'brand' ? COLORS.coral : COLORS.green },
        ]}
      />
      <Text style={styles.roleText}>
        Viewing as {role === 'brand' ? 'Brand' : 'Creator'}
      </Text>
      <ArrowLeftRight size={13} color={COLORS.white} />
    </Pressable>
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
      <CheckCircle2 size={18} color={COLORS.green} />
    ) : toast.tone === 'warning' ? (
      <AlertTriangle size={18} color={COLORS.amber} />
    ) : (
      <Info size={18} color={COLORS.coral} />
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
    { left: '8%', top: '12%', bg: COLORS.coral, rot: '18deg' },
    { left: '22%', top: '8%', bg: COLORS.green, rot: '-25deg' },
    { left: '38%', top: '15%', bg: COLORS.amber, rot: '42deg' },
    { left: '54%', top: '7%', bg: COLORS.coral, rot: '-12deg' },
    { left: '70%', top: '14%', bg: COLORS.green, rot: '30deg' },
    { left: '86%', top: '10%', bg: COLORS.amber, rot: '-35deg' },
    { left: '15%', top: '26%', bg: COLORS.amber, rot: '50deg' },
    { left: '46%', top: '23%', bg: COLORS.green, rot: '-18deg' },
    { left: '78%', top: '25%', bg: COLORS.coral, rot: '22deg' },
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
    right: 14,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    ...SHADOW,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  roleText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.white,
  },
  toast: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    zIndex: 99,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOW,
  },
  toastTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  toastBody: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.muted,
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
