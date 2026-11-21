import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { palette } from '@/components/court-ui';
import { JournalProvider } from '@/state/journal';

export const unstable_settings = { initialRouteName: 'index' };

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <JournalProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.cream } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="editor" options={{ gestureEnabled: false }} />
        </Stack>
      </JournalProvider>
    </SafeAreaProvider>
  );
}
