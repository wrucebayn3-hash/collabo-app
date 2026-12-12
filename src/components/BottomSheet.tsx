import React, { useEffect } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { X } from 'lucide-react-native';
import { COLORS, ELEVATION, RADIUS, TYPE } from '@/theme/tokens';
import { IconButtonCircle } from '@/components/ui';

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  fullScreen = false,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  fullScreen?: boolean;
  children: React.ReactNode;
}) {
  const translateY = useSharedValue(60);

  useEffect(() => {
    if (visible) {
      translateY.value = 40;
      translateY.value = withSpring(0, { damping: 22, stiffness: 280 });
    }
  }, [visible]);

  const sheetAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.sheetOuter, fullScreen && { flex: 1, justifyContent: 'flex-end' }]}
        >
          <Animated.View
            style={[
              styles.sheet,
              fullScreen && { height: '92%', maxHeight: '92%' },
              sheetAnim,
            ]}
          >
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={TYPE.displaySm}>{title}</Text>
                {subtitle ? <Text style={[TYPE.captionSm, { marginTop: 2 }]}>{subtitle}</Text> : null}
              </View>
              <IconButtonCircle
                onPress={onClose}
                accessibilityLabel="Close"
                icon={<X size={18} color={COLORS.ink} />}
              />
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 32 }}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.scrim,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetOuter: {
    width: '100%',
    maxWidth: 430,
  },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    paddingHorizontal: 24,
    paddingTop: 10,
    maxHeight: '88%',
    ...ELEVATION,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.hairline,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
    gap: 12,
  },
});
