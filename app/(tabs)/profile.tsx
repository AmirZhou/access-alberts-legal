import React, { useState } from 'react';
import { View, Text, YStack, XStack, Button, Card, Avatar, ScrollView, Separator } from 'tamagui';
import { ActivityIndicator } from 'react-native';
import { useQuery } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { useRouter } from 'expo-router';
import { api } from '@/convex/_generated/api';
import type { Doc } from '@/convex/_generated/dataModel';
import { Ionicons } from '@expo/vector-icons';
import ErrorBoundary, { useErrorHandler } from '@/components/ErrorBoundary';

function ProfileScreenContent() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const handleError = useErrorHandler();
  
  // Type-safe user data with extended fields
  const user: Doc<"users"> | null | undefined = currentUser;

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
  if (user === undefined) {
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
  if (!user) {
    return (
      <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <YStack gap="$4" alignItems="center">
          <Text fontSize="$5" color="$red10">Unable to load profile</Text>
          <Text fontSize="$3" color="$gray10" textAlign="center" paddingHorizontal="$4">
            Please sign in to view your profile
          </Text>
          <Button onPress={() => router.replace('/')}>
            Return to Login
          </Button>
        </YStack>
      </View>
    );
  }
  
  // Helper function to get display name
  const getDisplayName = (): string => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.name) {
      return user.name;
    }
    if (user.firstName) {
      return user.firstName;
    }
    return 'User';
  };
  
  // Helper function to get user role display
  const getRoleDisplay = (): string => {
    switch (user.role) {
      case 'legal_professional':
        return 'Legal Professional';
      case 'admin':
        return 'Administrator';
      case 'support_staff':
        return 'Support Staff';
      case 'client':
      default:
        return 'Client';
    }
  };

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView flex={1} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 60 }}>
        <YStack gap="$6" paddingHorizontal="$4" paddingBottom="$8">
          
          {/* User Info Card */}
          <Card 
            size="$4" 
            bordered 
            shadowRadius={3} 
            shadowOpacity={0.06} 
            shadowOffset={{ width: 0, height: 1 }} 
            shadowColor="$shadowColor"
            elevation={2}
          >
            <Card.Header>
              <YStack gap="$4" alignItems="center" padding="$4">
                {/* Avatar with extended user data */}
                <Avatar circular size="$10">
                  <Avatar.Image 
                    src={user.image || undefined}
                  />
                  <Avatar.Fallback backgroundColor="$blue10">
                    <Text fontSize="$5" color="white" fontWeight="bold">
                      {getDisplayName().charAt(0).toUpperCase()}
                    </Text>
                  </Avatar.Fallback>
                </Avatar>

                {/* Enhanced User Details with Extended Fields */}
                <YStack gap="$2" alignItems="center">
                  <Text fontSize="$6" fontWeight="bold" color="$color">
                    {getDisplayName()}
                  </Text>
                  <Text fontSize="$4" color="$gray10">
                    {user.email || 'No email provided'}
                  </Text>
                  <Text fontSize="$3" color="$gray9" backgroundColor="$gray2" paddingHorizontal="$3" paddingVertical="$1" borderRadius="$2">
                    {getRoleDisplay()}
                  </Text>
                  {user.location && (
                    <XStack gap="$1" alignItems="center">
                      <Ionicons name="location-outline" size={14} color="gray" />
                      <Text fontSize="$3" color="$gray10">
                        {user.location.city}, {user.location.province}
                      </Text>
                    </XStack>
                  )}
                </YStack>
              </YStack>
            </Card.Header>
          </Card>

          {/* Account Section with Extended User Info */}
          <YStack gap="$3">
            <Text fontSize="$4" fontWeight="600" color="$color" marginLeft="$2">
              Account
            </Text>
            
            <Card bordered>
              <YStack>
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$blue2" padding="$2" borderRadius="$3">
                    <Ionicons name="person-outline" size={20} color="#0ea5e9" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Personal Information</Text>
                    <Text fontSize="$3" color="$gray10">
                      {user.firstName || user.lastName ? 'Profile completed' : 'Complete your profile'}
                    </Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$green2" padding="$2" borderRadius="$3">
                    <Ionicons name="shield-checkmark-outline" size={20} color="#22c55e" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Security & Privacy</Text>
                    <Text fontSize="$3" color="$gray10">
                      {user.privacyConsent ? 'Privacy settings configured' : 'Review privacy settings'}
                    </Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$purple2" padding="$2" borderRadius="$3">
                    <Ionicons name="heart-outline" size={20} color="#8b5cf6" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Legal Interests</Text>
                    <Text fontSize="$3" color="$gray10">
                      {user.legalInterests?.length ? `${user.legalInterests.length} areas selected` : 'Set your interests'}
                    </Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
              </YStack>
            </Card>
          </YStack>

          {/* Preferences Section */}
          <YStack gap="$3">
            <Text fontSize="$4" fontWeight="600" color="$color" marginLeft="$2">
              Preferences
            </Text>
            
            <Card bordered>
              <YStack>
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$purple2" padding="$2" borderRadius="$3">
                    <Ionicons name="notifications-outline" size={20} color="#8b5cf6" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Notifications</Text>
                    <Text fontSize="$3" color="$gray10">
                      {user.notificationPreferences?.email ? 'Email alerts enabled' : 'Configure notifications'}
                    </Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$orange2" padding="$2" borderRadius="$3">
                    <Ionicons name="language-outline" size={20} color="#f97316" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Language & Region</Text>
                    <Text fontSize="$3" color="$gray10">
                      {user.preferredLanguages?.[0] || 'English (Canada)'}
                    </Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$gray3" padding="$2" borderRadius="$3">
                    <Ionicons name="locate-outline" size={20} color="#6b7280" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Search Radius</Text>
                    <Text fontSize="$3" color="$gray10">
                      {user.searchRadius ? `${user.searchRadius} km` : 'Set search area'}
                    </Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
              </YStack>
            </Card>
          </YStack>

          {/* Support Section */}
          <YStack gap="$3">
            <Text fontSize="$4" fontWeight="600" color="$color" marginLeft="$2">
              Support
            </Text>
            
            <Card bordered>
              <YStack>
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$blue2" padding="$2" borderRadius="$3">
                    <Ionicons name="help-circle-outline" size={20} color="#0ea5e9" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Help Center</Text>
                    <Text fontSize="$3" color="$gray10">FAQs and user guides</Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$green2" padding="$2" borderRadius="$3">
                    <Ionicons name="chatbubble-outline" size={20} color="#22c55e" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Contact Support</Text>
                    <Text fontSize="$3" color="$gray10">Get help from our team</Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$yellow2" padding="$2" borderRadius="$3">
                    <Ionicons name="star-outline" size={20} color="#eab308" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Rate the App</Text>
                    <Text fontSize="$3" color="$gray10">Share your feedback</Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
              </YStack>
            </Card>
          </YStack>

          {/* Legal Section */}
          <YStack gap="$3">
            <Text fontSize="$4" fontWeight="600" color="$color" marginLeft="$2">
              Legal
            </Text>
            
            <Card bordered>
              <YStack>
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$gray3" padding="$2" borderRadius="$3">
                    <Ionicons name="document-text-outline" size={20} color="#6b7280" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Terms of Service</Text>
                    <Text fontSize="$3" color="$gray10">App usage terms</Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
                
                <Separator />
                
                <XStack alignItems="center" gap="$3" padding="$4" pressStyle={{ backgroundColor: "$gray2" }}>
                  <View backgroundColor="$gray3" padding="$2" borderRadius="$3">
                    <Ionicons name="lock-closed-outline" size={20} color="#6b7280" />
                  </View>
                  <YStack flex={1}>
                    <Text fontSize="$4" fontWeight="500" color="$color">Privacy Policy</Text>
                    <Text fontSize="$3" color="$gray10">Data protection information</Text>
                  </YStack>
                  <Ionicons name="chevron-forward" size={16} color="gray" />
                </XStack>
              </YStack>
            </Card>
          </YStack>

          {/* Sign Out Button */}
          <YStack gap="$4" marginTop="$4">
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
      </ScrollView>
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