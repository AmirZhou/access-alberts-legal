import React, { useState } from 'react';
import { View, Text, YStack, XStack, Button, Card, Avatar } from 'tamagui';
import { ActivityIndicator } from 'react-native';
import { useQuery } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { useRouter } from 'expo-router';
import { api } from '@/convex/_generated/api';
import { Ionicons } from '@expo/vector-icons';
import ErrorBoundary, { useErrorHandler } from '@/components/ErrorBoundary';

function ProfileScreenContent() {
  const viewer = useQuery(api.users.viewer);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const handleError = useErrorHandler();

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOut();
      // Navigate back to login screen after successful signout
      router.replace('/');
    } catch (error) {
      console.error('Error signing out:', error);
      setIsSigningOut(false);
      handleError(new Error('Failed to sign out. Please try again.'));
    }
  };

  // Show loading state while fetching user data
  if (viewer === undefined) {
    return (
      <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <YStack gap="$4" alignItems="center">
          <ActivityIndicator size="large" />
          <Text color="$gray10">Loading profile...</Text>
        </YStack>
      </View>
    );
  }

  // Handle case where user data is not available
  if (!viewer) {
    return (
      <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <YStack gap="$4" alignItems="center">
          <Text fontSize="$5" color="$red10">Unable to load profile</Text>
          <Button onPress={() => router.replace('/')}>
            Return to Login
          </Button>
        </YStack>
      </View>
    );
  }

  return (
    <View flex={1} backgroundColor="$background" paddingTop="$6">
      <YStack flex={1} gap="$6" paddingHorizontal="$4">
        
        {/* Header */}
        <YStack gap="$2" alignItems="center">
          <Text fontSize="$8" fontWeight="bold" color="$color">
            Profile
          </Text>
        </YStack>

        {/* User Info Card */}
        <Card elevate size="$4" bordered>
          <Card.Header>
            <YStack gap="$4" alignItems="center" padding="$4">
              {/* Avatar placeholder */}
              <Avatar circular size="$10">
                <Avatar.Image 
                  src={viewer.image || undefined}
                />
                <Avatar.Fallback backgroundColor="$blue10">
                  <Ionicons 
                    name="person" 
                    size={40} 
                    color="white" 
                  />
                </Avatar.Fallback>
              </Avatar>

              {/* User Details */}
              <YStack gap="$2" alignItems="center">
                <Text fontSize="$6" fontWeight="bold" color="$color">
                  {viewer.name || 'User'}
                </Text>
                <Text fontSize="$4" color="$gray10">
                  {viewer.email || 'No email'}
                </Text>
              </YStack>
            </YStack>
          </Card.Header>
        </Card>

        {/* Profile Settings Section */}
        <YStack gap="$3">
          <Text fontSize="$5" fontWeight="600" color="$color" marginLeft="$2">
            Settings
          </Text>
          
          <Card bordered>
            <YStack padding="$4" gap="$3">
              <XStack alignItems="center" gap="$3">
                <Ionicons name="person-outline" size={20} color="gray" />
                <Text flex={1}>Account Information</Text>
                <Ionicons name="chevron-forward" size={16} color="gray" />
              </XStack>
              
              <XStack alignItems="center" gap="$3">
                <Ionicons name="notifications-outline" size={20} color="gray" />
                <Text flex={1}>Notifications</Text>
                <Ionicons name="chevron-forward" size={16} color="gray" />
              </XStack>
              
              <XStack alignItems="center" gap="$3">
                <Ionicons name="help-circle-outline" size={20} color="gray" />
                <Text flex={1}>Help & Support</Text>
                <Ionicons name="chevron-forward" size={16} color="gray" />
              </XStack>
            </YStack>
          </Card>
        </YStack>

        {/* Spacer to push signout button to bottom */}
        <View flex={1} />

        {/* Sign Out Button */}
        <YStack gap="$4" paddingBottom="$6">
          <Button
            size="$5"
            backgroundColor="$red9"
            color="white"
            onPress={handleSignOut}
            disabled={isSigningOut}
            pressStyle={{ backgroundColor: "$red10" }}
            icon={
              isSigningOut ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="log-out-outline" size={20} color="white" />
              )
            }
          >
            {isSigningOut ? 'Signing Out...' : 'Sign Out'}
          </Button>
        </YStack>
      </YStack>
    </View>
  );
}

export default function ProfileScreen() {
  const handleProfileError = (error: Error, errorInfo: any) => {
    console.error('Profile Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleProfileError}>
      <ProfileScreenContent />
    </ErrorBoundary>
  );
}