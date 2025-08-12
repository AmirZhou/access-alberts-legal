import React from "react";
import { SignIn } from "@/app/(onBoarding)/SignIn";
import { api } from "@/convex/_generated/api";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { Keyboard, Pressable, Text, ActivityIndicator } from "react-native";
import { YStack } from "tamagui";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function Index() {
  // Hide splash screen for unauthenticated users after a brief moment
  React.useEffect(() => {
    const timer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {
        // Fail silently if splash screen is already hidden
      });
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  const handleAuthError = (error: Error, errorInfo: any) => {
    console.error('Authentication Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleAuthError}>
      <Pressable
        onPress={(event) => {
          if (event.target === event.currentTarget) {
            Keyboard.dismiss();
          }
        }}
        style={{
          flex: 1,
          alignItems: "center",
          cursor: "auto",
        }}
      >
        <Unauthenticated>
          <ErrorBoundary onError={(error, info) => console.error('SignIn Error:', error, info)}>
            <SignIn />
          </ErrorBoundary>
        </Unauthenticated>

        <Authenticated>
          <ErrorBoundary onError={(error, info) => console.error('Content Error:', error, info)}>
            <Content />
          </ErrorBoundary>
        </Authenticated>
      </Pressable>
    </ErrorBoundary>
  );
}

function Content() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const [isNavigating, setIsNavigating] = React.useState(false);
  
  // Navigate to home screen when authenticated and data is loaded
  React.useEffect(() => {
    if (currentUser && !isNavigating) {
      setIsNavigating(true);
      // Hide splash screen before navigating
      SplashScreen.hideAsync().then(() => {
        router.replace('/(tabs)/home' as any);
      }).catch(() => {
        // If splash screen fails, still navigate
        router.replace('/(tabs)/home' as any);
      });
    }
  }, [currentUser, isNavigating]);

  // Show loading state while checking authentication or navigating
  if (!currentUser || isNavigating) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" gap="$4">
        <ActivityIndicator size="large" />
        <Text>Loading...</Text>
      </YStack>
    );
  }

  // This should never be reached since we navigate away immediately
  return null;
}
