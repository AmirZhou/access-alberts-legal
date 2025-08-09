import { Stack } from "expo-router";
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import * as SecureStore from "expo-secure-store";
import { TamaguiProvider, createTamagui } from "tamagui";
import { config } from "@tamagui/config/v3";
import { Toasts } from "./Toasts";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

const secureStorage = {
  getItem: async (key: string) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: any) => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string) => {
    await SecureStore.deleteItemAsync(key);
  },
};

const tamaguiConfig = createTamagui(config);

export default function RootLayout() {
  return (
    <TamaguiProvider config={tamaguiConfig}>
      <Toasts>
        <ConvexAuthProvider
          client={convex}
          storage={
            window.localStorage === undefined
              ? secureStorage
              : window.localStorage
          }
        >
          <Stack>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="legal-aid" options={{ title: 'Legal Aid' }} />
            <Stack.Screen name="family-law" options={{ title: 'Family Law' }} />
            <Stack.Screen name="immigration" options={{ title: 'Immigration' }} />
            <Stack.Screen name="criminal-law" options={{ title: 'Criminal Law' }} />
            <Stack.Screen name="housing-law" options={{ title: 'Housing Law' }} />
            <Stack.Screen name="family-law-resources" options={{ title: 'Family Law Resources' }} />
            <Stack.Screen name="employment-law" options={{ title: 'Employment Law' }} />
            <Stack.Screen name="traffic-law" options={{ title: 'Traffic Law' }} />
            <Stack.Screen name="health-law" options={{ title: 'Health Law' }} />
            <Stack.Screen name="emergency" options={{ title: 'Emergency Legal Help' }} />
          </Stack>
        </ConvexAuthProvider>
      </Toasts>
    </TamaguiProvider>
  );
}
