import React from 'react';
import { Image, Platform, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { MainTabsParamList } from './types';

import HomeScreen from '../screens/HomeScreen';
import RecommendedScreen from '../screens/RecommendedScreen';
import SavedScreen from '../screens/SavedScreen';
import MapScreen from '../screens/MapScreen';
import AboutScreen from '../screens/AboutScreen';

const GOLD = '#C69744';

const ICONS = {
  home: {
    active: require('../assets/home_active.png'),
    inactive: require('../assets/home_inactive.png'),
  },
  recommended: {
    active: require('../assets/recommended_active.png'),
    inactive: require('../assets/recommended_inactive.png'),
  },
  saved: {
    active: require('../assets/saved_active.png'),
    inactive: require('../assets/saved_inactive.png'),
  },
  map: {
    active: require('../assets/map_active.png'),
    inactive: require('../assets/map_inactive.png'),
  },
  about: {
    active: require('../assets/about_active.png'),
    inactive: require('../assets/about_inactive.png'),
  },
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const isSmall = width < 360 || height < 700;

  const iconSize = isSmall ? 32 : 43;
  const iconWrapW = isSmall ? 48 : 60;
  const iconWrapH = isSmall ? 58 : 80;
  const iconMarginTop = Platform.OS === 'ios' ? (isSmall ? 8 : 18) : (isSmall ? 10 : 22);

  const baseTabHeight = isSmall ? 64 : 93;
  const extraInset = Platform.OS === 'ios' ? insets.bottom : 0;
  const tabHeight = baseTabHeight + extraInset;
  const tabPaddingBottom = Platform.OS === 'ios' ? Math.max(6, insets.bottom) : (isSmall ? 8 : 10);

  const IconWrap = ({ src }: { src: any }) => (
    <View style={{ width: iconWrapW, height: iconWrapH, alignItems: 'center', justifyContent: 'flex-end', marginTop: iconMarginTop }}>
      <Image source={src} style={{ width: iconSize, height: iconSize, resizeMode: 'contain' }} />
    </View>
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: GOLD,
          borderTopWidth: 0,
          height: tabHeight,
          paddingTop: 0,
          paddingBottom: tabPaddingBottom,
        },
        tabBarItemStyle: {
          justifyContent: 'flex-end',
          alignItems: 'center',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <IconWrap src={focused ? ICONS.home.active : ICONS.home.inactive} />
          ),
        }}
      />
      <Tab.Screen
        name="Recommended"
        component={RecommendedScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <IconWrap src={focused ? ICONS.recommended.active : ICONS.recommended.inactive} />
          ),
        }}
      />
      <Tab.Screen
        name="Saved"
        component={SavedScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <IconWrap src={focused ? ICONS.saved.active : ICONS.saved.inactive} />
          ),
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <IconWrap src={focused ? ICONS.map.active : ICONS.map.inactive} />
          ),
        }}
      />
      <Tab.Screen
        name="About"
        component={AboutScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <IconWrap src={focused ? ICONS.about.active : ICONS.about.inactive} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 60,
    height: 80,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: Platform.OS === 'ios' ? 18 : 22,
  },
  icon: { width: 43, height: 43, resizeMode: 'contain' },
});
