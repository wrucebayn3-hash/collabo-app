import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LogOut, Plus, Settings } from 'lucide-react-native';
import {
  COLORS,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { CREATOR_TYPE_SINGULAR, UNIT_LABELS } from '@/lib/pricing';
import {
  AppTextInput,
  Avatar,
  Button,
  Hairline,
  IconButtonCircle,
  VerifiedBadge,
} from '@/components/ui';
import { STYLE_PHOTOS } from '@/lib/seedLoader';

export default function CreatorProfileEditorScreen() {
  const insets = useSafeAreaInsets();
  const creators = useAppStore((s) => s.creators);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const updateCreatorProfile = useAppStore((s) => s.updateCreatorProfile);
  const addPortfolioItem = useAppStore((s) => s.addPortfolioItem);
  const reorderPortfolio = useAppStore((s) => s.reorderPortfolio);
  const signOut = useAppStore((s) => s.signOut);
  const showToast = useAppStore((s) => s.showToast);

  const creator = creators.find((c) => c.id === activeCreatorId) || creators[0];
  const [bio, setBio] = useState(creator.bio);
  const [gear, setGear] = useState(creator.gear);

  const handleAddMedia = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.8,
      });
      if (!res.canceled && res.assets[0]) {
        addPortfolioItem(creator.id, {
          media_url: res.assets[0].uri,
          type: res.assets[0].type === 'video' ? 'video' : 'photo',
          title: 'New portfolio reel',
          tags: [creator.creator_type, creator.city],
        });
        return;
      }
    } catch {
      // Web fallback
    }
    const pool = STYLE_PHOTOS[creator.styles[0]] || STYLE_PHOTOS['Food & Dining'];
    addPortfolioItem(creator.id, {
      media_url: pool[creator.portfolio.length % pool.length],
      type: 'video',
      title: `New ${creator.styles[0]} shoot`,
      tags: [creator.creator_type, creator.city],
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: Math.max(20, insets.top + 12),
        paddingBottom: 112,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
          <Avatar uri={creator.avatar} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={TYPE.displaySm}>{creator.name}</Text>
            <Text style={TYPE.captionSm}>
              {creator.handle} · {CREATOR_TYPE_SINGULAR[creator.creator_type]}
            </Text>
          </View>
        </View>
        <IconButtonCircle
          onPress={() => router.push('/admin')}
          accessibilityLabel="Admin"
          icon={<Settings size={18} color={COLORS.ink} />}
        />
      </View>

      <View style={styles.badges}>
        {creator.id_verified ? <VerifiedBadge label="ID verified" /> : null}
        {creator.portfolio_verified ? <VerifiedBadge label="Portfolio verified" /> : null}
      </View>

      <Hairline style={{ marginVertical: 24 }} />

      {/* 3-column Portfolio grid */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={TYPE.titleMd}>Portfolio ({creator.portfolio.length})</Text>
          <Button
            label="Add media"
            variant="secondary"
            onPress={handleAddMedia}
            icon={<Plus size={15} color={COLORS.ink} />}
            style={{ height: 38, minHeight: 38, paddingHorizontal: 14 }}
          />
        </View>
        <Text style={[TYPE.captionSm, { marginBottom: 12 }]}>
          Long-press any tile to move it to the front of your carousel.
        </Text>

        <View style={styles.grid}>
          {creator.portfolio.map((item, idx) => (
            <Pressable
              key={item.id}
              onLongPress={() => reorderPortfolio(creator.id, idx, 0)}
              style={styles.gridTile}
            >
              <Image
                source={{ uri: item.media_url }}
                placeholder={{ blurhash: IMAGE_BLURHASH }}
                contentFit="cover"
                style={{ width: '100%', height: '100%' }}
              />
            </Pressable>
          ))}
        </View>
      </View>

      <Hairline style={{ marginVertical: 28 }} />

      {/* Services */}
      <View style={styles.section}>
        <Text style={[TYPE.titleMd, { marginBottom: 14 }]}>Your services</Text>
        <View style={{ gap: 10 }}>
          {creator.services.map((svc) => (
            <View key={svc.id} style={styles.svcRow}>
              <View style={{ flex: 1 }}>
                <Text style={TYPE.caption}>{svc.title}</Text>
                <Text style={TYPE.captionSm}>
                  {svc.turnaround_days}d turnaround · {svc.includes[0]}
                </Text>
              </View>
              <Text style={styles.priceBold}>
                {formatAED(svc.price_aed)} {UNIT_LABELS[svc.unit] || ''}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Hairline style={{ marginVertical: 28 }} />

      {/* Bio & Gear */}
      <View style={[styles.section, { gap: 16 }]}>
        <AppTextInput label="Bio" value={bio} onChangeText={setBio} multiline />
        <AppTextInput label="Gear & software" value={gear} onChangeText={setGear} />
        <Button
          label="Save profile"
          variant="primary"
          onPress={() => updateCreatorProfile(creator.id, { bio, gear })}
        />
        <Button
          testID="profile-logout-btn"
          label="Log out"
          variant="secondary"
          icon={<LogOut size={16} color={COLORS.ink} />}
          onPress={() => {
            signOut();
            showToast('Logged out', 'Pick a role or sign in again', 'info');
            router.replace('/welcome');
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  header: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  badges: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  section: {
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridTile: {
    width: '31.2%',
    aspectRatio: 4 / 5,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceSoft,
  },
  svcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  priceBold: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
});
