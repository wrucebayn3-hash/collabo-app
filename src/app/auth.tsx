import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { AppTextInput, Button, FilterChip, Hairline, IconButtonCircle } from '@/components/ui';
import { Role } from '@/types/models';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const signInDemo = useAppStore((s) => s.signInDemo);
  const [email, setEmail] = useState('layla@collabo.demo');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState<Role>('influencer');

  const handleContinue = () => {
    signInDemo(role, email);
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />

        <Text style={[TYPE.displayXl, { marginTop: 24 }]}>Log in to Collabo</Text>
        <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 8 }]}>
          Demo mode works with zero keys. Pick a role to jump straight in.
        </Text>

        <View style={styles.roleRow}>
          <FilterChip
            label="Influencer"
            active={role === 'influencer'}
            onPress={() => setRole('influencer')}
          />
          <FilterChip
            label="Creator"
            active={role === 'creator'}
            onPress={() => setRole('creator')}
          />
          <FilterChip
            label="Brand"
            active={role === 'brand'}
            onPress={() => setRole('brand')}
          />
        </View>

        <AppTextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          containerStyle={{ marginTop: 24 }}
        />

        <AppTextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          containerStyle={{ marginTop: 16 }}
        />

        <Button
          label="Continue in demo mode"
          variant="primary"
          onPress={handleContinue}
          style={{ marginTop: 24 }}
        />

        <Hairline style={{ marginVertical: 24 }} />

        <Button
          label="Set up a custom profile"
          variant="secondary"
          onPress={() => router.push('/onboarding')}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
});
