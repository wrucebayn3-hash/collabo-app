import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import {
  Briefcase,
  Compass,
  Handshake,
  Home,
  MessageCircle,
  Plus,
  User,
} from 'lucide-react-native';
import { COLORS, FONTS } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { isHirerRole } from '@/types/models';
import { hapticSelection } from '@/lib/haptics';

export default function TabsLayout() {
  const role = useAppStore((s) => s.role);
  const notifications = useAppStore((s) => s.notifications);
  const activeUserId = useAppStore((s) => s.getActiveUserId());
  const isHirer = isHirerRole(role);

  const unreadCount = notifications.filter(
    (n) => !n.read && n.user_id === activeUserId
  ).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.canvas,
          borderTopColor: COLORS.hairline,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          elevation: 0,
        },
        tabBarLabel: ({ focused, children }) => (
          <Text
            style={[
              styles.tabLabel,
              {
                color: focused ? COLORS.ink : COLORS.muted,
                fontFamily: focused ? FONTS.semibold : FONTS.medium,
              },
            ]}
          >
            {children}
          </Text>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        listeners={{ tabPress: () => hapticSelection() }}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Home size={22} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
      />

      <Tabs.Screen
        name="discover"
        listeners={{ tabPress: () => hapticSelection() }}
        options={{
          title: 'Discover',
          href: isHirer ? '/discover' : null,
          tabBarIcon: ({ color, focused }) => (
            <Compass size={22} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
      />

      <Tabs.Screen
        name="jobs"
        listeners={{ tabPress: () => hapticSelection() }}
        options={{
          title: 'Briefs',
          href: !isHirer ? '/jobs' : null,
          tabBarIcon: ({ color, focused }) => (
            <Briefcase size={22} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
      />

      <Tabs.Screen
        name="post-trigger"
        options={{
          title: 'Brief',
          href: isHirer ? '/post-job' : null,
          tabBarIcon: () => (
            <View style={styles.plusWrap}>
              <Plus size={18} color={COLORS.ink} strokeWidth={2.4} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="inbox"
        listeners={{ tabPress: () => hapticSelection() }}
        options={{
          title: 'Inbox',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.primary,
            color: COLORS.onPrimary,
            fontSize: 10,
            fontFamily: FONTS.bold,
          },
          tabBarIcon: ({ color, focused }) => (
            <MessageCircle size={22} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
      />

      <Tabs.Screen
        name="deals"
        listeners={{ tabPress: () => hapticSelection() }}
        options={{
          title: 'Deals',
          tabBarIcon: ({ color, focused }) => (
            <Handshake size={22} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        listeners={{ tabPress: () => hapticSelection() }}
        options={{
          title: 'Profile',
          href: !isHirer ? '/profile' : null,
          tabBarIcon: ({ color, focused }) => (
            <User size={22} color={color} strokeWidth={focused ? 2.2 : 1.7} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  plusWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
