import React from "react";
import { SignIn } from "@/app/(onBoarding)/SignIn";
import { api } from "@/convex/_generated/api";
import { Authenticated, Unauthenticated, useQuery, useConvexAuth } from "convex/react";
import { Keyboard, Pressable } from "react-native";
import { YStack, Spinner, Theme } from "tamagui";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function Index() {
  const { isLoading: isAuthLoading, isAuthenticated } = useConvexAuth();

  // Hide splash screen once auth state is determined
  React.useEffect(() => {
    if (!isAuthLoading) {
      // Small delay to ensure smooth transition
      setTimeout(() => {
        SplashScreen.hideAsync().catch(() => {
          // Splash screen might already be hidden
        });
      }, 100);
    }
  }, [isAuthLoading]);

  const handleAuthError = (error: Error, errorInfo: any) => {
    console.error('Authentication Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  // Show loading state while auth is being determined
  if (isAuthLoading) {
    return (
      <Theme name="light">
        <YStack 
          flex={1} 
          justifyContent="center" 
          alignItems="center" 
          backgroundColor="$background"
        >
          <Spinner size="large" color="$blue10" />
        </YStack>
      </Theme>
    );
  }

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
          backgroundColor: '#ffffff',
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
  
  // Navigate to home screen immediately when user data is available
  React.useEffect(() => {
    if (currentUser) {
      router.replace('/(tabs)/home' as any);
    }
  }, [currentUser]);

  // Show loading state while fetching user data
  return (
    <Theme name="light">
      <YStack 
        flex={1} 
        justifyContent="center" 
        alignItems="center" 
        backgroundColor="$background"
      >
        <Spinner size="large" color="$blue10" />
      </YStack>
    </Theme>
  );
}
