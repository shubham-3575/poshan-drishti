import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NutriProvider } from './src/context/NutriContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <NutriProvider>
        <AppNavigator />
        <StatusBar style="auto" />
      </NutriProvider>
    </SafeAreaProvider>
  );
}
