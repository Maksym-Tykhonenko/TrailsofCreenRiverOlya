import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { StatusBar } from 'react-native';
import { ProfileProvider } from './src/context/ProfileContext';

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0E0F10',
  },
};

export default function App() {
  return (
    <ProfileProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar barStyle="light-content" />
        <RootNavigator />
      </NavigationContainer>
    </ProfileProvider>
  );
}