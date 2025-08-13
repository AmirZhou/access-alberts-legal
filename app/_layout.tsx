import { Stack } from "expo-router";
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import * as SecureStore from "expo-secure-store";
import { TamaguiProvider, createTamagui } from "tamagui";
import { config } from "@tamagui/config/v3";
import { Toasts } from "./Toasts";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { useFonts } from "expo-font";
import ErrorBoundary from "@/components/ErrorBoundary";

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync().catch(() => {
  // Prevent crash if splash screen is already hidden
});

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
  const [appIsReady, setAppIsReady] = useState(false);
  
  // Load any custom fonts if needed
  const [fontsLoaded] = useFonts({
    // Add custom fonts here if needed
  });

  useEffect(() => {
    // Mark app as ready when fonts are loaded
    if (fontsLoaded) {
      setAppIsReady(true);
    }
  }, [fontsLoaded]);

  const handleRootError = (error: Error, errorInfo: any) => {
    console.error('Root Application Error:', error, errorInfo);
    // In production, send to error tracking service like Sentry
  };

  // Wait for app to be ready before rendering
  if (!appIsReady) {
    return null;
  }

  return (
    <ErrorBoundary onError={handleRootError}>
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
            <ErrorBoundary onError={(error, info) => console.error('Navigation Error:', error, info)}>
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: 'fade',
                  animationDuration: 200,
                }}
              >
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              </Stack>
            </ErrorBoundary>
          </ConvexAuthProvider>
        </Toasts>
      </TamaguiProvider>
    </ErrorBoundary>
  );
}
