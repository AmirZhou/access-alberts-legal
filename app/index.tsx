import React from "react";
import { SignIn } from "@/app/(onBoarding)/SignIn";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { Keyboard, Pressable, Text, ActivityIndicator } from "react-native";
import { Button, View, YStack } from "tamagui";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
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
  const viewer = useQuery(api.users.viewer);
  const { signOut } = useAuthActions();
  const [isNavigating, setIsNavigating] = React.useState(false);
  
  // Navigate to home screen when authenticated and data is loaded
  React.useEffect(() => {
    if (viewer && !isNavigating) {
      setIsNavigating(true);
      // Hide splash screen before navigating
      SplashScreen.hideAsync().then(() => {
        router.replace('/(tabs)/home' as any);
      }).catch(() => {
        // If splash screen fails, still navigate
        router.replace('/(tabs)/home' as any);
      });
    }
  }, [viewer, isNavigating]);

  // Show loading state while checking authentication or navigating
  if (!viewer || isNavigating) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" gap="$4">
        <ActivityIndicator size="large" />
        <Text>Loading...</Text>
      </YStack>
    );
  }

  // This should rarely be seen since we navigate away immediately
  return (
    <View marginTop="$4" gap="$4" alignItems="center">
      <Text>Viewer: {viewer?.email}</Text>

      <Button
        size="$4"
        backgroundColor="$red9"
        color="white"
        onPress={() => console.log('Emergency help accessed through tab navigation')}
        icon={<Ionicons name="warning" size={20} color="white" />}
        pressStyle={{ backgroundColor: "$red10" }}
        disabled
        opacity={0.6}
      >
        Emergency Legal Help
      </Button>

      <Button themeInverse onPress={() => signOut()}>
        Sign out
      </Button>
    </View>
  );
}
