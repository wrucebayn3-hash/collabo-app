import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  Briefcase,
  Compass,
  Handshake,
  Home,
  MessageSquare,
  Plus,
  User,
} from 'lucide-react-native';
import { COLORS, FONTS } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

export default function TabsLayout() {
  const { t } = useTranslation();
  const role = useAppStore((s) => s.role);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const notifications = useAppStore((s) => s.notifications);

  const currentUserId = role === 'brand' ? activeBrandId : activeCreatorId;
  const unreadCount = notifications.filter((n) => n.user_id === currentUserId && !n.read).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.coral,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.line,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
        },
        tabBarLabelStyle: {
          fontFamily: FONTS.semibold,
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} />,
        }}
      />

      <Tabs.Screen
        name="jobs"
        options={{
          title: t('tabs.jobs'),
          href: role === 'creator' ? '/(tabs)/jobs' : null,
          tabBarIcon: ({ color, size }) => <Briefcase size={size - 2} color={color} />,
        }}
      />

      <Tabs.Screen
        name="discover"
        options={{
          title: t('tabs.discover'),
          href: role === 'brand' ? '/(tabs)/discover' : null,
          tabBarIcon: ({ color, size }) => <Compass size={size - 2} color={color} />,
        }}
      />

      <Tabs.Screen
        name="post-trigger"
        options={{
          title: t('tabs.post'),
          href: role === 'brand' ? '/(tabs)/post-trigger' : null,
          tabBarIcon: () => (
            <View style={styles.plusBtn}>
              <Plus size={18} color={COLORS.white} strokeWidth={2.8} />
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/post-job');
          },
        }}
      />

      <Tabs.Screen
        name="inbox"
        options={{
          title: t('tabs.inbox'),
          tabBarIcon: ({ color, size }) => (
            <View>
              <MessageSquare size={size - 2} color={color} />
              {unreadCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              ) : null}
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="deals"
        options={{
          title: t('tabs.deals'),
          tabBarIcon: ({ color, size }) => <Handshake size={size - 2} color={color} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          href: role === 'creator' ? '/(tabs)/profile' : null,
          tabBarIcon: ({ color, size }) => <User size={size - 2} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  plusBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.coral,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 9.5,
    color: COLORS.white,
  },
});
