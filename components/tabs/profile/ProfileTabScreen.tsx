/**
 * PROFILE TAB SCREEN COMPONENT
 * 
 * Clean, reusable component for the Profile tab functionality.
 * Handles user profile display, account settings, and authentication.
 * 
 * @author Access Alberta Legal Development Team  
 * @version 1.0.0
 */

import React, { useState } from 'react';
import { View, Text, YStack, Button, ScrollView } from 'tamagui';
import { ActivityIndicator } from 'react-native';
import { useQuery } from 'convex/react';
import { useAuthActions } from '@convex-dev/auth/react';
import { useRouter } from 'expo-router';
import { api } from '../../../convex/_generated/api';
import type { Doc } from '../../../convex/_generated/dataModel';
import { Ionicons } from '@expo/vector-icons';
import { useErrorHandler } from '../../ErrorBoundary';
import { UserProfileCard, ProfileSectionCard, SettingItemProps } from '../../profile';

export interface ProfileTabScreenProps {
  showHeader?: boolean;
  onSettingPress?: (setting: string) => void;
  customSignOutHandler?: () => Promise<void>;
}

/**
 * Clean Profile Tab Screen component
 */
export function ProfileTabScreen({
  showHeader = true,
  onSettingPress,
  customSignOutHandler
}: ProfileTabScreenProps) {
  const currentUser = useQuery(api.users.getCurrentUser);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const handleError = useErrorHandler();
  
  const user: Doc<"users"> | null | undefined = currentUser;

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      if (customSignOutHandler) {
        await customSignOutHandler();
      } else {
        await signOut();
        router.replace('/');
      }
    } catch (error) {
      console.error('Error signing out:', error);
      setIsSigningOut(false);
      handleError(new Error('Failed to sign out. Please try again.'));
    }
  };

  const handleSettingPress = (setting: string) => {
    if (onSettingPress) {
      onSettingPress(setting);
    } else {
      console.log(`Setting pressed: ${setting}`);
    }
  };

  // Loading state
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

  // No user state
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
  
  const profileSections: { title: string; items: SettingItemProps[] }[] = [
    {
      title: 'Account',
      items: [
        {
          id: 'personal-info',
          icon: 'person-outline',
          iconColor: '#0ea5e9',
          iconBackground: '$blue2',
          title: 'Personal Information',
          subtitle: user.firstName || user.lastName ? 'Profile completed' : 'Complete your profile',
          onPress: handleSettingPress
        },
        {
          id: 'security',
          icon: 'shield-checkmark-outline',
          iconColor: '#22c55e',
          iconBackground: '$green2',
          title: 'Security & Privacy',
          subtitle: user.privacyConsent ? 'Privacy settings configured' : 'Review privacy settings',
          onPress: handleSettingPress
        },
        {
          id: 'interests',
          icon: 'heart-outline',
          iconColor: '#8b5cf6',
          iconBackground: '$purple2',
          title: 'Legal Interests',
          subtitle: user.legalInterests?.length ? `${user.legalInterests.length} areas selected` : 'Set your interests',
          onPress: handleSettingPress
        }
      ]
    },
    {
      title: 'Preferences',
      items: [
        {
          id: 'notifications',
          icon: 'notifications-outline',
          iconColor: '#8b5cf6',
          iconBackground: '$purple2',
          title: 'Notifications',
          subtitle: user.notificationPreferences?.email ? 'Email alerts enabled' : 'Configure notifications',
          onPress: handleSettingPress
        },
        {
          id: 'language',
          icon: 'language-outline',
          iconColor: '#f97316',
          iconBackground: '$orange2',
          title: 'Language & Region',
          subtitle: user.preferredLanguages?.[0] || 'English (Canada)',
          onPress: handleSettingPress
        },
        {
          id: 'search-radius',
          icon: 'locate-outline',
          iconColor: '#6b7280',
          iconBackground: '$gray3',
          title: 'Search Radius',
          subtitle: user.searchRadius ? `${user.searchRadius} km` : 'Set search area',
          onPress: handleSettingPress
        }
      ]
    },
    {
      title: 'Support',
      items: [
        {
          id: 'help',
          icon: 'help-circle-outline',
          iconColor: '#0ea5e9',
          iconBackground: '$blue2',
          title: 'Help Center',
          subtitle: 'FAQs and user guides',
          onPress: handleSettingPress
        },
        {
          id: 'contact',
          icon: 'chatbubble-outline',
          iconColor: '#22c55e',
          iconBackground: '$green2',
          title: 'Contact Support',
          subtitle: 'Get help from our team',
          onPress: handleSettingPress
        },
        {
          id: 'rate',
          icon: 'star-outline',
          iconColor: '#eab308',
          iconBackground: '$yellow2',
          title: 'Rate the App',
          subtitle: 'Share your feedback',
          onPress: handleSettingPress
        }
      ]
    },
    {
      title: 'Legal',
      items: [
        {
          id: 'terms',
          icon: 'document-text-outline',
          iconColor: '#6b7280',
          iconBackground: '$gray3',
          title: 'Terms of Service',
          subtitle: 'App usage terms',
          onPress: handleSettingPress
        },
        {
          id: 'privacy',
          icon: 'lock-closed-outline',
          iconColor: '#6b7280',
          iconBackground: '$gray3',
          title: 'Privacy Policy',
          subtitle: 'Data protection information',
          onPress: handleSettingPress
        }
      ]
    }
  ];

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView flex={1} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 60 }}>
        <YStack gap="$6" paddingHorizontal="$4" paddingBottom="$8">
          
          {/* User Info Card */}
          <UserProfileCard user={user} />

          {/* Profile Sections */}
          {profileSections.map((section) => (
            <ProfileSectionCard 
              key={section.title}
              title={section.title}
              items={section.items}
            />
          ))}

          {/* Sign Out Button */}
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
      </ScrollView>
    </View>
  );
}

export default ProfileTabScreen;