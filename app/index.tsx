import React from "react";
import { SignIn } from "@/app/(onBoarding)/SignIn";
import { api } from "@/convex/_generated/api";
import { Authenticated, Unauthenticated, useQuery, useConvexAuth } from "convex/react";
import { Keyboard, Pressable, View } from "react-native";
import { YStack, Spinner, Theme } from "tamagui";
import { router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function Index() {
  const { isLoading: isAuthLoading } = useConvexAuth();
  const [splashHidden, setSplashHidden] = React.useState(false);

  // Hide splash screen once auth state is determined
  React.useEffect(() => {
    if (!isAuthLoading && !splashHidden) {
      SplashScreen.hideAsync()
        .then(() => setSplashHidden(true))
        .catch(() => setSplashHidden(true));
    }
  }, [isAuthLoading, splashHidden]);

  const handleAuthError = (error: Error, errorInfo: any) => {
    console.error('Authentication Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  // Keep showing splash screen while auth is loading
  if (isAuthLoading) {
    return <View style={{ flex: 1, backgroundColor: '#ffffff' }} />;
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
  const [isNavigating, setIsNavigating] = React.useState(false);
  
  // Navigate to home screen when authenticated and data is loaded
  React.useEffect(() => {
    if (currentUser && !isNavigating) {
      setIsNavigating(true);
      // Navigate immediately without additional delay
      router.replace('/(tabs)/home' as any);
    }
  }, [currentUser, isNavigating]);

  // Show loading state with theme while checking authentication
  if (!currentUser || isNavigating) {
    return (
      <Theme name="light">
        <YStack 
          flex={1} 
          justifyContent="center" 
          alignItems="center" 
          backgroundColor="$background"
          animation="quick"
          enterStyle={{ opacity: 0 }}
          opacity={1}
        >
          <Spinner size="large" color="$blue10" />
        </YStack>
      </Theme>
    );
  }

  // This should never be reached since we navigate away immediately
  return null;
}
