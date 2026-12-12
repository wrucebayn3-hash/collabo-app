import React, { useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeftRight,
  ExternalLink,
  Plus,
  ShieldCheck,
  Video,
} from 'lucide-react-native';
import { COLORS, FONTS, formatAED, formatNumber, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  Card,
  DisclaimerFooter,
  PermitBadge,
  PrimaryButton,
  VerifiedBadge,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { useAppStore } from '@/store/useAppStore';

export default function CreatorProfileEditorScreen() {
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const creators = useAppStore((s) => s.creators);
  const updateCreatorProfile = useAppStore((s) => s.updateCreatorProfile);
  const addPortfolioItem = useAppStore((s) => s.addPortfolioItem);
  const reorderPortfolio = useAppStore((s) => s.reorderPortfolio);
  const updateCreatorPackages = useAppStore((s) => s.updateCreatorPackages);

  const me = creators.find((c) => c.id === activeCreatorId) || creators[17];

  const [permitInput, setPermitInput] = useState(me.permit_number || '');
  const [pkgSheetOpen, setPkgSheetOpen] = useState(false);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgPrice, setPkgPrice] = useState('2500');
  const [pkgDays, setPkgDays] = useState('5');
  const [selectedPortIdx, setSelectedPortIdx] = useState<number | null>(null);

  const handlePickMedia = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.8,
      });
      if (!res.canceled && res.assets[0]) {
        const asset = res.assets[0];
        addPortfolioItem(me.id, {
          media_url: asset.uri,
          type: asset.type === 'video' ? 'video' : 'photo',
          title: 'New portfolio upload',
          tags: [me.niches[0] || 'Creator', me.location.city],
        });
        return;
      }
    } catch {
      // Fallback sample image on headless/web
    }
    addPortfolioItem(me.id, {
      media_url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=600&q=80',
      type: 'video',
      title: 'Dubai specialty café reel',
      tags: ['Food & Dining', 'Dubai', 'tiktok'],
    });
  };

  const handleAddPackage = () => {
    if (!pkgTitle.trim()) return;
    const next = [
      ...me.packages,
      {
        id: `${me.id}_pkg_${Date.now()}`,
        creator_id: me.id,
        title: pkgTitle.trim(),
        deliverables: pkgTitle.trim(),
        price_aed: parseInt(pkgPrice, 10) || 2000,
        turnaround_days: parseInt(pkgDays, 10) || 5,
      },
    ];
    updateCreatorPackages(me.id, next);
    setPkgTitle('');
    setPkgSheetOpen(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.rowBetween}>
          <Text style={styles.title}>My profile</Text>
          <Pressable
            onPress={() => router.push(`/creator/${me.id}`)}
            style={styles.previewBtn}
          >
            <ExternalLink size={14} color={COLORS.ink} />
            <Text style={styles.previewText}>Public view</Text>
          </Pressable>
        </View>

        {/* Hero summary */}
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Avatar uri={me.avatar} size={62} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{me.name}</Text>
              <Text style={styles.handle}>
                {me.handle} · {formatNumber(me.followers)} · {me.engagement_rate}% ER
              </Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                {me.verified_stats ? <VerifiedBadge /> : null}
                <PermitBadge creator={me} />
              </View>
            </View>
          </View>
        </Card>

        {/* UAE Advertiser Permit field */}
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={16} color={COLORS.green} />
            <Text style={styles.sectionTitle}>UAE Advertiser Permit</Text>
          </View>
          <Text style={styles.hint}>
            Required for promotional posts made from the UAE since 1 Feb 2026.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={permitInput}
              onChangeText={setPermitInput}
              placeholder="AP-2026-XXXXXX"
              style={[styles.input, { flex: 1 }]}
            />
            <Pressable
              onPress={() =>
                updateCreatorProfile(me.id, { permit_number: permitInput.trim() || null })
              }
              style={styles.saveMiniBtn}
            >
              <Text style={styles.saveMiniText}>Save</Text>
            </Pressable>
          </View>
        </Card>

        {/* Portfolio 3-column grid */}
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.sectionTitle}>Portfolio ({me.portfolio.length})</Text>
            <Text style={styles.hint}>Long-press or tap any clip to reorder</Text>
          </View>
          <Pressable onPress={handlePickMedia} style={styles.addBtn}>
            <Plus size={15} color={COLORS.white} />
            <Text style={styles.addBtnText}>Add media</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {me.portfolio.map((item, idx) => {
            const isSelected = selectedPortIdx === idx;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  if (selectedPortIdx === null) {
                    setSelectedPortIdx(idx);
                  } else if (selectedPortIdx === idx) {
                    setSelectedPortIdx(null);
                  } else {
                    reorderPortfolio(me.id, selectedPortIdx, idx);
                    setSelectedPortIdx(null);
                  }
                }}
                onLongPress={() => setSelectedPortIdx(idx)}
                style={[styles.gridItem, isSelected && styles.gridItemSelected]}
              >
                <Image source={{ uri: item.media_url }} style={styles.gridImg} />
                {item.type === 'video' ? (
                  <View style={styles.videoTag}>
                    <Video size={11} color={COLORS.white} />
                  </View>
                ) : null}
                {isSelected ? (
                  <View style={styles.reorderOverlay}>
                    <ArrowLeftRight size={16} color={COLORS.white} />
                    <Text style={styles.reorderText}>Tap slot</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* Packages editor */}
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Packages</Text>
          <Pressable onPress={() => setPkgSheetOpen(true)}>
            <Text style={styles.linkText}>+ Add package</Text>
          </Pressable>
        </View>

        {me.packages.map((pkg) => (
          <Card key={pkg.id} style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.pkgTitle}>{pkg.title}</Text>
              <Text style={styles.hint}>{pkg.turnaround_days}-day turnaround</Text>
            </View>
            <Text style={styles.money}>{formatAED(pkg.price_aed)}</Text>
          </Card>
        ))}

        {/* Tags */}
        <Card style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Niches & languages</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {me.niches.map((n) => (
              <BadgePill key={n} tone="ink" label={n} />
            ))}
            {me.languages.map((l) => (
              <BadgePill key={l} tone="neutral" label={l.toUpperCase()} />
            ))}
          </View>
        </Card>

        <DisclaimerFooter />
      </ScrollView>

      <BottomSheet visible={pkgSheetOpen} onClose={() => setPkgSheetOpen(false)} title="Add package">
        <View style={{ gap: 12 }}>
          <TextInput
            value={pkgTitle}
            onChangeText={setPkgTitle}
            placeholder="e.g. 2 × TikTok + raw UGC clips"
            style={styles.input}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={pkgPrice}
              onChangeText={setPkgPrice}
              placeholder="Price (AED)"
              keyboardType="numeric"
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={pkgDays}
              onChangeText={setPkgDays}
              placeholder="Days"
              keyboardType="numeric"
              style={[styles.input, { flex: 1 }]}
            />
          </View>
          <PrimaryButton label="Save package" variant="coral" onPress={handleAddPackage} />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  scroll: { padding: 18, paddingBottom: 110, gap: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  previewText: { fontFamily: FONTS.semibold, fontSize: 12.5, color: COLORS.ink },
  name: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.ink },
  handle: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 16.5, color: COLORS.ink },
  hint: { fontFamily: FONTS.regular, fontSize: 12.5, color: COLORS.muted },
  input: {
    height: 46,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 14.5,
    color: COLORS.ink,
  },
  saveMiniBtn: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 18,
    borderRadius: RADIUS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveMiniText: { fontFamily: FONTS.bold, fontSize: 13.5, color: COLORS.white },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.coral,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  addBtnText: { fontFamily: FONTS.bold, fontSize: 12.5, color: COLORS.white },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridItem: {
    width: '31.5%',
    aspectRatio: 0.85,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.inkSoft,
  },
  gridItemSelected: {
    borderWidth: 3,
    borderColor: COLORS.coral,
  },
  gridImg: { width: '100%', height: '100%' },
  videoTag: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(21,19,43,0.65)',
    borderRadius: 8,
    padding: 4,
  },
  reorderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255,91,58,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  reorderText: { fontFamily: FONTS.bold, fontSize: 11, color: COLORS.white },
  linkText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.coral },
  pkgTitle: { fontFamily: FONTS.bold, fontSize: 14.5, color: COLORS.ink },
  money: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.ink, fontVariant: ['tabular-nums'] },
});
