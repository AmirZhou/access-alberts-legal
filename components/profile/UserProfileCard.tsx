/**
 * USER PROFILE CARD COMPONENT
 * 
 * Displays user profile information including avatar, name, email, role, and location.
 * Used in profile screen and potentially other areas of the app.
 */

import React from 'react';
import { YStack, XStack, Text, Card, Avatar } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import type { Doc } from '../../convex/_generated/dataModel';

export interface UserProfileCardProps {
  user: Doc<"users">;
  size?: 'small' | 'medium' | 'large';
}

export function UserProfileCard({ user, size = 'large' }: UserProfileCardProps) {
  const getDisplayName = (): string => {
    if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
    if (user.name) return user.name;
    if (user.firstName) return user.firstName;
    return 'User';
  };
  
  const getRoleDisplay = (): string => {
    switch (user.role) {
      case 'legal_professional': return 'Legal Professional';
      case 'admin': return 'Administrator';
      case 'support_staff': return 'Support Staff';
      case 'client':
      default: return 'Client';
    }
  };

  const avatarSize = size === 'large' ? '$10' : size === 'medium' ? '$8' : '$6';
  const nameSize = size === 'large' ? '$6' : size === 'medium' ? '$5' : '$4';
  const padding = size === 'large' ? '$4' : '$3';

  return (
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
        <YStack gap="$4" alignItems="center" padding={padding}>
          <Avatar circular size={avatarSize}>
            <Avatar.Image src={user.image || undefined} />
            <Avatar.Fallback backgroundColor="$blue10">
              <Text fontSize="$5" color="white" fontWeight="bold">
                {getDisplayName().charAt(0).toUpperCase()}
              </Text>
            </Avatar.Fallback>
          </Avatar>

          <YStack gap="$2" alignItems="center">
            <Text fontSize={nameSize} fontWeight="bold" color="$color">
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
  );
}

export default UserProfileCard;